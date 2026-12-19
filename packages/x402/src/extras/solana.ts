import { SCHEMES, X402_VERSION } from '../constants.js';
import type { PaymentRequirements, X402SupportedKind } from '../types.js';

function positiveAmount(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9][0-9]{0,19}$/u.test(value) && BigInt(value) <= 0xffff_ffff_ffff_ffffn;
}

function validOwner(value: unknown): value is string {
  if (typeof value !== 'string' || value.length < 32 || value.length > 44) return false;
  // Each leading Base58 '1' encodes a zero byte that the numeric value discards.
  let bytes = 0;
  while (value[bytes] === '1') bytes++;
  let number = 0n;
  for (const character of value.slice(bytes)) {
    const digit = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.indexOf(character);
    if (digit < 0) return false;
    number = number * 58n + BigInt(digit);
  }
  for (; number > 0n; number >>= 8n) bytes++;
  return bytes === 32;
}

/** @internal */
export function unsupportedSolanaTransfers(
  requirement: Pick<PaymentRequirements, 'scheme' | 'network' | 'extra' | 'amount' | 'payTo'>,
  kinds: readonly X402SupportedKind[] = [],
): boolean {
  if (requirement.scheme !== SCHEMES.EXACT || !requirement.network.startsWith('solana:')) return false;
  const { splits, ataCreationRequired } = requirement.extra ?? {};
  if (ataCreationRequired === true) return true;
  if (splits === undefined || (Array.isArray(splits) && splits.length === 0)) return false;
  if (!Array.isArray(splits) || (ataCreationRequired !== undefined && ataCreationRequired !== false)) return true;

  const kind = kinds.find(
    (entry) =>
      entry.x402Version === X402_VERSION &&
      entry.scheme === requirement.scheme &&
      entry.network === requirement.network,
  );
  const limit = kind?.extra?.['maxSplits'];
  if (typeof limit !== 'number' || !Number.isInteger(limit) || splits.length > Math.min(8, limit)) return true;

  if (!positiveAmount(requirement.amount) || !validOwner(requirement.payTo)) return true;
  let remainder = BigInt(requirement.amount);
  const recipients = new Set([requirement.payTo]);
  for (const split of splits as unknown[]) {
    if (
      typeof split !== 'object' ||
      split === null ||
      !('payTo' in split) ||
      !validOwner(split.payTo) ||
      recipients.has(split.payTo) ||
      !('amount' in split) ||
      !positiveAmount(split.amount) ||
      ('memo' in split && (typeof split.memo !== 'string' || new TextEncoder().encode(split.memo).byteLength > 566)) ||
      ('ataCreationRequired' in split && split.ataCreationRequired !== false)
    )
      return true;
    recipients.add(split.payTo);
    remainder -= BigInt(split.amount);
  }
  return remainder <= 0n;
}
