import type { Asset } from './market.ts';
export type MarketPair = { symbol: string; bid: string; ask: string };
export type MarketSnapshot = { source: 'Demo'; updatedAt: string; expiresAt: string; pairs: MarketPair[] };
const SCALE = 10n ** 18n;
export function rateUnits(value: string): bigint {
  if (!/^\d{1,18}(?:\.\d{1,18})?$/.test(value)) throw Error('Некорректный курс Rapira.');
  const [whole, fraction = ''] = value.split('.');
  const result = BigInt(whole) * SCALE + BigInt(fraction.padEnd(18, '0'));
  if (result <= 0n) throw Error('Некорректный курс Rapira.');
  return result;
}
// Sell the input asset at bid; buying the base asset uses the inverse ask.
// Cross rates go through USDT, preserving both sides of the spread.
export function marketRatio(from: Asset, to: Asset, snapshot: MarketSnapshot): { numerator: bigint; denominator: bigint } {
  if (!Number.isFinite(Date.parse(snapshot.expiresAt)) || Date.parse(snapshot.expiresAt) <= Date.now()) throw Error('Курс устарел. Обновите расчёт.');
  if (from === to) return { numerator: 1n, denominator: 1n };
  const edge = (a: string, b: string) => {
    const direct = snapshot.pairs.find(pair => pair.symbol === `${a}/${b}`);
    if (direct) return { numerator: rateUnits(direct.bid), denominator: SCALE };
    const inverse = snapshot.pairs.find(pair => pair.symbol === `${b}/${a}`);
    if (inverse) return { numerator: SCALE, denominator: rateUnits(inverse.ask) };
    return null;
  };
  const direct = edge(from, to);
  if (direct) return direct;
  const first = edge(from, 'USDT'), second = edge('USDT', to);
  if (!first || !second) throw Error('Для этой пары пока нет курса Rapira. Выберите другое направление.');
  return { numerator: first.numerator * second.numerator, denominator: first.denominator * second.denominator };
}
