# @inflowpayai/mpp-buyer

## 0.11.0

### Minor Changes

- [#131](https://github.com/inflowpayai/inflow-node/pull/131)
  [`a559a9d`](https://github.com/inflowpayai/inflow-node/commit/a559a9d32853fefda2574d46051bec539416d370) Thanks
  [@nkavian](https://github.com/nkavian)! - Re-export `Budget` and `Spend` from `mppx/client` for optional charge
  accounting. Payment defaults are unchanged.

### Patch Changes

- [#134](https://github.com/inflowpayai/inflow-node/pull/134)
  [`c921bc9`](https://github.com/inflowpayai/inflow-node/commit/c921bc977581cd88f2ba8b739b2a68ff57f591f7) Thanks
  [@nkavian](https://github.com/nkavian)! - Skip zero-amount Tempo wallet proofs during managed offer selection and
  reject direct requests before contacting InFlow. Use a separately controlled wallet for ownership proofs.

- [#134](https://github.com/inflowpayai/inflow-node/pull/134)
  [`c921bc9`](https://github.com/inflowpayai/inflow-node/commit/c921bc977581cd88f2ba8b739b2a68ff57f591f7) Thanks
  [@nkavian](https://github.com/nkavian)! - Limit automatic MCP tool payments to one credential. Resend it once only for
  an identical outstanding challenge and report uncertain payment outcomes for reconciliation.

## 0.10.0

### Minor Changes

- [#128](https://github.com/inflowpayai/inflow-node/pull/128)
  [`15d7987`](https://github.com/inflowpayai/inflow-node/commit/15d7987cd70c03d165946243774df35a9116f7ce) Thanks
  [@nkavian](https://github.com/nkavian)! - Require `mppx ^0.22.14`. The updated Buyer rejects challenges that
  explicitly request the default `Authorization` header while allowing valid offers in the same response.

### Patch Changes

- Updated dependencies
  [[`15d7987`](https://github.com/inflowpayai/inflow-node/commit/15d7987cd70c03d165946243774df35a9116f7ce)]:
  - @inflowpayai/mpp@0.14.0

## 0.9.1

### Patch Changes

- [#124](https://github.com/inflowpayai/inflow-node/pull/124)
  [`4563c51`](https://github.com/inflowpayai/inflow-node/commit/4563c51794c1c94b526c52951a5764269ca22833) Thanks
  [@nkavian](https://github.com/nkavian)! - Reject unsupported explicit MPP credential header selections before payment
  creation or subscription authorization.

- Updated dependencies
  [[`8830d04`](https://github.com/inflowpayai/inflow-node/commit/8830d04b656051d6df0c143b0ba1169a49856f32)]:
  - @inflowpayai/mpp@0.13.1

## 0.9.0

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

### Patch Changes

- Updated dependencies
  [[`fde5ecb`](https://github.com/inflowpayai/inflow-node/commit/fde5ecba327424a1aaef4dbfba5d41f1d6c69d94),
  [`393f50c`](https://github.com/inflowpayai/inflow-node/commit/393f50c8126e58a104731f447e4f04b6b410dad0)]:
  - @inflowpayai/mpp@0.13.0

## 0.8.1

### Patch Changes

- Updated dependencies
  [[`8942a04`](https://github.com/inflowpayai/inflow-node/commit/8942a04bc2ed4ff08fef7e9e76187b8e57580f42)]:
  - @inflowpayai/mpp@0.12.0

## 0.8.0

### Minor Changes

- [#96](https://github.com/inflowpayai/inflow-node/pull/96)
  [`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e) Thanks
  [@nkavian](https://github.com/nkavian)! - Add a CARD buyer method for linked Visa cards with VIC allowances, required
  merchant inputs, and optional instrument selection. Reuse approval polling and cancellation, preserve encrypted
  credentials and challenge bindings, and expose transaction identifiers on payment failure errors.

### Patch Changes

- [#83](https://github.com/inflowpayai/inflow-node/pull/83)
  [`9da6d37`](https://github.com/inflowpayai/inflow-node/commit/9da6d3709a2b8629f2a75f9cd9c5f84e15c410f0) Thanks
  [@nkavian](https://github.com/nkavian)! - Fix subscription purchases through the MPP fetch client when optional
  payment context is omitted.

- Updated dependencies
  [[`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e),
  [`6a8ec32`](https://github.com/inflowpayai/inflow-node/commit/6a8ec328ef7410b306518488c9276a003eaac9fd),
  [`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e)]:
  - @inflowpayai/mpp@0.11.0

## 0.7.3

### Patch Changes

- [#75](https://github.com/inflowpayai/inflow-node/pull/75)
  [`0c425b9`](https://github.com/inflowpayai/inflow-node/commit/0c425b937cd3f47f07141ec78053168f922deab3) Thanks
  [@nkavian](https://github.com/nkavian)! - Return the payment cancellation error when cleanup interrupts an HTTP
  request, include existing-subscription authorization in cleanup, and enforce the pending timeout during polling
  requests.

- [#78](https://github.com/inflowpayai/inflow-node/pull/78)
  [`5d0c59f`](https://github.com/inflowpayai/inflow-node/commit/5d0c59febcc3960d2dd46a2cbf506ce777f1c0c8) Thanks
  [@nkavian](https://github.com/nkavian)! - Preserve quoted challenge parameters, skip subscription fingerprints for
  unusable decoded requests, and require the matching Tempo credential proof field.

  Honor the scheduled poll time and pending deadline when a wait timer wakes early.

- Updated dependencies
  [[`354b538`](https://github.com/inflowpayai/inflow-node/commit/354b5387fa967f2837fcf19389e16dc5b521a8bd),
  [`cbf1707`](https://github.com/inflowpayai/inflow-node/commit/cbf17075a6a02ae4aa4d1b655c64bbd69e28eeca),
  [`5d0c59f`](https://github.com/inflowpayai/inflow-node/commit/5d0c59febcc3960d2dd46a2cbf506ce777f1c0c8),
  [`d060d79`](https://github.com/inflowpayai/inflow-node/commit/d060d7996f5443ec659aa1e99b353bcf8388135c)]:
  - @inflowpayai/mpp@0.10.1

## 0.7.2

### Patch Changes

- Updated dependencies
  [[`71d2045`](https://github.com/inflowpayai/inflow-node/commit/71d2045ec6c02d090bad52dce6b3bf14ef133621)]:
  - @inflowpayai/mpp@0.10.0

## 0.7.1

### Patch Changes

- Updated dependencies
  [[`2b6f377`](https://github.com/inflowpayai/inflow-node/commit/2b6f377181d45ffb969674460667903f34ce6e17)]:
  - @inflowpayai/mpp@0.9.0

## 0.7.0

### Minor Changes

- [#38](https://github.com/inflowpayai/inflow-node/pull/38)
  [`d1cbebe`](https://github.com/inflowpayai/inflow-node/commit/d1cbebe9ad2e61ecfa23331b5cbaf9be5a035859) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Expose the mppx in-place MCP client wrapper through the optional
  `@inflowpayai/mpp-buyer/mcp` entrypoint.

- [#42](https://github.com/inflowpayai/inflow-node/pull/42)
  [`fd4727f`](https://github.com/inflowpayai/inflow-node/commit/fd4727f3771fa9fef4617bca3be03b3cf3447d9e) Thanks
  [@nkavian](https://github.com/nkavian)! - Advertise settlement rails by intent and currency, require an explicit rail
  when the available choice is ambiguous, and validate InFlow subscription terms against the server contract.
  Subscription seller helpers accept multiple plans in one currency, subscription receipts preserve the server-issued
  identifier and seller reconciliation metadata, and clients can derive stable option fingerprints without volatile
  challenge or expiration fields.

### Patch Changes

- [#34](https://github.com/inflowpayai/inflow-node/pull/34)
  [`0d70feb`](https://github.com/inflowpayai/inflow-node/commit/0d70feb8c1543c88a5095f17aed33f565ea6a1a3) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Require mppx 0.8.17 for current discovery and composed-offer
  behavior.

  Expose request-aware `canOffer` hooks on the InFlow and Tempo seller method constructors.

  Re-export discovery helpers so buyers can normalize legacy metadata and sellers can emit canonical
  `x-payment-info.offers[]` documents. Document server-wide `selectOffers` policy alongside method-level gating.

- Updated dependencies
  [[`ec39b71`](https://github.com/inflowpayai/inflow-node/commit/ec39b711d355026c6d4c71d8cc472f83e78b0ba3),
  [`0d70feb`](https://github.com/inflowpayai/inflow-node/commit/0d70feb8c1543c88a5095f17aed33f565ea6a1a3),
  [`06a6eaa`](https://github.com/inflowpayai/inflow-node/commit/06a6eaa338fae4e8a321677e682077cf06409b53),
  [`fd4727f`](https://github.com/inflowpayai/inflow-node/commit/fd4727f3771fa9fef4617bca3be03b3cf3447d9e)]:
  - @inflowpayai/mpp@0.8.0

## 0.6.2

### Patch Changes

- [#31](https://github.com/inflowpayai/inflow-node/pull/31)
  [`fcf912e`](https://github.com/inflowpayai/inflow-node/commit/fcf912e9163db0779186684a86326df025bd414e) Thanks
  [@nkavian](https://github.com/nkavian)! - Require mppx 0.8.12 or newer and emit MPP receipts with `challengeId` and
  nested `settlement.amount` and `settlement.currency` fields.
- Updated dependencies
  [[`fcf912e`](https://github.com/inflowpayai/inflow-node/commit/fcf912e9163db0779186684a86326df025bd414e),
  [`56f6c8b`](https://github.com/inflowpayai/inflow-node/commit/56f6c8b9e9ad169f6bc3ee45d387dc4575946682)]:
  - @inflowpayai/mpp@0.7.1

## 0.6.1

### Patch Changes

- [#27](https://github.com/inflowpayai/inflow-node/pull/27)
  [`9b9ac40`](https://github.com/inflowpayai/inflow-node/commit/9b9ac40afb6ed778bf4d9bfc851312fb49d9812a) Thanks
  [@nkavian](https://github.com/nkavian)! - Tighten static analysis settings and clean up newly enforced TypeScript and
  ESLint diagnostics.

- Updated dependencies
  [[`a81e266`](https://github.com/inflowpayai/inflow-node/commit/a81e266b523b082ddbde9b252ad4f536229e5c27),
  [`9b9ac40`](https://github.com/inflowpayai/inflow-node/commit/9b9ac40afb6ed778bf4d9bfc851312fb49d9812a)]:
  - @inflowpayai/mpp@0.7.0

## 0.6.0

### Minor Changes

- [#24](https://github.com/inflowpayai/inflow-node/pull/24)
  [`177e4c4`](https://github.com/inflowpayai/inflow-node/commit/177e4c4962613c43d111289fe8a8a28eaf068053) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add the Tempo MPP method end to end: the shared request/credential
  schemas and types in `@inflowpayai/mpp`, seller-side challenge minting in `@inflowpayai/mpp-seller`, and buyer-side
  fulfilment in `@inflowpayai/mpp-buyer`. Tempo settles on-chain via pull-mode credentials minted by the InFlow PSP;
  fee-payer sponsorship is opt-in via `methodDetails.feePayer` and defaults to off.

### Patch Changes

- Updated dependencies
  [[`177e4c4`](https://github.com/inflowpayai/inflow-node/commit/177e4c4962613c43d111289fe8a8a28eaf068053)]:
  - @inflowpayai/mpp@0.6.0
