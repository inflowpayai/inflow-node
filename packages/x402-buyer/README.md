# @inflowpayai/x402-buyer

Buyer-side InFlow primitives that plug into the foundation V2 buyer transport (`x402HTTPClient` from `@x402/core`). This
package ships **`InflowClient`** — a subclass of `@x402/core`'s `x402Client` that routes InFlow-acceptable
`(scheme, network)` pairs through the InFlow MPC signing flow and delegates everything else to foundation-managed
schemes registered on the same instance.

## Install

```bash
pnpm add @inflowpayai/x402-buyer @x402/core
# …add @x402/evm or @x402/svm as needed for on-chain signing
```

`@inflowpayai/x402` is a runtime dependency (bundled via workspace); `@x402/core` is a peer dependency.

## InFlow Account

This package calls authenticated buyer transaction endpoints. For a buyer-only API-key integration, create a Developer
account. If the application already has a Seller account, reuse it; Seller accounts can buy. Create the account and
credential in [sandbox](https://sandbox.inflowpay.ai) for testing or [production](https://app.inflowpay.ai) for live
payments, then pass the matching `environment`. Supply either `apiKey` or a `getAccessToken` callback; the two
authentication forms are mutually exclusive.

The optional external-wallet extension below calls a public preparation endpoint and needs no InFlow account or API key.

## What's exported

- `createInflowClient(options)` — async factory. Returns a primed `InflowClient`. Primes the buyer capability cache
  before resolving, so the routing decision inside `createPaymentPayload` is synchronous against in-memory data.
- `InflowClient` — `extends @x402/core/client.x402Client`. Overrides `createPaymentPayload` to route to InFlow first and
  fall back to foundation-registered schemes. Adds `prepareInflowPayment` for callers that want to surface
  pending-approval UI before the protected request is replayed.
- `parseEvmPrivateKey`, `decodeSolanaSecret` — key-decoding helpers for callers wiring up foundation EVM/SVM schemes
  from existing InFlow-managed wallet exports.
- Typed errors: `X402AdapterRoutingError`, `X402ApprovalCancelledError`, `X402ApprovalFailedError`,
  `X402ApprovalTimeoutError`, `X402PaymentIdFormatError`, `X402InvalidEvmKeyError`, `X402InvalidSolanaKeyError`.

## Quickstart

```ts
import { createInflowClient } from '@inflowpayai/x402-buyer';
import { x402HTTPClient } from '@x402/core/client';

const core = await createInflowClient({
  apiKey: process.env.INFLOW_API_KEY!,
  environment: 'sandbox',
});
const http = new x402HTTPClient(core);

const initial = await fetch('https://api.example.com/widgets');
if (initial.status === 402) {
  const paymentRequired = http.getPaymentRequiredResponse((n) => initial.headers.get(n));
  const paymentPayload = await http.createPaymentPayload(paymentRequired);
  const paymentHeaders = http.encodePaymentSignatureHeader(paymentPayload);
  const paid = await fetch('https://api.example.com/widgets', { headers: paymentHeaders });
  const result = await http.processResponse(paid);
  if (result.kind === 'success') {
    console.log(result.body, result.settleResponse.transaction);
  }
}
```

The same composition works with axios — see [`examples/x402-buyer-axios`](../../examples/x402-buyer-axios) for the
variant that swaps `fetch` for an axios call and decodes the response header with `decodePaymentResponseHeader` from
`@x402/core/http`.

## Paying with a linked card

To select the seller's `instrument` offer, set `prefer: ['instrument']`. The seller must advertise an Instrument/USD
payment option, and your InFlow account must have a linked card.

```ts
import { createInflowClient } from '@inflowpayai/x402-buyer';

const client = await createInflowClient({
  apiKey: process.env['INFLOW_API_KEY'] ?? '',
  environment: 'sandbox',
  prefer: ['instrument'],
  instrument: { id: '00000000-0000-0000-0000-000000000123' },
});
```

Replace the example ID with a card's Instrument ID from your InFlow account. Omit `instrument` to use your primary card.
An explicit selection must belong to you and be usable; a rejected selection does not fall back to your primary card.
InFlow binds the selected card to the purchase before approval, so changing your primary card afterward does not change
the funding source for that purchase. The card identifier goes to InFlow, not into the seller's payment payload.

The default scheme preference remains `['balance', 'exact']`. Configuring an Instrument ID alone does not enable card
payments. Card payments require USD amounts of at least $0.50 in whole cents; the x402 wire amount uses 18 decimal
places.

### Card verification after approval

A signed payment payload authorizes a request; it does not prove that the seller has received payment. If seller
settlement remains pending, read the original InFlow transaction with `getPaymentStatus`. A bank verification request
appears as `nextAction`, containing a dashboard URL for the buyer to open and sign in. The SDK does not receive a Stripe
client secret or open a browser.

Use the `transactionId` returned by the original `prepareInflowPayment` handle or its `awaitPayload` result. Retain that
ID and the signed payload before submitting payment to the seller. The
[two-phase example](#two-phase-signing-pending-approval-ui) shows how to obtain them; a newly created transaction cannot
tell you what happened to the original purchase.

```ts
import { createInflowClient } from '@inflowpayai/x402-buyer';

const apiKey = process.env['INFLOW_API_KEY'];
const transactionId = process.env['TRANSACTION_ID'];
if (!apiKey || !transactionId) throw new Error('Set INFLOW_API_KEY and the original TRANSACTION_ID.');
const client = await createInflowClient({ apiKey, environment: 'sandbox' });
const payment = await client.getPaymentStatus(transactionId);
if (payment.nextAction?.type === 'authenticate_card') {
  console.log('Verify this payment:', payment.nextAction.url);
}
```

Each call performs one read by default; it does not poll automatically. Request options accept `signal`, `timeoutMs` and
`retries`. Stopping a read does not cancel the payment. An absent `nextAction` is not evidence of success. For an
Instrument purchase, wait for `SETTLED`, then retry the original seller request with the same signed payload and payment
identifier to obtain the response and receipt. Keep those values when payment is pending; do not call
`prepareInflowPayment` to start a replacement purchase. A failed status request leaves the outcome unknown.

## Composing with foundation schemes

This setup is optional. Use it when your application should also sign payments with a wallet it controls, rather than
requesting signatures from InFlow. Your application supplies a signer: the wallet's address and functions that produce
signatures. The signer can use a local private key or call a wallet provider.

Registering that signer attaches it to the client in your application. It does not register a wallet with InFlow,
deposit funds, or send the wallet's private key to InFlow. Applications that only use InFlow-managed payments do not
need this setup.

`InflowClient` extends `@x402/core`'s `x402Client`, so foundation registration helpers accept it directly:

```ts
import { createInflowClient } from '@inflowpayai/x402-buyer';
import { x402HTTPClient } from '@x402/core/client';
import { registerExactEvmScheme } from '@x402/evm/exact/client';
import { registerExactSvmScheme } from '@x402/svm/exact/client';

const core = await createInflowClient({ apiKey, environment: 'sandbox' });
registerExactEvmScheme(core, { signer: evmAccount, networks: ['eip155:1'] });
registerExactSvmScheme(core, { signer: svmKeypair, networks: ['solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'] });

const http = new x402HTTPClient(core);
```

In this example, `apiKey` is your InFlow API key; `evmAccount` and `svmKeypair` are signers supplied by your
application.

The client first looks for a seller offer that InFlow can sign. If one matches, it uses InFlow, even when an external
signer is registered. If none matches, it asks a registered external signer to sign a compatible offer. Registering a
signer does not force the client to use that wallet. A failed InFlow payment does not automatically retry with an
external wallet.

Circle Gateway offers (`extra.name: "GatewayWalletBatched"`) are excluded from both InFlow-managed and external-wallet
selection. If every offer requires Gateway, payment creation fails with `X402AdapterRoutingError` explaining that InFlow
does not support Circle Gateway. Other offers in the same response remain eligible for selection.

Permit2 payments use the external-wallet path; InFlow-managed signing and `prepareInflowPayment` exclude them. For
EIP-2612 sponsorship, use `@x402/evm` 2.27.0 or later and supply the network's `schemeOptions.rpcUrl` for nonce and
allowance reads. The seller must declare sponsorship for a compatible token; the foundation signs an exact-amount permit
when allowance is insufficient.

InFlow-managed Solana payments require existing recipient token accounts. Splits are available only when the platform
advertises a split limit for the network and the offer stays within it. Register a compatible external-wallet scheme for
offers that InFlow cannot sign.

### External-wallet spending controls

The foundation's `@x402/core` client applies two defaults before an external signer creates a payment:

- It accepts only tokens recognized by the registered scheme's built-in token list. For EVM payments, recognition uses
  the network and token contract address, not just the token's name.
- It limits each payment in those recognized tokens to $1.

These are buyer-client controls, not limits on merchant prices. Your application decides whether to keep, configure, or
disable them. They do not apply to InFlow-managed signing or `prepareInflowPayment`.

This example registers your EVM signer for Arc mainnet and explicitly configures its USDC without a spending cap:

```ts
registerExactEvmScheme(core, { signer: evmAccount, networks: ['eip155:5042'] });
core.setSpendControls({
  maxAmountPerPayment: false,
  allowedAssets: [
    {
      network: 'eip155:5042',
      asset: '0x3600000000000000000000000000000000000000',
    },
  ],
});
```

`maxAmountPerPayment: false` disables the default dollar cap. The token restriction remains: the client accepts its
built-in recognized tokens plus the listed Arc USDC contract. To cap the Arc entry instead, add
`maxAmountPerPayment: '25000000'` inside that entry. USDC has six decimal places, so this is a $25 cap. Per-token caps
use integer atomic amounts; the cap is optional.

To disable both the token restriction and all foundation spending caps:

```ts
core.setSpendControls(false);
```

These calls replace the client's spending-control configuration. They do not register a signer or add support for a
payment scheme. See the [Solana example](../../examples/x402-buyer-x402-svm) for custom-mint configuration.

## EIP-7702 sponsorship for external wallets

For tokens without EIP-2612, register the optional extension alongside the foundation EVM scheme. Install `@x402/evm`
2.27.0 or later and `viem` 2.56.3 or later. Ordinary buyer imports do not load these optional dependencies.

```ts
import { x402Client } from '@x402/core/client';
import { registerExactEvmScheme } from '@x402/evm/exact/client';
import { createInflowEip7702GasSponsoringExtension } from '@inflowpayai/x402-buyer/eip7702';
import type { InflowEip7702Signer } from '@inflowpayai/x402-buyer/eip7702';

function externalBuyer(
  signer: InflowEip7702Signer & Parameters<typeof registerExactEvmScheme>[1]['signer'],
  consentToDelegation: Parameters<typeof createInflowEip7702GasSponsoringExtension>[0]['consentToDelegation'],
) {
  const client = new x402Client();
  registerExactEvmScheme(client, { signer, networks: ['eip155:84532'] });
  client.registerExtension(
    createInflowEip7702GasSponsoringExtension({
      environment: 'sandbox',
      signer,
      consentToDelegation,
    }),
  );
  return client;
}
```

Supply your external owner's signing callbacks and a `readContract` implementation for the selected chain. The consent
callback must show the chain and delegation address to the owner and return true only after approval. It is called when
delegation is needed, before `signAuthorization`. Wallets that cannot authorize this specific delegation cannot use this
extension.

With `@x402/core` 2.25.0 or later, use `x402Client.fromConfig` to explicitly allow non-default tokens through
`spendControls.allowedAssets`, specifying the network, token address and an atomic `maxAmountPerPayment` cap.
Sponsorship does not bypass the foundation client's spending controls.

The seller must declare `inflowEip7702GasSponsoring`. When allowance is insufficient, the extension calls the configured
InFlow environment's `/v1/x402/eip7702/prepare`, validates the exact approval-and-payment batch and operation hash, then
collects the owner's signatures. It never broadcasts. The facilitator submits the prepared operation at settlement. The
extension uses EntryPoint 0.7 and SemiModularAccount7702 v1.1.0 at `0x77021100bD87b7008E5E1989d0eB38555d0d0000`. It does
not support installed execution hooks or alternative nonce keys. Preparation errors and wallet rejections stop the
payment; they do not select another funding source.

Delegation is persistent: it can remain installed even if payment execution fails. EIP-7702 authorization has no
deadline; the preparation expiry does not revoke it. Only the token approval and payment calls are atomic. Existing
delegations must be compatible with the pinned implementation. This is a custom InFlow protocol, not the standard
`erc20ApprovalGasSponsoring` raw-transaction extension. Managed InFlow buyers remain excluded from Permit2 signing.

## Payment-creation hooks

Hooks registered with `onBeforePaymentCreation`, `onAfterPaymentCreation`, and `onPaymentCreationFailure` apply to
`createPaymentPayload` for both InFlow-managed and foundation-managed payments. Hooks run in registration order. A
before hook returning `{ abort: true, reason: 'Policy blocked' }` stops transaction creation and signing; capability and
balance lookups can already have occurred. Aborts and before-hook exceptions do not trigger failure recovery.

After hooks receive the created payload. Signing errors and after-hook exceptions reach failure hooks; the first
`{ recovered: true, payload }` result supplies the returned payload without rerunning after hooks. Without recovery, the
original error propagates. Manual hooks run before hooks supplied by registered extensions declared in the seller's
response. External-wallet scheme hooks and payload enrichment remain part of foundation signing.

Registered payment policies filter or transform the supported managed offers before selection. Rejecting all managed
offers stops payment rather than falling back to another wallet. When no managed offer exists, foundation selection
applies its own policies and spending controls. Managed selection does not apply foundation spending controls.

## Two-phase signing (pending-approval UI)

For callers that want to surface a pending-approval state to the user before the protected request is replayed,
`prepareInflowPayment` returns a `PreparedPayment` handle:

```ts
const prepared = await core.prepareInflowPayment(requirement, {
  resource: paymentRequired.resource,
  x402Version: paymentRequired.x402Version,
});
console.log(`approval ${prepared.approvalId} pending — show dashboard prompt`);

try {
  const payment = await prepared.awaitPayload({ timeoutMs: 5 * 60 * 1000 });
  console.log('Signed payment ready for transaction:', payment.transactionId);
} catch (err) {
  void prepared.cancel(); // fire-and-forget; never rejects
  throw err;
}
```

The two-phase flow is InFlow-specific — there's no foundation equivalent. `prepareInflowPayment` throws
`X402AdapterRoutingError` if the requirement is not in the InFlow buyer capability cache.

Save `prepared.transactionId` when preparation returns. Save `payment.encodedPayload` securely after signing and use it
for the original seller request's `PAYMENT-SIGNATURE` header. Do not log the payload. Keep the original request and
payload for settlement recovery; polling for approval and checking settlement are separate operations.

Use `selectInflowRequirement` to apply registered selection policies before preparation. Preparation accepts the chosen
requirement and does not rerun policies against that single offer. Before hooks run before the approval is created;
their context contains only the chosen offer. After hooks run once when `awaitPayload` obtains the signed payment,
including when callers wait concurrently. Two-phase hooks receive copies for inspection; they cannot rewrite the
server-produced payment or request. Failure recovery and payload enrichment do not apply to this flow, because its
handle identifies one specific server transaction and approval.

A polling failure permits another wait on the same handle. An after-hook failure remains the completion result and does
not rerun hooks. Neither failure automatically cancels a two-phase approval; call `cancel()` when abandoning it.
Cancellation prevents subsequent waits from returning a payment, including cancellation during an after hook.

## Signing timeouts

`SignOptions.timeoutMs` defaults to **15 minutes** to match the server-side approval expiry. Each `awaitPayload` attempt
starts its own budget, covering polling requests and waits between them. An expired budget aborts the active request and
rejects late payloads. Transaction creation uses the separate HTTP request timeout. Custom fetch implementations must
honor their abort signal. `SignOptions.pollIntervalMs` defaults to **5 seconds** — caller-overridable, no jitter or
backoff. Network failures, HTTP 429 and 5xx responses are retried within the budget. Other HTTP errors and
credential-provider failures propagate immediately. A two-phase failure does not cancel the approval; its caller still
owns the handle.

## Seller redirects

`sellerProbe` and `replayWithPayment` return redirect responses without following them. Inspect the status and
`Location` header before choosing a destination. Payment signatures, credentials and request bodies are sent only to the
supplied URL; these helpers do not forward them to a redirect target.

## Caller-supplied payment IDs

```ts
import { generatePaymentId } from '@inflowpayai/x402/extensions';

const paymentId = generatePaymentId(); // 'pay_<32 hex>'
const prepared = await core.prepareInflowPayment(requirement, context, { paymentId });
```

The ID is forwarded to the server's `remotePaymentId` field and embedded in the resulting
`PaymentPayload.extensions['payment-identifier']`. Invalid format (16–128 chars, `^[a-zA-Z0-9_-]+$`) throws
`X402PaymentIdFormatError` before any server round trip. The one-shot `createPaymentPayload` path doesn't carry a
per-call `paymentId` — use `prepareInflowPayment` when a custom ID is required.

On servers supporting buyer-creation idempotency, the identifier is case-sensitive and scoped to the authenticated
buyer. Repeating the same requirements, resource, protocol version, service and authorization context returns the
original approval and transaction identifiers. Conflicting reuse returns HTTP 409 through `InflowApiError`. A cancelled,
expired or failed payment does not become a replacement payment; use a new identifier for a new attempt.

Creation has no automatic transport retries. Idempotency requires server support; forwarding an identifier alone does
not prove that an older deployment deduplicates creation. Polling an existing handle does not create another approval.

## See also

- [@inflowpayai/x402](../x402) — protocol types and HTTP client
- [Product overview](../../docs/x402/README.md)
- [Architecture](../../docs/x402/architecture.md) — buyer-side composition, request lifecycle, conflict precedence
- [Extensions](../../docs/x402/extensions.md) — `payment-identifier` end-to-end

## License

MIT.
