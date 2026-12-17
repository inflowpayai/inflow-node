import { canonicalize } from '@inflowpayai/mpp';
import type { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { Challenge, Credential, Errors, Mcp } from 'mppx';
import { McpClient as upstream } from 'mppx/mcp/client';

type Call = Client['callTool'];

// mppx stores the unwrapped method here. Both wrappers must bind the same original
// or an inner payment loop can buy again before the outer guard sees a rejection.
const originalCall = Symbol.for('mppx.mcp.client.wrapper');

function original(client: Pick<Client, 'callTool'> & { [originalCall]?: Call }): Call {
  const send = client[originalCall] ?? client.callTool;
  Object.defineProperty(client, originalCall, { configurable: true, value: send });
  return send.bind(client);
}

function repeat(data: unknown, challenge: Challenge.Challenge): boolean {
  if (!data || typeof data !== 'object' || !('challenges' in data)) return false;
  if ('problem' in data || 'failure' in data || ('httpStatus' in data && data.httpStatus !== 402)) return false;
  if (challenge.expires && !(Date.parse(challenge.expires) > Date.now())) return false;
  return canonicalize(data.challenges) === canonicalize([challenge]);
}

// Intercept paid replies before mppx can turn them into another credential request.
function guarded(send: Call): Call {
  return async (params, schema, options) => {
    const raw = params._meta?.[Mcp.credentialMetaKey];
    if (raw == null) return send(params, schema, options);
    const value = typeof raw === 'string' ? Credential.deserialize(raw) : raw;
    if (typeof value !== 'object' || !('challenge' in value) || !('payload' in value))
      throw new Error('Invalid MCP payment credential.');
    const challenge = Challenge.Schema.parse(value.challenge);
    const credential = Credential.serialize({ ...value, challenge, payload: value.payload });
    const payload = value.payload;
    const transactionHash =
      payload && typeof payload === 'object' && 'hash' in payload && typeof payload.hash === 'string'
        ? payload.hash
        : undefined;
    for (let attempt = 0; ; attempt++) {
      let cause: unknown;
      try {
        const result = await send(params, schema, options);
        const required = result._meta?.[Mcp.paymentRequiredMetaKey];
        if (required === undefined) return result;
        if (!transactionHash && attempt === 0 && !options?.signal?.aborted && repeat(required, challenge)) continue;
        cause = result;
      } catch (error) {
        if (
          !transactionHash &&
          attempt === 0 &&
          !options?.signal?.aborted &&
          upstream.isPaymentRequiredError(error) &&
          error.code === Mcp.paymentRequiredCode &&
          repeat(error.data, challenge)
        )
          continue;
        cause = error;
      }
      throw new Errors.PaymentOutcomeUnknownError({ challenge, credential, cause, transactionHash });
    }
  };
}

/** In-place MCP integration. One credential may be resent once for an identical payment request. */
export const McpClient: typeof upstream = {
  ...upstream,
  wrap(client, config) {
    const send = original(client);
    const wrapped = upstream.wrap(
      {
        callTool: guarded(send),
        get transport() {
          return 'transport' in client ? client.transport : undefined;
        },
      },
      config,
    );
    return Object.assign(client, { callTool: wrapped.callTool });
  },
};
