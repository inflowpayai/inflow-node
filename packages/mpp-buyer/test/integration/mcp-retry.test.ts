import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, McpError } from '@modelcontextprotocol/sdk/types.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { encodeCredential, type MppChallenge } from '@inflowpayai/mpp';
import { Challenge, Mcp } from 'mppx';
import { expect, it, vi } from 'vitest';
import { inflow } from '../../src/index.js';
import { McpClient } from '../../src/mcp/index.js';

it.each([
  'same',
  'repeated',
  'error',
  'id',
  'amount',
  'method',
  'recipient',
  'expiry',
  'server',
  'rejected',
  'lost-create',
  'lost-poll',
  'success',
] as const)('limits MCP payments across real tool calls: %s', async (mode) => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const server = new Server({ name: 'seller', version: '1' }, { capabilities: { tools: {} } });
  const client = new Client({ name: 'buyer', version: '1' });
  const sent: unknown[] = [];
  const hooks = vi.fn(() => true);
  let creations = 0;
  let approvals = 0;
  let executions = 0;
  const method = inflow({
    apiKey: 'test',
    fetch: async (url, init) => {
      if ((url instanceof Request ? url.url : url.toString()).endsWith('/cancel'))
        return new Response(null, { status: 204 });
      if (init?.method === 'GET') {
        if (mode === 'lost-poll') throw Error('lost polling response');
        throw Error('unexpected poll');
      }
      creations++;
      const { challenge } = (await new Request('https://platform.example', init).json()) as { challenge: MppChallenge };
      if (mode === 'lost-create') throw Error('lost creation response');
      if (mode === 'lost-poll') {
        approvals++;
        return Response.json({ state: 'pending', transactionId: 'tx', approvalId: 'approval', retryAfterSeconds: 0 });
      }
      return Response.json({
        state: 'ready',
        credential: encodeCredential({ challenge, payload: { transactionId: 'tx' }, source: 'did:inflow:test' }),
      });
    },
  });
  const offer = Challenge.from({
    id: 'A',
    realm: 'seller.test',
    method: 'inflow',
    intent: 'charge',
    request: { amount: '4', currency: 'USD' },
  });
  server.setRequestHandler(CallToolRequestSchema, ({ params }) => {
    const credential = params._meta?.[Mcp.credentialMetaKey];
    if (credential) sent.push(credential);
    if (credential && (mode === 'success' || (sent.length === 2 && mode !== 'repeated'))) {
      executions++;
      return { content: [] };
    }
    const next = structuredClone(offer);
    if (credential) {
      if (mode === 'method') next.method = 'tempo';
      if (mode === 'id') next.id = 'B';
      if (mode === 'amount') Object.assign(next.request, { amount: '5' });
      if (mode === 'recipient') Object.assign(next.request, { recipient: 'other' });
      if (mode === 'expiry') Object.assign(next, { expires: '2020-01-01T00:00:00Z' });
      if (mode === 'error' || mode === 'rejected')
        throw new McpError(mode === 'error' ? -32042 : -32043, 'pay', { challenges: [next] });
    }
    return {
      isError: true,
      content: [],
      _meta: {
        [Mcp.paymentRequiredMetaKey]: {
          challenges: credential ? [next] : [offer, { ...offer, id: 'other' }],
          ...(credential && mode === 'server' ? { httpStatus: 500 } : {}),
        },
      },
    };
  });
  try {
    await server.connect(b);
    await client.connect(a);
    const wrapped = McpClient.wrap(client, { methods: [method], onPaymentRequired: hooks, requireHttps: true });
    const call = wrapped.callTool({ name: 'report' });
    if (mode === 'same' || mode === 'success' || mode === 'error')
      await expect(call).resolves.toMatchObject({ content: [] });
    else if (mode === 'lost-create' || mode === 'lost-poll') await expect(call).rejects.toThrow();
    else await expect(call).rejects.toMatchObject({ name: 'PaymentOutcomeUnknownError' });
    expect(hooks).toHaveBeenCalledOnce();
    expect(creations).toBe(1);
    expect(approvals).toBe(mode === 'lost-poll' ? 1 : 0);
    expect(executions).toBe(['same', 'success', 'error'].includes(mode) ? 1 : 0);
    expect(sent).toHaveLength(mode.startsWith('lost') ? 0 : ['same', 'error', 'repeated'].includes(mode) ? 2 : 1);
    if (sent.length === 2) expect(sent[0]).toEqual(sent[1]);
  } finally {
    method.cleanup();
    await client.close();
    await server.close();
  }
});
