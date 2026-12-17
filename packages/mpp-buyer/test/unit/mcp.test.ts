import { describe, expect, it, vi } from 'vitest';
import { McpClient as FoundationMcpClient } from 'mppx/mcp/client';
import { encodeCredential, type MppChallenge } from '@inflowpayai/mpp';
import { Challenge, Credential } from 'mppx';

import { McpClient } from '../../src/mcp/index.js';
import { Budget, inflow } from '../../src/index.js';

describe('MCP client entrypoint', () => {
  it('retains upstream error classification', () => {
    expect(McpClient.isPaymentRequiredError).toBe(FoundationMcpClient.isPaymentRequiredError);
  });

  it('exposes the foundation in-place wrapper', async () => {
    const callTool = vi.fn().mockResolvedValue({ content: [] });
    const client = { callTool };

    const wrapped = McpClient.wrap(client, { methods: [] });
    const result = await wrapped.callTool({ name: 'free-tool' });

    expect(wrapped).toBe(client);
    expect(callTool).toHaveBeenCalledWith(
      { name: 'free-tool', _meta: { 'mppx/payment-client': true } },
      undefined,
      undefined,
    );
    expect(result).toMatchObject({ content: [], receipt: undefined });
  });

  const scenarios = ['unsupported', 'automatic', 'approve', 'decline', 'decimal-budget'] as const;
  it.each(scenarios)('checks eligible MCP offers before payment: %s', async (scenario) => {
    const challenge = Challenge.from({
      id: 'valid',
      realm: 'seller.test',
      method: 'inflow',
      intent: 'charge',
      request: { amount: '1.01', currency: 'USD' },
    });
    const invalid = { ...challenge, id: 'invalid', header: 'Authorization' };
    const platform = vi.fn<typeof globalThis.fetch>((_input, init) => {
      if (typeof init?.body !== 'string') throw new Error('Expected a JSON request body');
      const body = JSON.parse(init.body) as { challenge: MppChallenge };
      expect(body.challenge.id).toBe('valid');
      return Promise.resolve(
        Response.json({
          state: 'ready',
          credential: encodeCredential({
            challenge: body.challenge,
            payload: { transactionId: 'valid' },
            source: 'did:inflow:test',
          }),
        }),
      );
    });
    const method = inflow({ apiKey: 'test-key', fetch: platform });
    const callTool = vi
      .fn()
      .mockResolvedValueOnce({
        isError: true,
        content: [],
        _meta: {
          'org.paymentauth/payment-required': {
            challenges: scenario === 'unsupported' ? [invalid] : [invalid, challenge],
          },
        },
      })
      .mockResolvedValueOnce({
        isError: true,
        content: [],
        _meta: {
          'org.paymentauth/payment-required': {
            challenges: [challenge],
            problem: { type: 'https://paymentauth.org/problems/invalid-challenge' },
          },
        },
      });
    try {
      const onPaymentRequired = vi.fn(() => Promise.resolve(scenario !== 'decline'));
      const budget = Budget.create({ total: { network: 'inflow', asset: 'USD', amount: 100n } });
      const client = McpClient.wrap(
        { callTool },
        {
          methods: [method],
          requireHttps: false,
          ...(scenario === 'decimal-budget' ? { authorize: budget } : {}),
          ...(scenario === 'automatic' ? {} : { onPaymentRequired }),
        },
      );
      if (scenario === 'automatic' || scenario === 'approve') {
        await expect(client.callTool({ name: 'paid-tool' })).rejects.toMatchObject({
          name: 'PaymentOutcomeUnknownError',
        });
        expect(platform).toHaveBeenCalledOnce();
        expect(callTool).toHaveBeenCalledTimes(2);
        expect(callTool.mock.calls[1]?.[0]).toMatchObject({
          _meta: { 'org.paymentauth/credential': { challenge: { id: 'valid' } } },
        });
      } else if (scenario === 'decimal-budget') {
        await expect(client.callTool({ name: 'paid-tool' })).rejects.toThrow('not an atomic integer');
        expect(budget.spent().amount).toBe(0n);
        expect(budget.reserved().amount).toBe(0n);
        expect(platform).not.toHaveBeenCalled();
        expect(callTool).toHaveBeenCalledOnce();
      } else {
        await expect(client.callTool({ name: 'paid-tool' })).rejects.toThrow(
          scenario === 'decline' ? 'Payment declined.' : 'No compatible payment method',
        );
        expect(platform).not.toHaveBeenCalled();
        expect(callTool).toHaveBeenCalledOnce();
      }
      if (scenario === 'approve' || scenario === 'decline' || scenario === 'decimal-budget') {
        expect(onPaymentRequired).toHaveBeenCalledExactlyOnceWith(challenge);
      } else expect(onPaymentRequired).not.toHaveBeenCalled();
    } finally {
      method.cleanup();
    }
  });
});

it('isolates concurrent invocations, including after reconfiguration', async () => {
  const terms = Challenge.from({
    id: 'same',
    realm: 'seller.test',
    method: 'inflow',
    intent: 'charge',
    request: { amount: '1', currency: 'USD' },
  });
  const sent = new Map<string, unknown[]>();
  const callTool = vi.fn(({ name, _meta }: { name: string; _meta?: Record<string, unknown> }) => {
    const credential = _meta?.['org.paymentauth/credential'];
    const calls = sent.get(name) ?? [];
    if (credential) calls.push(credential);
    sent.set(name, calls);
    if (name === 'lost' && credential) return Promise.reject(new Error('response lost'));
    return Promise.resolve(
      calls.length === 2
        ? { content: [] }
        : { content: [], isError: true, _meta: { 'org.paymentauth/payment-required': { challenges: [terms] } } },
    );
  });
  let count = 0;
  const fetch = vi.fn<typeof globalThis.fetch>((_, init) => {
    if (typeof init?.body !== 'string') throw Error('missing creation request');
    const { challenge } = JSON.parse(init.body) as { challenge: MppChallenge };
    return Promise.resolve(
      Response.json({
        state: 'ready',
        credential: encodeCredential({
          challenge,
          source: 'did:inflow:test',
          payload: { transactionId: String(++count) },
        }),
      }),
    );
  });
  const method = inflow({ apiKey: 'test', fetch });
  const client = { callTool };
  McpClient.wrap(client, { methods: [] });
  const config: FoundationMcpClient.wrap.Config = { methods: [method], requireHttps: false };
  const wrapped = McpClient.wrap(client, config);
  await Promise.all([
    expect(wrapped.callTool({ name: 'lost' })).rejects.toMatchObject({ name: 'PaymentOutcomeUnknownError' }),
    wrapped.callTool({ name: 'same' }),
  ]);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(sent.get('lost')).toHaveLength(1);
  expect(sent.get('same')).toHaveLength(2);
  expect(sent.get('same')?.[0]).toEqual(sent.get('same')?.[1]);
  expect(sent.get('same')?.[0]).not.toEqual(sent.get('lost')?.[0]);
});

it.each(['hash', 'zone'])('never resends attached Tempo %s credentials', async (type) => {
  for (const form of ['result', 'error']) {
    const challenge = Challenge.from({
      id: 'paid',
      method: 'tempo',
      intent: 'charge',
      realm: 'seller.test',
      request: { amount: '1', currency: '0x1111111111111111111111111111111111111111' },
    });
    const hash = '0x' + 'ab'.repeat(32);
    const data = { challenges: [challenge] };
    const callTool = vi.fn();
    if (form === 'error') callTool.mockRejectedValue({ code: -32042, message: 'pay', data });
    else callTool.mockResolvedValue({ content: [], _meta: { 'org.paymentauth/payment-required': data } });
    const client = McpClient.wrap({ callTool }, { methods: [], requireHttps: false });
    await expect(
      client.callTool({
        name: 'report',
        _meta: { 'org.paymentauth/credential': { challenge, payload: { type, hash } } },
      }),
    ).rejects.toMatchObject({ name: 'PaymentOutcomeUnknownError', transactionHash: hash });
    expect(callTool).toHaveBeenCalledOnce();
  }
});

it('rejects malformed attached credentials and stops on expired or malformed repeat requests', async () => {
  const callTool = vi.fn();
  const client = McpClient.wrap({ callTool }, { methods: [], requireHttps: false });
  const invoke = (credential: unknown) =>
    client.callTool({ name: 'report', _meta: { 'org.paymentauth/credential': credential } });
  await expect(invoke({})).rejects.toThrow('Invalid MCP payment credential');
  expect(callTool).not.toHaveBeenCalled();
  const challenge = Challenge.from({
    id: 'expired',
    method: 'inflow',
    intent: 'charge',
    realm: 'seller.test',
    expires: '2020-01-01T00:00:00.000Z',
    request: { amount: '1', currency: 'USD' },
  });
  const credential = Credential.serialize({ challenge, source: 'did:inflow:test', payload: { transactionId: 'test' } });
  for (const data of [{}, { challenges: [challenge] }]) {
    callTool.mockResolvedValue({ content: [], _meta: { 'org.paymentauth/payment-required': data } });
    await expect(invoke(credential)).rejects.toMatchObject({ name: 'PaymentOutcomeUnknownError' });
  }
  expect(callTool).toHaveBeenCalledTimes(2);
});

it.each(['none', 'upstream', 'alternating'])('honors the per-call override with prior wrapping %s', async (prior) => {
  const challenge = Challenge.from({
    id: 'repeat',
    realm: 'seller.test',
    method: 'inflow',
    intent: 'charge',
    request: { amount: '1', currency: 'USD' },
  });
  const fetch = vi.fn<typeof globalThis.fetch>((_, init) => {
    if (typeof init?.body !== 'string') throw Error('missing creation request');
    const body = JSON.parse(init.body) as { challenge: MppChallenge };
    return Promise.resolve(
      Response.json({
        state: 'ready',
        credential: encodeCredential({
          challenge: body.challenge,
          source: 'did:inflow:test',
          payload: { transactionId: 'one' },
        }),
      }),
    );
  });
  const callTool = vi.fn().mockResolvedValue({
    content: [],
    isError: true,
    _meta: { 'org.paymentauth/payment-required': { challenges: [challenge] } },
  });
  const client = { callTool };
  const method = inflow({ apiKey: 'test', fetch });
  const config = { methods: [method], requireHttps: false };
  if (prior === 'alternating') McpClient.wrap(client, config);
  const previous = vi.fn().mockReturnValue(false);
  if (prior !== 'none') FoundationMcpClient.wrap(client, { ...config, onPaymentRequired: previous });
  const onPaymentRequired = vi.fn().mockReturnValue(true);
  const override = vi.fn().mockReturnValue(true);
  const orderChallenges = vi.fn();
  const wrapped = McpClient.wrap(client, {
    ...config,
    onPaymentRequired,
    orderChallenges: (offers) => {
      orderChallenges(offers);
      return offers;
    },
  });
  await expect(wrapped.callTool({ name: 'report' }, undefined, { onPaymentRequired: override })).rejects.toMatchObject({
    name: 'PaymentOutcomeUnknownError',
  });
  expect(fetch).toHaveBeenCalledOnce();
  expect(callTool).toHaveBeenCalledTimes(3);
  expect(onPaymentRequired).not.toHaveBeenCalled();
  expect(previous).not.toHaveBeenCalled();
  expect(override).toHaveBeenCalledOnce();
  expect(orderChallenges).toHaveBeenCalledOnce();
});
