# @inflowpayai/x402-seller

## 0.11.2

### Patch Changes

- [#136](https://github.com/inflowpayai/inflow-node/pull/136)
  [`3055c77`](https://github.com/inflowpayai/inflow-node/commit/3055c7765588e2406175d979d4b5eee08894c96c) Thanks
  [@nkavian](https://github.com/nkavian)! - Allow exact Solana splits within the platform's advertised recipient limit
  using existing token accounts. Preserve the gross amount and ordered distribution when requesting managed signatures
  and issuing seller offers.
- Updated dependencies
  [[`3055c77`](https://github.com/inflowpayai/inflow-node/commit/3055c7765588e2406175d979d4b5eee08894c96c)]:
  - @inflowpayai/x402@0.13.2

## 0.11.1

### Patch Changes

- [#130](https://github.com/inflowpayai/inflow-node/pull/130)
  [`2394351`](https://github.com/inflowpayai/inflow-node/commit/23943514bf58d4b496d86189c57c9e0c38deb663) Thanks
  [@nkavian](https://github.com/nkavian)! - Update the x402 foundation packages to 2.34.0. Keep Solana split and
  recipient token-account creation offers out of managed signing while allowing external wallets to handle them.
- Updated dependencies
  [[`2394351`](https://github.com/inflowpayai/inflow-node/commit/23943514bf58d4b496d86189c57c9e0c38deb663)]:
  - @inflowpayai/x402@0.13.1

## 0.11.0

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

- [#117](https://github.com/inflowpayai/inflow-node/pull/117)
  [`34c55fd`](https://github.com/inflowpayai/inflow-node/commit/34c55fd3d158dfcebc4cc7977868b20b2d5b34cb) Thanks
  [@nkavian](https://github.com/nkavian)! - Support request-time pricing in seller helpers, including configured
  currency selection and synchronous or asynchronous callbacks. Preserve fixed-price integrations and delegate payment
  processing to the existing upstream handlers.

- [#111](https://github.com/inflowpayai/inflow-node/pull/111)
  [`b085bb5`](https://github.com/inflowpayai/inflow-node/commit/b085bb594bee1e7e7d1e7b65da5dd341bbc1d31e) Thanks
  [@nkavian](https://github.com/nkavian)! - Add explicit upfront payment selection for fixed-price EVM exact, Solana
  exact, balance, and Instrument routes. Keep authorization as the default. Document settlement ordering, paid handler
  failures, and application idempotency requirements.

### Patch Changes

- Updated dependencies
  [[`fde5ecb`](https://github.com/inflowpayai/inflow-node/commit/fde5ecba327424a1aaef4dbfba5d41f1d6c69d94),
  [`393f50c`](https://github.com/inflowpayai/inflow-node/commit/393f50c8126e58a104731f447e4f04b6b410dad0)]:
  - @inflowpayai/x402@0.13.0

## 0.10.0

### Minor Changes

- [#102](https://github.com/inflowpayai/inflow-node/pull/102)
  [`8942a04`](https://github.com/inflowpayai/inflow-node/commit/8942a04bc2ed4ff08fef7e9e76187b8e57580f42) Thanks
  [@nkavian](https://github.com/nkavian)! - Allow asynchronous API-key providers to resolve a fresh key for each request
  attempt.

### Patch Changes

- Updated dependencies
  [[`8942a04`](https://github.com/inflowpayai/inflow-node/commit/8942a04bc2ed4ff08fef7e9e76187b8e57580f42)]:
  - @inflowpayai/x402@0.12.0

## 0.9.0

### Minor Changes

- [#96](https://github.com/inflowpayai/inflow-node/pull/96)
  [`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e) Thanks
  [@nkavian](https://github.com/nkavian)! - Support explicitly selected Instrument/USD seller offers without stablecoin
  expansion. Validate whole-cent card prices and the USD 0.50 minimum. Align Instrument payload types with the server's
  transaction-ID-only response.

### Patch Changes

- Updated dependencies
  [[`61338d1`](https://github.com/inflowpayai/inflow-node/commit/61338d1cd0a16c6d9bb820cfc2fb58732641194e)]:
  - @inflowpayai/x402@0.11.0

## 0.8.0

### Minor Changes

- [#62](https://github.com/inflowpayai/inflow-node/pull/62)
  [`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add opt-in external-wallet EIP-7702 sponsorship through the buyer's
  optional `eip7702` subpath and capability-gated seller route declarations. Validate hosted preparation against the
  exact approval and Permit2 payment before requesting delegation and operation signatures. Preserve standard EIP-2612
  and managed-buyer routing.

- [#61](https://github.com/inflowpayai/inflow-node/pull/61)
  [`dd0f98b`](https://github.com/inflowpayai/inflow-node/commit/dd0f98b4052db4fec03d819890f824c32dd49a5e) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add explicit seller-side `upto` selection using advertised Permit2
  capabilities and the foundation EVM scheme server. Keep exact and balance defaults, load the optional EVM peer only
  for metered registrations, and document measured settlement through the foundation adapter's `setSettlementOverrides`
  API.

- [#62](https://github.com/inflowpayai/inflow-node/pull/62)
  [`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Add token capability metadata and an `inflowRoute` companion helper
  for explicitly selected Permit2 offers and gated EIP-2612 sponsorship declarations. Keep Permit2 payments on
  external-wallet signing paths, excluding InFlow-managed treasury signing.

### Patch Changes

- [#81](https://github.com/inflowpayai/inflow-node/pull/81)
  [`001b1b7`](https://github.com/inflowpayai/inflow-node/commit/001b1b77b0184d9e046fc27a72099427a69dab2b) Thanks
  [@nkavian](https://github.com/nkavian)! - Only normalize HTTP 412 verification responses when they report a failed
  Permit2 allowance check. Preserve unrelated or malformed responses as HTTP errors.

- [#68](https://github.com/inflowpayai/inflow-node/pull/68)
  [`bfa2c3f`](https://github.com/inflowpayai/inflow-node/commit/bfa2c3f88b6f0c104f39887dce15779b88d42885) Thanks
  [@nkavian](https://github.com/nkavian)! - Require x402 foundation 2.27.0 for protected-route fixes and updated
  external-wallet spending controls. Update framework compatibility coverage and custom-mint example configuration.
  Fastify remains on its published 2.26.0 adapter and does not receive the 2.27.0 route fix.

  Apply registered policies and declared extension lifecycle hooks to managed payments. Run before and after hooks for
  two-phase payments while preserving their server payload, cancellation, and shared completion behavior.

- Updated dependencies
  [[`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0),
  [`cbf1707`](https://github.com/inflowpayai/inflow-node/commit/cbf17075a6a02ae4aa4d1b655c64bbd69e28eeca),
  [`dd0f98b`](https://github.com/inflowpayai/inflow-node/commit/dd0f98b4052db4fec03d819890f824c32dd49a5e),
  [`91961c5`](https://github.com/inflowpayai/inflow-node/commit/91961c5a3aa09dda15f7268e7e8f1c058111e8b0),
  [`bfa2c3f`](https://github.com/inflowpayai/inflow-node/commit/bfa2c3f88b6f0c104f39887dce15779b88d42885),
  [`f5d6c26`](https://github.com/inflowpayai/inflow-node/commit/f5d6c26de1156d4861c8f815d0cc085d8ef4683e)]:
  - @inflowpayai/x402@0.10.0

## 0.7.1

### Patch Changes

- [#56](https://github.com/inflowpayai/inflow-node/pull/56)
  [`8ca7290`](https://github.com/inflowpayai/inflow-node/commit/8ca729022e9c2520eb5b1848ded7378eac44d76e) Thanks
  [@nkavian](https://github.com/nkavian)! - Encode x402 payment identifiers using the standard extension envelope.

- [#58](https://github.com/inflowpayai/inflow-node/pull/58)
  [`5f180b7`](https://github.com/inflowpayai/inflow-node/commit/5f180b7cc2f1a7ae9c034f993b4d743c72b9b344) Thanks
  [@nkavian](https://github.com/nkavian)! - Retry identical settlement requests while the facilitator reports that the
  original request is still pending.

- [#55](https://github.com/inflowpayai/inflow-node/pull/55)
  [`8701978`](https://github.com/inflowpayai/inflow-node/commit/8701978aae71a5b81ea96e069a89daa973b9a1b1) Thanks
  [@mnebliienko](https://github.com/mnebliienko)! - Document and verify payment response cache controls across the
  supported foundation adapters.

- [#57](https://github.com/inflowpayai/inflow-node/pull/57)
  [`d1d2eb4`](https://github.com/inflowpayai/inflow-node/commit/d1d2eb4fa32fb2fca45ba37452cc60469ff7c32d) Thanks
  [@nkavian](https://github.com/nkavian)! - Reuse one derived payment identifier across x402 verification, settlement,
  and retries.

- Updated dependencies
  [[`8ca7290`](https://github.com/inflowpayai/inflow-node/commit/8ca729022e9c2520eb5b1848ded7378eac44d76e)]:
  - @inflowpayai/x402@0.9.1

## 0.7.0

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

## 0.6.2

### Patch Changes

- [#27](https://github.com/inflowpayai/inflow-node/pull/27)
  [`9b9ac40`](https://github.com/inflowpayai/inflow-node/commit/9b9ac40afb6ed778bf4d9bfc851312fb49d9812a) Thanks
  [@nkavian](https://github.com/nkavian)! - Tighten static analysis settings and clean up newly enforced TypeScript and
  ESLint diagnostics.

- Updated dependencies
  [[`22ea453`](https://github.com/inflowpayai/inflow-node/commit/22ea453c152757f1f1a8ec7aa73e44edfa3eacc8),
  [`9b9ac40`](https://github.com/inflowpayai/inflow-node/commit/9b9ac40afb6ed778bf4d9bfc851312fb49d9812a)]:
  - @inflowpayai/x402@0.8.1

## 0.6.1

### Patch Changes

- Updated dependencies
  [[`45540f2`](https://github.com/inflowpayai/inflow-node/commit/45540f2253b1c814ae6c41daa1f4375214c7fa41)]:
  - @inflowpayai/x402@0.8.0

## 0.6.0

### Minor Changes

- [#12](https://github.com/inflowpayai/inflow-node/pull/12)
  [`ef26298`](https://github.com/inflowpayai/inflow-node/commit/ef26298a969e19c018d6f1d8b106065f36dd2d3f) Thanks
  [@nkavian](https://github.com/nkavian)! - Add uniform `extra.assetName` on every `accepts[]` entry emitted by
  `inflowAccepts`. The seller publishes the row's currency under a single well-known key (`EXTRA_KEYS.ASSET_NAME`) on
  EVM, Solana, and balance entries alike, so callers can render the currency without parsing `assetId` or branching on
  scheme. `X402AssetInfo` gains a required `assetName` field mirroring the server's new response field;
  `EXTRA_KEYS.ASSET_NAME = 'assetName'` is exported for typed access.

### Patch Changes

- Updated dependencies
  [[`ef26298`](https://github.com/inflowpayai/inflow-node/commit/ef26298a969e19c018d6f1d8b106065f36dd2d3f)]:
  - @inflowpayai/x402@0.7.0

## 0.5.4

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
