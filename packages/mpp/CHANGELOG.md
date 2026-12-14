# @inflowpayai/mpp

## 0.14.0

### Minor Changes

- [#128](https://github.com/inflowpayai/inflow-node/pull/128)
  [`15d7987`](https://github.com/inflowpayai/inflow-node/commit/15d7987cd70c03d165946243774df35a9116f7ce) Thanks
  [@nkavian](https://github.com/nkavian)! - Require `mppx ^0.22.14`. The updated Buyer rejects challenges that
  explicitly request the default `Authorization` header while allowing valid offers in the same response.

## 0.13.1

### Patch Changes

- [#122](https://github.com/inflowpayai/inflow-node/pull/122)
  [`8830d04`](https://github.com/inflowpayai/inflow-node/commit/8830d04b656051d6df0c143b0ba1169a49856f32) Thanks
  [@nkavian](https://github.com/nkavian)! - Expose shared payment amount interpretation for CARD and Stripe USD
  summaries in decimal dollars, preserving protocol requests and exact precision.

## 0.13.0

### Minor Changes

- [#121](https://github.com/inflowpayai/inflow-node/pull/121)
  [`fde5ecb`](https://github.com/inflowpayai/inflow-node/commit/fde5ecba327424a1aaef4dbfba5d41f1d6c69d94) Thanks
  [@nkavian](https://github.com/nkavian)! - Upgrade the supported MPP and x402 foundations. Add optional method-specific
  MPP buyer limits checked during offer selection and before requesting payment credentials.

  Support explicit per-request cancellation through MPP buyer context signals without sending them to the payment server
  or cancelling other requests sharing the method.

  Expose request-local HTTP response headers and forward facilitator extension-response metadata to seller hooks without
  including it in buyer payment receipts.

  Preserve the facilitator's advertised Solana transaction versions in seller payment requirements.

  Preserve alternate MPP credential headers through challenge parsing and buyer/seller forwarding so payment credentials
  can coexist with application authorization.

  Expose upstream payment-header codecs and their wire types through `@inflowpayai/x402/http`.

- [#115](https://github.com/inflowpayai/inflow-node/pull/115)
  [`393f50c`](https://github.com/inflowpayai/inflow-node/commit/393f50c8126e58a104731f447e4f04b6b410dad0) Thanks
  [@nkavian](https://github.com/nkavian)! - Expose the optional seller-accessible InFlow transaction ID in MPP receipts
  and provide `getInflowTransactionId` for x402 settlement extensions. Preserve MPP correlation through receipt
  conversion even when unrelated extensions reach their size limit. Existing settlement references and payment behavior
  are unchanged, and receipts without correlation remain supported.

## 0.12.0

### Minor Changes

- [#102](https://github.com/inflowpayai/inflow-node/pull/102)
  [`8942a04`](https://github.com/inflowpayai/inflow-node/commit/8942a04bc2ed4ff08fef7e9e76187b8e57580f42) Thanks
  [@nkavian](https://github.com/nkavian)! - Allow asynchronous API-key providers to resolve a fresh key for each request
  attempt.

## 0.11.0

### Minor Changes

- [#96](https://github.com/inflowpayai/inflow-node/pull/96)
  [`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e) Thanks
  [@nkavian](https://github.com/nkavian)! - Add `getPaymentStatus` for reading settlement status and buyer
  card-verification actions on an existing InFlow transaction. Keep credential and payload readiness separate from
  payment settlement.

- [#95](https://github.com/inflowpayai/inflow-node/pull/95)
  [`6a8ec32`](https://github.com/inflowpayai/inflow-node/commit/6a8ec328ef7410b306518488c9276a003eaac9fd) Thanks
  [@nkavian](https://github.com/nkavian)! - Add CARD seller acceptance for USD Visa network-token payments. Load
  merchant and public encryption details from InFlow, construct bound challenges through mppx, and delegate credential
  validation and settlement to InFlow.

- [#96](https://github.com/inflowpayai/inflow-node/pull/96)
  [`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e) Thanks
  [@nkavian](https://github.com/nkavian)! - Add a CARD buyer method for linked Visa cards with VIC allowances, required
  merchant inputs, and optional instrument selection. Reuse approval polling and cancellation, preserve encrypted
  credentials and challenge bindings, and expose transaction identifiers on payment failure errors.

## 0.10.1

### Patch Changes

- [#66](https://github.com/inflowpayai/inflow-node/pull/66)
  [`354b538`](https://github.com/inflowpayai/inflow-node/commit/354b5387fa967f2837fcf19389e16dc5b521a8bd) Thanks
  [@nkavian](https://github.com/nkavian)! - Preserve InFlow API error codes and messages from structured error
  responses, including Seller-account rejections.

- [#69](https://github.com/inflowpayai/inflow-node/pull/69)
  [`cbf1707`](https://github.com/inflowpayai/inflow-node/commit/cbf17075a6a02ae4aa4d1b655c64bbd69e28eeca) Thanks
  [@nkavian](https://github.com/nkavian)! - Preserve TIMEOUT errors when native fetch replaces an internal abort reason,
  including timeouts while reading response bodies.

- [#78](https://github.com/inflowpayai/inflow-node/pull/78)
  [`5d0c59f`](https://github.com/inflowpayai/inflow-node/commit/5d0c59febcc3960d2dd46a2cbf506ce777f1c0c8) Thanks
  [@nkavian](https://github.com/nkavian)! - Preserve quoted challenge parameters, skip subscription fingerprints for
  unusable decoded requests, and require the matching Tempo credential proof field.

  Honor the scheduled poll time and pending deadline when a wait timer wakes early.

- [#77](https://github.com/inflowpayai/inflow-node/pull/77)
  [`d060d79`](https://github.com/inflowpayai/inflow-node/commit/d060d7996f5443ec659aa1e99b353bcf8388135c) Thanks
  [@nkavian](https://github.com/nkavian)! - Prevent API credentials from following redirects, stop retries when the
  caller cancels, and disable automatic retries by default when creating a transaction or subscription authorization.

## 0.10.0

### Minor Changes

- [#50](https://github.com/inflowpayai/inflow-node/pull/50)
  [`71d2045`](https://github.com/inflowpayai/inflow-node/commit/71d2045ec6c02d090bad52dce6b3bf14ef133621) Thanks
  [@nkavian](https://github.com/nkavian)! - Allow buyer transaction requests to carry a known Service identifier and
  single-use TAP evidence.

## 0.9.0

### Minor Changes

- [#45](https://github.com/inflowpayai/inflow-node/pull/45)
  [`2b6f377`](https://github.com/inflowpayai/inflow-node/commit/2b6f377181d45ffb969674460667903f34ce6e17) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Split seller credential handling into non-mutating validation and
  authoritative broadcast, with neutral credential lifecycle request types and typed lifecycle failures.

## 0.8.0

### Minor Changes

- [#42](https://github.com/inflowpayai/inflow-node/pull/42)
  [`fd4727f`](https://github.com/inflowpayai/inflow-node/commit/fd4727f3771fa9fef4617bca3be03b3cf3447d9e) Thanks
  [@nkavian](https://github.com/nkavian)! - Advertise settlement rails by intent and currency, require an explicit rail
  when the available choice is ambiguous, and validate InFlow subscription terms against the server contract.
  Subscription seller helpers accept multiple plans in one currency, subscription receipts preserve the server-issued
  identifier and seller reconciliation metadata, and clients can derive stable option fingerprints without volatile
  challenge or expiration fields.

### Patch Changes

- [#35](https://github.com/inflowpayai/inflow-node/pull/35)
  [`ec39b71`](https://github.com/inflowpayai/inflow-node/commit/ec39b711d355026c6d4c71d8cc472f83e78b0ba3) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Align MPP problem handling and receipt parsing with the current
  protocol while preserving existing wire behavior.

  - Parse and expose optional `hint` and `details` on `MppProblemDetail`.
  - Sanitise `extensions` so it cannot override canonical RFC 9457 fields, top-level `hint`/`details`, or challenge
    identifiers.
  - Preserve forward-compatible, method-specific top-level receipt fields from `/v1/mpp/redeem` responses when
    translating to mppx receipts, including the InFlow server's optional external and subscription identifiers.

- [#34](https://github.com/inflowpayai/inflow-node/pull/34)
  [`0d70feb`](https://github.com/inflowpayai/inflow-node/commit/0d70feb8c1543c88a5095f17aed33f565ea6a1a3) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Require mppx 0.8.17 for current discovery and composed-offer
  behavior.

  Expose request-aware `canOffer` hooks on the InFlow and Tempo seller method constructors.

  Re-export discovery helpers so buyers can normalize legacy metadata and sellers can emit canonical
  `x-payment-info.offers[]` documents. Document server-wide `selectOffers` policy alongside method-level gating.

- [#37](https://github.com/inflowpayai/inflow-node/pull/37)
  [`06a6eaa`](https://github.com/inflowpayai/inflow-node/commit/06a6eaa338fae4e8a321677e682077cf06409b53) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Reject missing or empty MPP challenge identifiers at both parsing
  and rendering boundaries.

## 0.7.1

### Patch Changes

- [#31](https://github.com/inflowpayai/inflow-node/pull/31)
  [`fcf912e`](https://github.com/inflowpayai/inflow-node/commit/fcf912e9163db0779186684a86326df025bd414e) Thanks
  [@nkavian](https://github.com/nkavian)! - Require mppx 0.8.12 or newer and emit MPP receipts with `challengeId` and
  nested `settlement.amount` and `settlement.currency` fields.

- [#31](https://github.com/inflowpayai/inflow-node/pull/31)
  [`56f6c8b`](https://github.com/inflowpayai/inflow-node/commit/56f6c8b9e9ad169f6bc3ee45d387dc4575946682) Thanks
  [@nkavian](https://github.com/nkavian)! - Validate credential structure during decoding, accept core MPP receipts
  while preserving method-specific extensions, and reject empty required fields and duplicate parameters when parsing
  payment challenges.

## 0.7.0

### Minor Changes

- [#29](https://github.com/inflowpayai/inflow-node/pull/29)
  [`a81e266`](https://github.com/inflowpayai/inflow-node/commit/a81e266b523b082ddbde9b252ad4f536229e5c27) Thanks
  [@nkavian](https://github.com/nkavian)! - Preserve the challenge `opaque` blob through parse, render, and the echoed
  credential `challenge` so a seller can recompute its HMAC challenge binding, and add optional `amount`/`currency`
  settlement fields to `MppReceipt` for reconciliation.

### Patch Changes

- [#27](https://github.com/inflowpayai/inflow-node/pull/27)
  [`9b9ac40`](https://github.com/inflowpayai/inflow-node/commit/9b9ac40afb6ed778bf4d9bfc851312fb49d9812a) Thanks
  [@nkavian](https://github.com/nkavian)! - Tighten static analysis settings and clean up newly enforced TypeScript and
  ESLint diagnostics.

## 0.6.0

### Minor Changes

- [#24](https://github.com/inflowpayai/inflow-node/pull/24)
  [`177e4c4`](https://github.com/inflowpayai/inflow-node/commit/177e4c4962613c43d111289fe8a8a28eaf068053) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add the Tempo MPP method end to end: the shared request/credential
  schemas and types in `@inflowpayai/mpp`, seller-side challenge minting in `@inflowpayai/mpp-seller`, and buyer-side
  fulfilment in `@inflowpayai/mpp-buyer`. Tempo settles on-chain via pull-mode credentials minted by the InFlow PSP;
  fee-payer sponsorship is opt-in via `methodDetails.feePayer` and defaults to off.

## 0.5.1

### Patch Changes

- [#19](https://github.com/inflowpayai/inflow-node/pull/19)
  [`9c18441`](https://github.com/inflowpayai/inflow-node/commit/9c18441acc9f69873c6a94690bb12d6672db5de5) Thanks
  [@nkavian](https://github.com/nkavian)! - Source the challenge `recipient` from the authenticated seller.
  `GET /v1/mpp/config` now returns the seller's `sellerId`, and the seller `inflow` method stamps it as the `recipient`
  on every minted challenge. Adds `sellerId` to the `MppConfigResponse` type (`@inflowpayai/mpp`) and removes the
  `recipient` option from `InflowSellerParameters` (`@inflowpayai/mpp-seller`) — the recipient is no longer
  caller-supplied. Fixes the server rejecting fulfilment with `invalid-challenge: "Recipient or sender is missing."`

- [#19](https://github.com/inflowpayai/inflow-node/pull/19)
  [`9c18441`](https://github.com/inflowpayai/inflow-node/commit/9c18441acc9f69873c6a94690bb12d6672db5de5) Thanks
  [@nkavian](https://github.com/nkavian)! - Remove the MPP protocol/SDK version gate. The server's `GET /v1/mpp/config`
  response no longer carries `protocolVersion` or `minSdkVersion`, so the SDK no longer reads or enforces them. Removed
  from `@inflowpayai/mpp`: the `MPP_PROTOCOL_VERSION` and `MPP_SDK_VERSION` constants, the `MppProtocolVersionError`
  error class, and the `protocolVersion`/`minSdkVersion` fields on the `MppConfigResponse` type.
  `@inflowpayai/mpp-seller` no longer re-exports `MppProtocolVersionError`, and `createConfigClient` no longer
  version-gates on load.

## 0.5.0

### Minor Changes

- Initial release: the shared MPP definitions for InFlow's `inflow` payment method — the `inflow` `Method` namespace
  (defaulting to `charge`), the MPP wire types, the RFC 8785 JCS + base64url codec and `WWW-Authenticate: Payment`
  header render/parse, the InFlow MPP REST client, protocol constants, and typed errors.
