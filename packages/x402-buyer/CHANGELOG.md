# @inflowpayai/x402-buyer

## 0.13.2

### Patch Changes

- [#136](https://github.com/inflowpayai/inflow-node/pull/136)
  [`3055c77`](https://github.com/inflowpayai/inflow-node/commit/3055c7765588e2406175d979d4b5eee08894c96c) Thanks
  [@nkavian](https://github.com/nkavian)! - Allow exact Solana splits within the platform's advertised recipient limit
  using existing token accounts. Preserve the gross amount and ordered distribution when requesting managed signatures
  and issuing seller offers.
- Updated dependencies
  [[`3055c77`](https://github.com/inflowpayai/inflow-node/commit/3055c7765588e2406175d979d4b5eee08894c96c)]:
  - @inflowpayai/x402@0.13.2

## 0.13.1

### Patch Changes

- [#130](https://github.com/inflowpayai/inflow-node/pull/130)
  [`2394351`](https://github.com/inflowpayai/inflow-node/commit/23943514bf58d4b496d86189c57c9e0c38deb663) Thanks
  [@nkavian](https://github.com/nkavian)! - Update the x402 foundation packages to 2.34.0. Keep Solana split and
  recipient token-account creation offers out of managed signing while allowing external wallets to handle them.
- Updated dependencies
  [[`2394351`](https://github.com/inflowpayai/inflow-node/commit/23943514bf58d4b496d86189c57c9e0c38deb663)]:
  - @inflowpayai/x402@0.13.1

## 0.13.0

### Minor Changes

- [#126](https://github.com/inflowpayai/inflow-node/pull/126)
  [`dc39e41`](https://github.com/inflowpayai/inflow-node/commit/dc39e41950337ee22de90fd3bc87bc7f55c65492) Thanks
  [@nkavian](https://github.com/nkavian)! - Support explicit builder attribution for managed payments, including
  prepared payments. Preserve seller and buyer codes using native x402 merging and submit them before approval creation
  so the payment service can persist the canonical payload for later retrieval. Retain payment identifiers and keep
  encoded headers consistent with attributed payloads.

## 0.12.0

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
  - @inflowpayai/x402@0.13.0

## 0.11.2

### Patch Changes

- [#108](https://github.com/inflowpayai/inflow-node/pull/108)
  [`5aa9f37`](https://github.com/inflowpayai/inflow-node/commit/5aa9f37b67370a07beec05788ba7465cb721206c) Thanks
  [@nkavian](https://github.com/nkavian)! - Exclude Circle Gateway offers from managed and external-wallet payment
  selection, and reject direct managed preparation before creating an approval.

## 0.11.1

### Patch Changes

- Updated dependencies
  [[`8942a04`](https://github.com/inflowpayai/inflow-node/commit/8942a04bc2ed4ff08fef7e9e76187b8e57580f42)]:
  - @inflowpayai/x402@0.12.0

## 0.11.0

### Minor Changes

- [#96](https://github.com/inflowpayai/inflow-node/pull/96)
  [`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e) Thanks
  [@nkavian](https://github.com/nkavian)! - Forward the buyer's selected Instrument ID for x402 card payments. Omit the
  selection to use the primary card; rejected selections do not fall back to another funding source.

- [#96](https://github.com/inflowpayai/inflow-node/pull/96)
  [`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e) Thanks
  [@nkavian](https://github.com/nkavian)! - Add `getPaymentStatus` for reading settlement status and buyer
  card-verification actions on an existing InFlow transaction. Keep credential and payload readiness separate from
  payment settlement.

### Patch Changes

- Updated dependencies
  [[`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e)]:
  - @inflowpayai/x402@0.11.0

## 0.10.0

### Minor Changes

- [#62](https://github.com/inflowpayai/inflow-node/pull/62)
  [`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add opt-in external-wallet EIP-7702 sponsorship through the buyer's
  optional `eip7702` subpath and capability-gated seller route declarations. Validate hosted preparation against the
  exact approval and Permit2 payment before requesting delegation and operation signatures. Preserve standard EIP-2612
  and managed-buyer routing.

### Patch Changes

- [#76](https://github.com/inflowpayai/inflow-node/pull/76)
  [`d4e87d0`](https://github.com/inflowpayai/inflow-node/commit/d4e87d074a3d73f6c63ab8e642f69a3e0f7d56c9) Thanks
  [@nkavian](https://github.com/nkavian)! - Preserve permanent polling errors, enforce polling deadlines during
  requests, and avoid including malformed private-key input in errors. Return seller redirects without forwarding
  payment signatures or credentials automatically.

- [#62](https://github.com/inflowpayai/inflow-node/pull/62)
  [`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add token capability metadata and an `inflowRoute` companion helper
  for explicitly selected Permit2 offers and gated EIP-2612 sponsorship declarations. Keep Permit2 payments on
  external-wallet signing paths, excluding InFlow-managed treasury signing.

- [#68](https://github.com/inflowpayai/inflow-node/pull/68)
  [`bfa2c3f`](https://github.com/inflowpayai/inflow-node/commit/bfa2c3f88b6f0c104f39887dce15779b88d42885) Thanks
  [@nkavian](https://github.com/nkavian)! - Require x402 foundation 2.27.0 for protected-route fixes and updated
  external-wallet spending controls. Update framework compatibility coverage and custom-mint example configuration.
  Fastify remains on its published 2.26.0 adapter and does not receive the 2.27.0 route fix.

  Apply registered policies and declared extension lifecycle hooks to managed payments. Run before and after hooks for
  two-phase payments while preserving their server payload, cancellation, and shared completion behavior.

- [#67](https://github.com/inflowpayai/inflow-node/pull/67)
  [`f90fc12`](https://github.com/inflowpayai/inflow-node/commit/f90fc1207ff2c4987ef8bead805f966aeb264239) Thanks
  [@nkavian](https://github.com/nkavian)! - Run registered payment-creation hooks for InFlow-managed payments, allowing
  before hooks to prevent transaction creation and failure hooks to recover signing errors.
- Updated dependencies
  [[`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0),
  [`cbf1707`](https://github.com/inflowpayai/inflow-node/commit/cbf17075a6a02ae4aa4d1b655c64bbd69e28eeca),
  [`dd0f98b`](https://github.com/inflowpayai/inflow-node/commit/dd0f98b4052db4fec03d819890f824c32dd49a5e),
  [`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0),
  [`bfa2c3f`](https://github.com/inflowpayai/inflow-node/commit/bfa2c3f88b6f0c104f39887dce15779b88d42885),
  [`f5d6c26`](https://github.com/inflowpayai/inflow-node/commit/f5d6c26de1156d4861c8f815d0cc085d8ef4683e)]:
  - @inflowpayai/x402@0.10.0

## 0.9.1

### Patch Changes

- [#56](https://github.com/inflowpayai/inflow-node/pull/56)
  [`8ca7290`](https://github.com/inflowpayai/inflow-node/commit/8ca729022e9c2520eb5b1848ded7378eac44d76e) Thanks
  [@nkavian](https://github.com/nkavian)! - Encode x402 payment identifiers using the standard extension envelope.

- Updated dependencies
  [[`8ca7290`](https://github.com/inflowpayai/inflow-node/commit/8ca729022e9c2520eb5b1848ded7378eac44d76e)]:
  - @inflowpayai/x402@0.9.1

## 0.9.0

### Minor Changes

- [#50](https://github.com/inflowpayai/inflow-node/pull/50)
  [`71d2045`](https://github.com/inflowpayai/inflow-node/commit/71d2045ec6c02d090bad52dce6b3bf14ef133621) Thanks
  [@nkavian](https://github.com/nkavian)! - Allow callers to add fields to the InFlow transaction-creation request
  without overriding its core payment fields.

## 0.8.0

### Minor Changes

- [#40](https://github.com/inflowpayai/inflow-node/pull/40)
  [`c95b2ea`](https://github.com/inflowpayai/inflow-node/commit/c95b2eaa3db29aa91a551a54898761343cecf98c) Thanks
  [@nkavian](https://github.com/nkavian)! - Require the hardened x402 foundation 2.22 release across the SDK suite,
  including its protections for encoded separators, bare wildcard prefixes, and encoded line terminators in route
  matching. Seller scheme registrations now declare authorization-only payment flows for exactly the asset transfer
  methods emitted by InFlow seller config, preserving the existing verify-before-handler and settle-after-handler
  behavior while adopting the current foundation contract.

### Patch Changes

- Updated dependencies
  [[`c95b2ea`](https://github.com/inflowpayai/inflow-node/commit/c95b2eaa3db29aa91a551a54898761343cecf98c)]:
  - @inflowpayai/x402@0.9.0

## 0.7.1

### Patch Changes

- [#26](https://github.com/inflowpayai/inflow-node/pull/26)
  [`22ea453`](https://github.com/inflowpayai/inflow-node/commit/22ea453c152757f1f1a8ec7aa73e44edfa3eacc8) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add `normalizeDecimalString` and apply it to buyer ledger balances
  (`getBalances`), collapsing padded decimal strings like `0.010000000000000000` to `0.01` for display. Facilitator
  settle responses are left untouched.
- Updated dependencies
  [[`22ea453`](https://github.com/inflowpayai/inflow-node/commit/22ea453c152757f1f1a8ec7aa73e44edfa3eacc8),
  [`9b9ac40`](https://github.com/inflowpayai/inflow-node/commit/9b9ac40afb6ed778bf4d9bfc851312fb49d9812a)]:
  - @inflowpayai/x402@0.8.1

## 0.7.0

### Minor Changes

- [#17](https://github.com/inflowpayai/inflow-node/pull/17)
  [`45540f2`](https://github.com/inflowpayai/inflow-node/commit/45540f2253b1c814ae6c41daa1f4375214c7fa41) Thanks
  [@nkavian](https://github.com/nkavian)! - Add `INFLOW_AMOUNT_SCALE` (the `inflow:1` atomic-unit scale, 1e18) to
  `@inflowpayai/x402` and export it from the package root. Add the `firstErrorEntry` helper for reading the InFlow
  `{ errors: [...] }` envelope, and reshape `InflowApiError.from()` so `.message` is the server's human-readable message
  while transport details (`endpoint`, `httpStatus`, `requestId`, `code`, `body`) are carried as instance fields rather
  than folded into the message string.

  `@inflowpayai/x402-buyer` gains a buyer-side signer module and an expanded `InflowClient` surface.

### Patch Changes

- Updated dependencies
  [[`45540f2`](https://github.com/inflowpayai/inflow-node/commit/45540f2253b1c814ae6c41daa1f4375214c7fa41)]:
  - @inflowpayai/x402@0.8.0

## 0.6.2

### Patch Changes

- [#14](https://github.com/inflowpayai/inflow-node/pull/14)
  [`2569768`](https://github.com/inflowpayai/inflow-node/commit/2569768130ac35a2fa6dca2c34bf54d5210d7cc6) Thanks
  [@nkavian](https://github.com/nkavian)! - Add `@inflowpayai/x402-buyer/probe` subpath export.

  The subpath ships a small set of buyer-side helpers that pair with `createInflowClient` for callers that need to drive
  the 402 → sign → replay loop themselves:
  - `sellerProbe(url, options)` — a `fetch` wrapper that captures `{ status, headers, bytes, contentType }` without
    interpreting the body. Useful when the same response will be inspected for a PAYMENT-REQUIRED header or replayed
    with a signed payload.
  - `replayWithPayment(url, options)` — same as `sellerProbe` plus the `PAYMENT-SIGNATURE` header pre-attached.
  - `describeBody(bytes)` — best-effort UTF-8 decode + base64 mirror + byte count. Lets the caller decide between inline
    text, inline base64, or size-only display.
  - `parseHeaderFlag(input)` / `parseHeaderFlags(inputs)` — parse CLI-style `"Name: Value"` header flags into a
    `Record`. Throws `X402HeaderFlagFormatError` on bad input.
  - `X402HeaderFlagFormatError` — typed error class for header-flag parse failures. Follows the package's existing
    `X402<Thing><Reason>Error` naming convention.

  Strictly additive: no existing exports change. The new helpers are gated behind the `/probe` subpath so signing-only
  consumers don't pull this code.

## 0.6.1

### Patch Changes

- Updated dependencies
  [[`ef26298`](https://github.com/inflowpayai/inflow-node/commit/ef26298a969e19c018d6f1d8b106065f36dd2d3f)]:
  - @inflowpayai/x402@0.7.0

## 0.6.0

### Minor Changes

- [#7](https://github.com/inflowpayai/inflow-node/pull/7)
  [`20435e0`](https://github.com/inflowpayai/inflow-node/commit/20435e0375998df59f5021990081dc5c5ee85df7) Thanks
  [@nkavian](https://github.com/nkavian)! - `SignerOptions` now accepts `InflowAnonymousClientOptions` and
  `InflowBearerClientOptions` in addition to `InflowClientOptions`. The type changed from
  `interface extends InflowClientOptions` to a discriminated union; existing API-key callers see no behavior change.

- [#9](https://github.com/inflowpayai/inflow-node/pull/9)
  [`53b3b9f`](https://github.com/inflowpayai/inflow-node/commit/53b3b9f993bcb1a0a8e45900b5f5bff9c3eae24d) Thanks
  [@nkavian](https://github.com/nkavian)! - Add four public methods to `InflowClient` for callers without an in-process
  `PreparedPayment`: `getSupported`, `selectInflowRequirement`, `getX402Payload`, `cancelApproval`. Lets a separate
  process resume polling on an existing `transactionId` or cancel an existing `approvalId` without re-entering the
  `prepareInflowPayment` flow. Also re-exports `fromFoundationRequirements` from the barrel so callers that decode a
  `PaymentRequired` via `@x402/core/http` can convert the foundation `accepts[]` into the InFlow `PaymentRequirements[]`
  shape that the rest of the buyer surface speaks.

### Patch Changes

- [#10](https://github.com/inflowpayai/inflow-node/pull/10)
  [`da9ce53`](https://github.com/inflowpayai/inflow-node/commit/da9ce5373c736e7c745f547d5933a782b595307b) Thanks
  [@nkavian](https://github.com/nkavian)! - Loosen `engines.node` from `>=22.13.0` to `>=22.0.0`. Nothing in the
  published surface depends on a 22.13-specific API: `AbortSignal.any` is feature-detected (Node 20.3+) with a manual
  fan-in fallback, native `fetch` is stable since Node 18, and no `import.meta.dirname` / `import.meta.filename`
  references exist. Widens compatibility with Linux distributions that lag on minor releases without changing runtime
  requirements.

- Updated dependencies
  [[`20435e0`](https://github.com/inflowpayai/inflow-node/commit/20435e0375998df59f5021990081dc5c5ee85df7),
  [`da9ce53`](https://github.com/inflowpayai/inflow-node/commit/da9ce5373c736e7c745f547d5933a782b595307b)]:
  - @inflowpayai/x402@0.6.0

## 0.5.3

### Patch Changes

- [#5](https://github.com/inflowpayai/inflow-node/pull/5)
  [`a61cdf6`](https://github.com/inflowpayai/inflow-node/commit/a61cdf69e6f1d839729977860879e0ccfce12ffe) Thanks
  [@nkavian](https://github.com/nkavian)! - Internal: exercise the release workflow's CDN-propagation retry in the
  verify step. No functional changes to the published API or runtime behavior.

- Updated dependencies
  [[`a61cdf6`](https://github.com/inflowpayai/inflow-node/commit/a61cdf69e6f1d839729977860879e0ccfce12ffe)]:
  - @inflowpayai/x402@0.5.3

## 0.5.2

### Patch Changes

- [#3](https://github.com/inflowpayai/inflow-node/pull/3)
  [`2120084`](https://github.com/inflowpayai/inflow-node/commit/2120084f8723f40fd6f984915efa2d92fac4a94b) Thanks
  [@nkavian](https://github.com/nkavian)! - Internal: exercise the Trusted Publishing OIDC flow and the new
  provenance-attestation verify step end-to-end. No functional changes to the published API or runtime behavior.

- Updated dependencies
  [[`2120084`](https://github.com/inflowpayai/inflow-node/commit/2120084f8723f40fd6f984915efa2d92fac4a94b)]:
  - @inflowpayai/x402@0.5.2

## 0.5.1

### Patch Changes

- [#1](https://github.com/inflowpayai/inflow-node/pull/1)
  [`7e2e601`](https://github.com/inflowpayai/inflow-node/commit/7e2e60156da9539ccb389c14dac131cfc44f2c8e) Thanks
  [@nkavian](https://github.com/nkavian)! - Verify Trusted Publishing pipeline.

- Updated dependencies
  [[`7e2e601`](https://github.com/inflowpayai/inflow-node/commit/7e2e60156da9539ccb389c14dac131cfc44f2c8e)]:
  - @inflowpayai/x402@0.5.1
