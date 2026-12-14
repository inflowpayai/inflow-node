import { describe, expect, it, vi } from 'vitest';
import { McpClient as FoundationMcpClient } from 'mppx/mcp/client';
import { encodeCredential, type MppChallenge } from '@inflowpayai/mpp';
import { Challenge } from 'mppx';

import { McpClient } from '../../src/mcp/index.js';
import { inflow } from '../../src/index.js';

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

  it.each([false, true])('rejects unsupported headers without hiding a compatible MCP offer: %s', async (mixed) => {
    const challenge = Challenge.from({
      id: 'valid',
      realm: 'seller.test',
      method: 'inflow',
      intent: 'charge',
      request: { amount: '1', currency: 'USD' },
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
        _meta: { 'org.paymentauth/payment-required': { challenges: mixed ? [invalid, challenge] : [invalid] } },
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
      const client = McpClient.wrap({ callTool }, { methods: [method], requireHttps: false });
      if (mixed) {
        expect(await client.callTool({ name: 'paid-tool' })).toMatchObject({ isError: true });
        expect(platform).toHaveBeenCalledOnce();
        expect(callTool).toHaveBeenCalledTimes(2);
        expect(callTool.mock.calls[1]?.[0]).toMatchObject({
          _meta: { 'org.paymentauth/credential': { challenge: { id: 'valid' } } },
        });
      } else {
        await expect(client.callTool({ name: 'paid-tool' })).rejects.toThrow('No compatible payment method');
        expect(platform).not.toHaveBeenCalled();
        expect(callTool).toHaveBeenCalledOnce();
      }
    } finally {
      method.cleanup();
    }
  });
});
