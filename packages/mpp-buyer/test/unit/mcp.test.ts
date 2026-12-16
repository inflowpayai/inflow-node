import { describe, expect, it, vi } from 'vitest';
import { McpClient as FoundationMcpClient } from 'mppx/mcp/client';
import { encodeCredential, type MppChallenge } from '@inflowpayai/mpp';
import { Challenge } from 'mppx';

import { McpClient } from '../../src/mcp/index.js';
import { Budget, inflow } from '../../src/index.js';

describe('MCP client entrypoint', () => {
  it('re-exports the foundation MCP client without a local behavior fork', () => {
    expect(McpClient.wrap).toBe(FoundationMcpClient.wrap);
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
        expect(await client.callTool({ name: 'paid-tool' })).toMatchObject({ isError: true });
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
