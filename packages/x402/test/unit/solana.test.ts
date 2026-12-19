import { describe, expect, it } from 'vitest';

import { unsupportedSolanaTransfers } from '../../src/extras/index.js';

const network = 'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1';
const kind = { scheme: 'exact', network, x402Version: 2, extra: { maxSplits: 8 } };
const offer = { scheme: 'exact', network, amount: '100', payTo: 'EdmxWPmx2WH6WgFfTdu9xfkYf3k1g5wD1zccTVySEEh1' };
const split = { payTo: '9hSR6S7WPtxmTojgo6GG3k4yDPecgJY292j7xrsUGWBu', amount: '1' };
const distribution = { ...offer, extra: { splits: [split], maxSplits: 8 } };

describe('managed exact Solana distributions', () => {
  it('requires an explicit matching platform limit independent of offer metadata', () => {
    for (const capability of [
      { ...kind, scheme: 'upto' },
      { ...kind, x402Version: 1 },
      { ...kind, network: 'solana:other' },
      ...['8', 0, 1.5].map((maxSplits) => ({ ...kind, extra: { maxSplits } })),
    ]) {
      expect(unsupportedSolanaTransfers(distribution, [capability])).toBe(true);
    }
    expect(unsupportedSolanaTransfers(distribution, [])).toBe(true);
    expect(unsupportedSolanaTransfers(distribution, undefined)).toBe(true);
    expect(unsupportedSolanaTransfers(offer, [kind])).toBe(false);
    expect(unsupportedSolanaTransfers({ ...distribution, network: 'eip155:1' }, [])).toBe(false);
    expect(unsupportedSolanaTransfers({ ...distribution, scheme: 'balance' }, [])).toBe(false);
    for (const extra of [{}, { splits: [], ataCreationRequired: false }]) {
      expect(unsupportedSolanaTransfers({ ...offer, extra }, [])).toBe(false);
    }
  });
  it('honors lower platform limits and the eight-recipient ceiling', () => {
    const splits = Array.from('123456789', (digit) => ({ ...split, payTo: '1'.repeat(31) + digit }));
    for (const [count, limit, blocked] of [
      [1, 1, false],
      [2, 1, true],
      [8, 8, false],
      [9, 10, true],
    ] as const) {
      expect(
        unsupportedSolanaTransfers({ ...offer, extra: { splits: splits.slice(0, count) } }, [
          { ...kind, extra: { maxSplits: limit } },
        ]),
      ).toBe(blocked);
    }
  });
  it('requires both owners to decode to exactly 32 bytes', () => {
    for (const payTo of ['1'.repeat(31), '2'.repeat(32), '1'.repeat(33), 'z'.repeat(44), '1'.repeat(45)]) {
      expect(unsupportedSolanaTransfers({ ...distribution, payTo }, [kind])).toBe(true);
      expect(unsupportedSolanaTransfers({ ...offer, extra: { splits: [{ ...split, payTo }] } }, [kind])).toBe(true);
    }
  });
  it.each([
    { ataCreationRequired: true },
    { splits: [split], ataCreationRequired: 'false' },
    { splits: [{ ...split, ataCreationRequired: true }] },
    { splits: 'invalid' },
    { splits: null },
    { splits: [{ ...split, memo: null }] },
    { splits: [{ ...split, memo: 'é'.repeat(283) + 'a' }] },
    { splits: [{ ...split, payTo: split.payTo.slice(0, -1) + '0' }] },
    { splits: [null] },
    { splits: [1] },
    { splits: [{}] },
    { splits: [{ payTo: 1 }] },
    { splits: [{ payTo: ' ' }] },
    { splits: [{ payTo: split.payTo }] },
    { splits: [split, split] },
    { splits: [{ ...split, payTo: offer.payTo }] },
    ...[1, '0', '-1', '01', '100', '101', '18446744073709551616'].map((amount) => ({ splits: [{ ...split, amount }] })),
  ])('blocks %j before signing', (extra) => {
    expect(unsupportedSolanaTransfers({ ...offer, extra }, [kind])).toBe(true);
  });
  it('requires a positive gross and leaves a positive primary remainder', () => {
    expect(unsupportedSolanaTransfers({ ...distribution, amount: '0' }, [kind])).toBe(true);
    expect(
      unsupportedSolanaTransfers(
        {
          ...offer,
          extra: { ataCreationRequired: false, splits: [{ ...split, amount: '99', ataCreationRequired: false }] },
        },
        [kind],
      ),
    ).toBe(false);
  });
});
