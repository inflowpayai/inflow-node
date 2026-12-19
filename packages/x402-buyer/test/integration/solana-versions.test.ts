import {
  createKeyPairSignerFromPrivateKeyBytes,
  getCompiledTransactionMessageDecoder,
  getPublicKeyFromAddress,
  getTransactionDecoder,
  verifySignature,
} from '@solana/kit';
import type { PaymentRequired } from '@x402/core/types';
import { ExactSvmScheme } from '@x402/svm/exact/client';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { createInflowClient, X402AdapterRoutingError } from '../../src/index.js';
import { createInflowSigner } from '../../src/signer.js';

const network = 'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1';
const rpcUrl = 'https://solana.example';
const service = setupServer();
beforeAll(() => service.listen({ onUnhandledRequest: 'error' }));
afterEach(() => service.resetHandlers());
afterAll(() => service.close());

async function setup(advertised: unknown, supported?: readonly (0 | 1)[], managed = false) {
  const signer = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(32).fill(1));
  const feePayer = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(32).fill(2));
  const signTransactions = vi.fn(signer.signTransactions);
  const rpc = vi.fn(async (request: Request) => {
    const body = (await request.json()) as { id: string; method: string; params: unknown[] };
    expect(body.method).toBe('getAccountInfo');
    expect(body.params[0]).toBe('4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU');
    // SPL Mint's binary layout: decimals at byte 44, initialized at byte 45.
    const mint = Buffer.alloc(82);
    mint[44] = 6;
    mint[45] = 1;
    return HttpResponse.json({
      jsonrpc: '2.0',
      id: body.id,
      result: {
        context: { slot: 100 },
        value: {
          data: [mint.toString('base64'), 'base64'],
          executable: false,
          lamports: 1000000,
          owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          rentEpoch: 0,
          space: 82,
        },
      },
    });
  });
  service.use(
    http.get('https://api.inflowpay.ai/v1/transactions/x402-supported', () =>
      HttpResponse.json({ kinds: managed ? [{ scheme: 'exact', network, x402Version: 2 }] : [] }),
    ),
    http.post(rpcUrl, ({ request }) => rpc(request)),
  );
  const client = await createInflowClient({ apiKey: 'synthetic' });
  client.register(
    network,
    new ExactSvmScheme(
      { ...signer, signTransactions },
      { rpcUrl, ...(supported === undefined ? {} : { transactionVersions: supported }) },
    ),
  );
  const required: PaymentRequired = {
    x402Version: 2,
    resource: { url: 'https://seller.example/report', description: 'Report', mimeType: 'application/json' },
    accepts: [
      {
        scheme: 'exact',
        network,
        amount: '10000',
        asset: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
        payTo: feePayer.address,
        maxTimeoutSeconds: 60,
        extra: {
          feePayer: feePayer.address,
          recentBlockhash: '11111111111111111111111111111111',
          lastValidBlockHeight: '200',
          ...(advertised === undefined ? {} : { transactionVersions: advertised }),
        },
      },
    ],
  };
  return { client, required, signer, signTransactions, feePayer, rpc };
}

describe('managed Solana splits', () => {
  it('declines invalid or unsupported distributions before approval', async () => {
    const { required, signer } = await setup([0, 1]);
    const accepted = required.accepts[0];
    if (!accepted) throw new Error('Missing offer');
    const other = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(32).fill(3));
    const post = vi.fn(() => HttpResponse.error());
    service.use(
      http.get('https://api.inflowpay.ai/v1/transactions/x402-supported', () =>
        HttpResponse.json({ kinds: [{ scheme: 'exact', network, x402Version: 2, extra: { maxSplits: 1 } }] }),
      ),
      http.post('https://api.inflowpay.ai/v1/transactions/x402', post),
    );
    const buyer = await createInflowClient({ apiKey: 'synthetic' });
    const leg = { payTo: other.address, amount: '1000' };
    const typo = other.address.slice(0, -1) + '0';
    for (const { payTo = accepted.payTo, splits } of [
      { splits: [leg, { ...leg, payTo: signer.address }] },
      { splits: [{ ...leg, ataCreationRequired: true }] },
      { splits: null },
      { splits: [leg], payTo: typo },
      { splits: [{ ...leg, payTo: typo }] },
      { splits: [{ ...leg, memo: 'é'.repeat(283) + 'a' }] },
    ]) {
      const offer = { ...accepted, payTo, extra: { ...accepted.extra, maxSplits: 8, splits } };
      expect(await buyer.selectInflowRequirement({ ...required, accepts: [offer] })).toBeNull();
      await expect(buyer.prepareInflowPayment(offer, required)).rejects.toBeInstanceOf(X402AdapterRoutingError);
    }
    expect(post).not.toHaveBeenCalled();
  });

  it.each([0, 1])('requests one managed signature for the full version %s distribution', async (version) => {
    const { client: external, required } = await setup([version]);
    const first = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(32).fill(5));
    const primary = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(32).fill(3));
    const second = await createKeyPairSignerFromPrivateKeyBytes(new Uint8Array(32).fill(4));
    const accepted = required.accepts[0];
    if (!accepted) throw new Error('Missing offer');
    const splits = [
      { payTo: first.address, amount: '1000', memo: 'é'.repeat(283) },
      { payTo: second.address, amount: '2000' },
    ];
    const offer = { ...accepted, payTo: primary.address, extra: { ...accepted.extra, splits } };
    const offers = { ...required, accepts: [offer] };
    const signed = await external.createPaymentPayload(offers);
    const created = vi.fn();
    service.use(
      http.get('https://api.inflowpay.ai/v1/transactions/x402-supported', () =>
        HttpResponse.json({
          kinds: [{ scheme: 'exact', network, x402Version: 2, extra: { maxSplits: 8, transactionVersions: [0, 1] } }],
        }),
      ),
      http.post('https://api.inflowpay.ai/v1/transactions/x402', async ({ request }) => {
        created(await request.json());
        return HttpResponse.json({ approvalId: 'approval', approvalStatus: 'APPROVED', transactionId: 'split' });
      }),
      http.get('https://api.inflowpay.ai/v1/transactions/split/x402', () =>
        HttpResponse.json({
          status: 'SETTLED',
          encodedPayload: Buffer.from(JSON.stringify(signed)).toString('base64'),
          paymentPayload: signed,
        }),
      ),
    );
    const buyer = await createInflowClient({ apiKey: 'synthetic' });
    expect(await buyer.selectInflowRequirement(offers)).toEqual(offer);
    expect(await buyer.createPaymentPayload(offers)).toEqual(signed);
    expect(created).toHaveBeenCalledExactlyOnceWith({ accept: offer, resource: required.resource, x402Version: 2 });
  });
});

describe('external Solana signing through InflowClient', () => {
  it.each([0, 1])('signs version %s split offers externally without requesting managed approval', async (version) => {
    const { client, required, signer, feePayer, signTransactions } = await setup([version], undefined, true);
    const post = vi.fn(() => HttpResponse.error());
    service.use(http.post('https://api.inflowpay.ai/v1/transactions/x402', post));
    const accepted = required.accepts[0];
    if (accepted === undefined) throw new Error('Missing offer');
    const split = { ...accepted, extra: { ...accepted.extra, splits: [{ payTo: signer.address, amount: '1000' }] } };
    const offers = { ...required, accepts: [split] };
    const managed = await createInflowSigner({ apiKey: 'synthetic' });
    expect(managed.supports(split)).toBe(false);
    await expect(managed.prepare(split, offers)).rejects.toBeInstanceOf(X402AdapterRoutingError);
    expect(await client.selectInflowRequirement(offers)).toBeNull();
    const payment = await client.createPaymentPayload(offers);
    expect(payment.accepted).toEqual(split);
    const wire = payment.payload['transaction'];
    if (typeof wire !== 'string') throw new Error('Missing signed transaction');
    const transaction = getTransactionDecoder().decode(Buffer.from(wire, 'base64'));
    expect(getCompiledTransactionMessageDecoder().decode(transaction.messageBytes).version).toBe(version);
    const signature = transaction.signatures[signer.address];
    if (signature == null) throw new Error('Missing buyer signature');
    expect(
      await verifySignature(await getPublicKeyFromAddress(signer.address), signature, transaction.messageBytes),
    ).toBe(true);
    expect(transaction.signatures[feePayer.address]).toBeNull();
    expect(signTransactions).toHaveBeenCalledOnce();
    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    { advertised: undefined, supported: undefined, expected: 0 },
    { advertised: [0], supported: undefined, expected: 0 },
    { advertised: [1], supported: undefined, expected: 1 },
    { advertised: [0, 1], supported: undefined, expected: 1 },
    { advertised: [0, 1], supported: [0] as const, expected: 0 },
  ])(
    'builds and signs version $expected for $advertised with client limit $supported',
    async ({ advertised, supported, expected }) => {
      const { client, required, signer, signTransactions, feePayer, rpc } = await setup(advertised, supported);
      const original = structuredClone(required);
      const payload = await client.createPaymentPayload(required);
      expect(payload.accepted).toEqual(required.accepts[0]);
      expect(required).toEqual(original);
      const wire = payload.payload['transaction'];
      if (typeof wire !== 'string') throw new Error('Missing signed transaction');
      const transaction = getTransactionDecoder().decode(Buffer.from(wire, 'base64'));
      expect(getCompiledTransactionMessageDecoder().decode(transaction.messageBytes).version).toBe(expected);
      const signature = transaction.signatures[signer.address];
      if (signature == null) throw new Error('Missing buyer signature');
      expect(
        await verifySignature(await getPublicKeyFromAddress(signer.address), signature, transaction.messageBytes),
      ).toBe(true);
      expect(transaction.signatures[feePayer.address]).toBeNull();
      expect(signTransactions).toHaveBeenCalledTimes(1);
      expect(rpc).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    { advertised: [1], supported: [0] as const },
    { advertised: [], supported: undefined },
    { advertised: [2], supported: undefined },
    { advertised: ['1'], supported: undefined },
    { advertised: '1', supported: undefined },
  ])('rejects incompatible or malformed $advertised before signing or RPC', async ({ advertised, supported }) => {
    const { client, required, signTransactions, rpc } = await setup(advertised, supported);
    await expect(client.createPaymentPayload(required)).rejects.toThrow(/transaction.version/i);
    expect(signTransactions).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });
});
