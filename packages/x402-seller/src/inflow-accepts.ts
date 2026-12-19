import { ASSET_TRANSFER_METHODS, CONTRACTS, EXTRA_KEYS, SCHEMES } from '@inflowpayai/x402';
import type {
  PaymentMethodInfo,
  PaymentScheme,
  X402AssetInfo,
  X402ConfigResponse,
  X402WalletInfo,
} from '@inflowpayai/x402';
import type { PaymentOption } from '@x402/core/http';
import type { AssetAmount, Price } from '@x402/core/types';
import { parseMoney } from '@x402/core/utils';
import { getExtra, unsupportedSolanaTransfers } from '@inflowpayai/x402/extras';

import { X402PriceParseError } from './errors.js';
import type { InflowSellerClient } from './seller-client.js';
import { uptoSupportedKind } from './upto.js';
import { supportsUpfront } from './payment-flow.js';

const DEFAULT_MAX_TIMEOUT_SECONDS = 300;

/** `'$X(.Y)?'` form — implies USD. Up to 8 decimal places. */
const PRICE_USD_REGEX = /^\$(\d+)(?:\.(\d{1,8}))?$/u;

/** `'X(.Y)? CURRENCY'` form — currency from suffix. */
const PRICE_WITH_CURRENCY_REGEX = /^(\d+)(?:\.(\d{1,8}))?\s+([A-Z][A-Z0-9_]*)$/u;

/** `'X(.Y)?'` bare form — currency must come from `PriceSpec.currency`. */
const PRICE_BARE_REGEX = /^(\d+)(?:\.(\d{1,8}))?$/u;

/** Price spec accepted by {@link inflowAccepts}. */
export interface PriceSpec {
  /**
   * Amount string. Three accepted forms (all supporting up to 8 decimal places):
   *
   * - `'$<integer>(.<decimals>)?'` — implies USD (e.g. `'$0.01'`, `'$10.00000001'`).
   * - `'<integer>(.<decimals>)? <CURRENCY>'` — currency from suffix (e.g. `'0.01 USDC'`, `'0.5 USDT'`, `'1 USD'`).
   * - `'<integer>(.<decimals>)?'` — bare numeric; the {@link PriceSpec.currency} field is required in this case.
   */
  amount: string;
  /**
   * Currency override. When set, takes precedence over any currency embedded in {@link PriceSpec.amount}. Required when
   * `amount` is in bare numeric form. `'USD'` matches configured stablecoins for balance/blockchain payments and fiat
   * USD for explicitly selected Instrument payments.
   */
  currency?: 'USD' | 'USDC' | 'USDT' | 'PYUSD' | (string & {});
}

type ResolvedPaymentOption = Omit<PaymentOption, 'price' | 'payTo'> & { price: AssetAmount; payTo: string };

/** Options accepted by {@link inflowAccepts}. */
export interface InflowAcceptsOptions {
  /** Upfront settles before the handler; authorization settles after successful execution. Defaults to authorization. */
  paymentFlow?: 'authorization' | 'upfront';
  price: PriceSpec | Price;
  /**
   * Maximum lifetime (seconds) attached to each emitted entry. Defaults to `300` — matches the server-side
   * `X402Constants.INFLOW_MAX_TIMEOUT_SECONDS` constant.
   */
  maxTimeoutSeconds?: number;
  /**
   * Optional filter: emit only entries whose `scheme` is in this list. Combined with
   * {@link InflowAcceptsOptions.networks} as logical AND. Metered `upto` entries require explicit inclusion; omitting
   * this filter emits fixed-price balance/blockchain entries only. Instrument payments also require explicit inclusion
   * and a USD price of at least $0.50 in whole cents. For `upto`, `price` is the maximum authorized charge.
   */
  schemes?: PaymentScheme[];
  /**
   * Optional filter: emit only entries whose `network` is in this list. Combined with
   * {@link InflowAcceptsOptions.schemes} as logical AND. Omit (or pass `undefined`) for "any network."
   */
  networks?: string[];
}

/**
 * Build the `RouteConfig.accepts` array from the seller's cached `/v1/x402/config`. Each entry's `price` is resolved to
 * `AssetAmount` form (asset contract address + atomic-unit amount). See
 * {@link https://github.com/inflowpayai/inflow-node/blob/main/docs/x402/architecture.md#inflowaccepts-algorithm | the architecture doc}
 * for the full emission and ordering rules.
 *
 * @throws {@link X402PriceParseError} When `price` matches none of the accepted forms.
 */
export async function inflowAccepts(
  client: InflowSellerClient,
  options: InflowAcceptsOptions,
): Promise<PaymentOption[]> {
  return buildInflowAccepts(await client.config(), options);
}

/** @internal */
export function buildInflowAccepts(
  config: X402ConfigResponse,
  options: InflowAcceptsOptions,
  assetTransferMethod?: 'permit2',
): PaymentOption[] {
  if (typeof options.price === 'object' && 'asset' in options.price) {
    return buildAtomicAccepts(config, options.price, options, assetTransferMethod);
  }
  const price =
    typeof options.price === 'number' ? { amount: parseMoney(options.price).amount, currency: 'USD' } : options.price;
  return structuredClone(buildStaticAccepts(config, { ...options, price }, assetTransferMethod));
}

function buildStaticAccepts(
  config: X402ConfigResponse,
  options: Omit<InflowAcceptsOptions, 'price'> & { price: PriceSpec | string },
  assetTransferMethod?: 'permit2',
): ResolvedPaymentOption[] {
  const paymentFlow: unknown = options.paymentFlow;
  if (paymentFlow !== undefined && paymentFlow !== 'authorization' && paymentFlow !== 'upfront') {
    throw new Error('paymentFlow must be authorization or upfront');
  }
  const maxTimeoutSeconds = options.maxTimeoutSeconds ?? DEFAULT_MAX_TIMEOUT_SECONDS;
  const priceSpec = normalizePrice(options.price);
  const { amount: parsedAmount, currency: targetCurrency } = parsePriceSpec(priceSpec);
  const entries: ResolvedPaymentOption[] = [];

  // On-chain entries: one per (wallet, matching-asset, transfer-method).
  for (const wallet of config.wallets) {
    const assets = config.assets.filter(
      (a) => a.blockchain === wallet.blockchain && currencyMatches(a.currency, targetCurrency),
    );
    for (const asset of assets) {
      const methods =
        assetTransferMethod === undefined
          ? resolveTransferMethods(asset)
          : supportsPermit2(asset)
            ? [assetTransferMethod]
            : [];
      for (const method of methods) {
        if (!includeEntry(options, SCHEMES.EXACT, asset.network)) continue;
        const transactionVersions = asset.network.startsWith('solana:')
          ? config.supported.find((kind) => kind.scheme === SCHEMES.EXACT && kind.network === asset.network)?.extra?.[
              'transactionVersions'
            ]
          : undefined;
        entries.push(
          buildOnChainOption({
            wallet,
            asset,
            method,
            amount: factorParsed(parsedAmount, asset.decimals, priceSpec.amount),
            maxTimeoutSeconds,
            ...(transactionVersions === undefined ? {} : { schemeExtra: { transactionVersions } }),
          }),
        );
      }
      if (options.schemes?.includes(SCHEMES.UPTO) && includeEntry(options, SCHEMES.UPTO, asset.network)) {
        const kind = uptoSupportedKind(config, asset);
        if (kind !== undefined) {
          entries.push(
            buildOnChainOption({
              wallet,
              asset,
              method: ASSET_TRANSFER_METHODS.PERMIT2,
              amount: factorParsed(parsedAmount, asset.decimals, priceSpec.amount),
              maxTimeoutSeconds,
              scheme: SCHEMES.UPTO,
              schemeExtra: kind.extra,
            }),
          );
        }
      }
    }
  }

  for (const method of config.paymentMethods) {
    if (!includeEntry(options, method.scheme, method.network)) continue;
    const instrument = method.scheme === SCHEMES.INSTRUMENT;
    if (instrument) {
      if (!options.schemes?.includes(SCHEMES.INSTRUMENT) || targetCurrency !== 'USD') continue;
      const cents = BigInt(factorParsed(parsedAmount, 2, priceSpec.amount));
      if (cents < 50n || cents > 9223372036854775807n) {
        throw new X402PriceParseError(`${priceSpec.amount} (card payments require USD 0.50–92233720368547758.07)`);
      }
    }
    for (const currency of instrument ? ['USD'] : resolveCurrencies(config, targetCurrency)) {
      entries.push(
        buildPaymentMethodOption({
          method,
          currency,
          amount: factorParsed(parsedAmount, method.decimals, priceSpec.amount),
          maxTimeoutSeconds,
        }),
      );
    }
  }

  if (options.paymentFlow === 'upfront') {
    for (const entry of entries) {
      if (
        !supportsUpfront(entry.scheme, entry.network, getExtra<unknown>(entry.extra, EXTRA_KEYS.ASSET_TRANSFER_METHOD))
      ) {
        throw new Error(`Upfront payment is unsupported for ${entry.scheme} on ${entry.network}`);
      }
      entry.extra = { ...entry.extra, paymentFlow: 'upfront' };
    }
  }
  return entries;
}

function buildAtomicAccepts(
  config: X402ConfigResponse,
  resolved: AssetAmount,
  options: InflowAcceptsOptions,
  assetTransferMethod?: 'permit2',
): PaymentOption[] {
  const candidates = buildStaticAccepts(config, { ...options, price: '$1' }, assetTransferMethod);
  const matches = candidates.filter((candidate) => sameAsset(candidate.network, candidate.price.asset, resolved.asset));
  requireOffers(matches);
  return matches.map((selected) => {
    if (selected.scheme === SCHEMES.INSTRUMENT) {
      // Candidates were built with $1, so this amount is exactly one dollar in atomic units.
      const scale = BigInt(selected.price.amount);
      const minimum = 50n * scale;
      if (!/^\d+$/u.test(resolved.amount)) throw new X402PriceParseError(resolved.amount);
      const cents = BigInt(resolved.amount) * 100n;
      if (cents < minimum || cents % scale !== 0n || cents / scale > 9223372036854775807n) {
        throw new X402PriceParseError(
          `${resolved.amount} (card payments require USD 0.50–92233720368547758.07 in whole cents)`,
        );
      }
    }
    const extra = structuredClone({ ...selected.extra, ...resolved.extra });
    if (unsupportedSolanaTransfers({ ...selected, amount: resolved.amount, extra }, config.supported)) {
      throw new Error('Unsupported Solana split or recipient token-account creation');
    }
    return {
      ...selected,
      price: { asset: resolved.asset, amount: resolved.amount },
      extra,
    };
  });
}

function sameAsset(network: string, left: string, right: string): boolean {
  return network.startsWith('eip155:') ? left.toLowerCase() === right.toLowerCase() : left === right;
}

function requireOffers(offers: ResolvedPaymentOption[]): void {
  if (offers.length === 0) throw new X402PriceParseError('No payment options match the requested price and filters');
}

/**
 * Stablecoins the seller's config advertises for non-blockchain methods. 'USD' expands to every distinct currency
 * present in `config.assets`; any other target returns just that currency.
 */
function resolveCurrencies(config: { assets: { currency: string }[] }, target: string): readonly string[] {
  if (target !== 'USD') return [target];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const a of config.assets) {
    if (!seen.has(a.currency)) {
      seen.add(a.currency);
      out.push(a.currency);
    }
  }
  return out;
}

interface OnChainOptionArgs {
  wallet: X402WalletInfo;
  asset: X402AssetInfo;
  method: string | undefined;
  amount: string;
  maxTimeoutSeconds: number;
  scheme?: PaymentScheme;
  schemeExtra?: Record<string, unknown> | undefined;
}

function buildOnChainOption(args: OnChainOptionArgs): ResolvedPaymentOption {
  const { wallet, asset, method, amount, maxTimeoutSeconds } = args;
  const extra: Record<string, unknown> = {};
  // Human-readable currency name. Emitted on every entry regardless of network so callers can render the currency without parsing `assetId`.
  extra[EXTRA_KEYS.ASSET_NAME] = asset.assetName;
  // EIP-712 domain fields are only published by the server for EVM assets.
  if (asset.tokenName !== undefined) extra[EXTRA_KEYS.NAME] = asset.tokenName;
  if (asset.tokenVersion !== undefined) extra[EXTRA_KEYS.VERSION] = asset.tokenVersion;
  if (method !== undefined) extra[EXTRA_KEYS.ASSET_TRANSFER_METHOD] = method;
  // For Permit2 entries we advertise the proxy address the facilitator expects as the EIP-712 `spender`. The address is canonical
  // (`CONTRACTS.PERMIT2_PROXY`) on every supported EVM chain, but publishing it explicitly lets third-party buyers verify it without
  // hardcoding our SDK constant — and the value is part of the signed typed-data, so the buyer needs it before signing either way.
  if (method === ASSET_TRANSFER_METHODS.PERMIT2 && asset.permit2Proxy !== undefined) {
    extra[EXTRA_KEYS.PERMIT2_PROXY] = asset.permit2Proxy;
  }
  if (method === ASSET_TRANSFER_METHODS.PERMIT2 && asset.supportsEip2612 === true) {
    extra[EXTRA_KEYS.SUPPORTS_EIP2612] = true;
  }
  if (method === ASSET_TRANSFER_METHODS.PERMIT2 && asset.supportsEip7702 === true) {
    extra[EXTRA_KEYS.SUPPORTS_EIP7702] = true;
  }
  if (wallet.feePayer !== undefined) {
    extra[EXTRA_KEYS.FEE_PAYER] = wallet.feePayer;
  }
  return {
    scheme: args.scheme ?? SCHEMES.EXACT,
    // CAIP-2 string — narrower than the foundation `Network` template
    // literal type would assume from the assignment site, so cast at the
    // construction boundary.
    network: asset.network as PaymentOption['network'],
    payTo: wallet.address,
    price: { asset: asset.assetId, amount },
    maxTimeoutSeconds,
    extra: { ...extra, ...args.schemeExtra },
  };
}

interface PaymentMethodOptionArgs {
  method: PaymentMethodInfo;
  currency: string;
  amount: string;
  maxTimeoutSeconds: number;
}

function buildPaymentMethodOption(args: PaymentMethodOptionArgs): ResolvedPaymentOption {
  const { method, currency, amount, maxTimeoutSeconds } = args;
  const base: ResolvedPaymentOption = {
    scheme: method.scheme,
    // CAIP-2 string (`'inflow:1'` for InFlow balance and Instrument payments).
    network: method.network as PaymentOption['network'],
    payTo: method.payTo,
    price: { asset: currency, amount },
    maxTimeoutSeconds,
  };
  // Carry the row's currency as `extra.assetName` uniformly. Any server-published method.extra is merged in first; `assetName`
  // is set last so the row's resolved currency wins on conflict.
  base.extra = {
    ...(method.extra ?? {}),
    [EXTRA_KEYS.ASSET_NAME]: currency,
  };
  return base;
}

/**
 * Transfer methods to emit for an asset. The server-published `assetTransferMethod` is taken verbatim; no client-side
 * defaulting. The Permit2 proxy address is canonical and identical on every EVM chain, so the server signals Permit2
 * availability through `assetTransferMethod` alone — there is no per-asset proxy override.
 */
function resolveTransferMethods(asset: X402AssetInfo): readonly (string | undefined)[] {
  return [asset.assetTransferMethod];
}

/** @internal */
export function supportsPermit2(asset: X402AssetInfo): boolean {
  return (
    asset.network.startsWith('eip155:') && asset.permit2Proxy?.toLowerCase() === CONTRACTS.PERMIT2_PROXY.toLowerCase()
  );
}

function includeEntry(options: InflowAcceptsOptions, scheme: PaymentScheme, network: string): boolean {
  if (options.schemes !== undefined && !options.schemes.includes(scheme)) return false;
  if (options.networks !== undefined && !options.networks.includes(network)) return false;
  return true;
}

/**
 * `'USD'` is a wildcard that matches any stablecoin asset configured for the seller (USDC, USDT, PYUSD, …); any other
 * value is matched verbatim against `X402AssetInfo.currency`.
 */
function currencyMatches(assetCurrency: string, target: string): boolean {
  if (target === 'USD') return true;
  return assetCurrency === target;
}

interface ParsedAmount {
  /** Integer part with no leading zeros (`'0'` for empty). */
  integer: string;
  /** Decimal-point digits as typed, unpadded. Empty string when no decimal part. */
  fraction: string;
  /** Currency embedded in the input, or `undefined` for the bare form. */
  embeddedCurrency: string | undefined;
}

function normalizePrice(input: PriceSpec | string): PriceSpec {
  return typeof input === 'string' ? { amount: input } : input;
}

/**
 * Parse one of the three accepted price-amount string forms. Does not resolve the final currency — that's
 * `parsePriceSpec`'s job once it's reconciled the embedded currency (if any) against `PriceSpec.currency`.
 */
function parsePriceAmount(input: string): ParsedAmount {
  let match = PRICE_USD_REGEX.exec(input);
  if (match !== null) {
    return {
      integer: stripLeadingZeros(match[1] ?? '0'),
      fraction: match[2] ?? '',
      embeddedCurrency: 'USD',
    };
  }
  match = PRICE_WITH_CURRENCY_REGEX.exec(input);
  if (match !== null) {
    return {
      integer: stripLeadingZeros(match[1] ?? '0'),
      fraction: match[2] ?? '',
      embeddedCurrency: match[3],
    };
  }
  match = PRICE_BARE_REGEX.exec(input);
  if (match !== null) {
    return {
      integer: stripLeadingZeros(match[1] ?? '0'),
      fraction: match[2] ?? '',
      embeddedCurrency: undefined,
    };
  }
  throw new X402PriceParseError(input);
}

/**
 * Resolve a {@link PriceSpec} into a fully-parsed amount plus a final currency. The `currency` field wins on
 * disagreement with any currency embedded in `amount`. Not re-exported from the package barrel; the public surface is
 * {@link inflowAccepts}.
 *
 * @throws {@link X402PriceParseError} When neither side provides a currency or the input is unparseable.
 * @internal
 */
export function parsePriceSpec(price: PriceSpec): {
  amount: ParsedAmount;
  currency: string;
} {
  const amount = parsePriceAmount(price.amount);
  const resolvedCurrency = price.currency ?? amount.embeddedCurrency;
  if (resolvedCurrency === undefined) {
    throw new X402PriceParseError(`${price.amount} (no currency in amount and no currency field supplied)`);
  }
  return { amount, currency: resolvedCurrency };
}

/**
 * Convert a price-amount string into an atomic-unit string for an asset with `decimals` decimal places (multiply by `10
 * ** decimals`). Pure string math — no `Number` or `BigInt` precision loss. Not re-exported from the package barrel;
 * the public surface is {@link inflowAccepts}, which calls this under the hood.
 *
 * @throws {@link X402PriceParseError} On unparseable input or when converting to `decimals` would truncate a non-zero
 *   digit.
 * @internal
 */
export function toAtomicAmount(amount: string, decimals: number): string {
  const parsed = parsePriceAmount(amount);
  return factorParsed(parsed, decimals, amount);
}

function factorParsed(parsed: ParsedAmount, decimals: number, rawForErrorMessage: string): string {
  const fractionPlaces = parsed.fraction.length;
  // Combined string: integer * 10**fractionPlaces + fraction.
  const combined = stripLeadingZeros(`${parsed.integer}${parsed.fraction}`);
  if (decimals === fractionPlaces) return combined;
  if (decimals > fractionPlaces) {
    return `${combined}${'0'.repeat(decimals - fractionPlaces)}`;
  }
  // decimals < fractionPlaces: drop trailing digits (must be zero).
  const drop = fractionPlaces - decimals;
  const trimmed = combined.slice(0, -drop);
  const dropped = combined.slice(-drop);
  if (!/^0*$/u.test(dropped)) {
    throw new X402PriceParseError(
      `${rawForErrorMessage} (cannot be expressed in ${decimals.toString()} decimals without truncation)`,
    );
  }
  return trimmed.length === 0 ? '0' : trimmed;
}

function stripLeadingZeros(s: string): string {
  const stripped = s.replace(/^0+/u, '');
  return stripped.length === 0 ? '0' : stripped;
}
