import { marketRatio } from "./market-rates.ts";
import type { MarketSnapshot } from "./market-rates.ts";
import { formatUnits, parseAmount, SETTINGS } from "./exchange.ts";
export type Asset = "USDT" | "USDC" | "BTC" | "ETH" | "TON" | "RUB";
type AssetConfig = {
  name: string;
  symbol: string;
  decimals: number;
  price: bigint;
  networks: Record<string, bigint>;
  example: string;
};
// Fixed illustrative prices in kopecks, and output network fees in smallest asset units.
// These are demo parameters, never market quotes or payment instructions.
export const ASSETS: Record<Asset, AssetConfig> = {
  USDT: {
    name: "Tether",
    symbol: "₮",
    decimals: 6,
    price: 9000n,
    networks: { TRC20: 1000000n, ERC20: 3000000n },
    example: "1 000",
  },
  USDC: {
    name: "USD Coin",
    symbol: "$",
    decimals: 6,
    price: 9000n,
    networks: { ERC20: 3000000n },
    example: "1 000",
  },
  BTC: {
    name: "Bitcoin",
    symbol: "₿",
    decimals: 8,
    price: 600000000n,
    networks: { Bitcoin: 1000n },
    example: "0,01",
  },
  ETH: {
    name: "Ethereum",
    symbol: "Ξ",
    decimals: 8,
    price: 30000000n,
    networks: { Ethereum: 50000n },
    example: "0,2",
  },
  TON: {
    name: "Toncoin",
    symbol: "◇",
    decimals: 6,
    price: 30000n,
    networks: { TON: 20000n },
    example: "200",
  },
  RUB: {
    name: "Российский рубль",
    symbol: "₽",
    decimals: 2,
    price: 100n,
    networks: {},
    example: "50 000",
  },
};
export type CurrencyChoice = {
  asset: Asset;
  network: string | null;
  label: string;
  networkLabel: string;
};
export const CURRENCY_CHOICES: CurrencyChoice[] = [
  {
    asset: "USDT",
    network: "TRC20",
    label: "USDT TRC-20",
    networkLabel: "TRC-20",
  },
  {
    asset: "USDT",
    network: "ERC20",
    label: "USDT ERC-20",
    networkLabel: "ERC-20",
  },
  { asset: "BTC", network: "Bitcoin", label: "BTC", networkLabel: "Bitcoin" },
  { asset: "ETH", network: "Ethereum", label: "ETH", networkLabel: "Ethereum" },
  { asset: "TON", network: "TON", label: "TON", networkLabel: "TON" },
];

export const ALL_CURRENCY_CHOICES: CurrencyChoice[] = [
  ...CURRENCY_CHOICES,
  { asset: "RUB", network: null, label: "RUB СБП", networkLabel: "СБП" },
];

export const ASSET_CODES = Object.keys(ASSETS) as Asset[];
export const isAsset = (value: unknown): value is Asset =>
  typeof value === "string" && Object.hasOwn(ASSETS, value);
export const defaultNetwork = (asset: Asset) =>
  Object.keys(ASSETS[asset].networks)[0] || null;
export type PairInput = {
  inputAsset: Asset;
  outputAsset: Asset;
  inputNetwork: string | null;
  outputNetwork: string | null;
  method: string;
  amount: string;
};
export function limits(asset: Asset) {
  if (asset === "USDT") return { min: SETTINGS.sellMin, max: SETTINGS.sellMax };
  const a = ASSETS[asset];
  const scale = 10n ** BigInt(a.decimals);
  return asset === "RUB"
    ? { min: 50000n, max: 90000000n }
    : {
        min: (900000n * scale + a.price - 1n) / a.price,
        max: (90000000n * scale) / a.price,
      };
}
export function pairDirection(
  input: Asset,
  output: Asset,
): "buy" | "sell" | "swap" {
  return input === "RUB" ? "buy" : output === "RUB" ? "sell" : "swap";
}
export function validatePair(input: PairInput) {
  if (!isAsset(input.inputAsset) || !isAsset(input.outputAsset))
    throw new Error("Выберите валюты обмена.");
  if (
    input.inputAsset === input.outputAsset &&
    input.inputNetwork === input.outputNetwork
  )
    throw new Error("Выберите разные валюты или сети.");
  for (const [asset, network] of [
    [input.inputAsset, input.inputNetwork],
    [input.outputAsset, input.outputNetwork],
  ] as const) {
    if (asset === "RUB") {
      if (network !== null) throw new Error("Для рублей сеть не выбирается.");
    } else if (
      typeof network !== "string" ||
      !Object.hasOwn(ASSETS[asset].networks, network)
    )
      throw new Error(`Выберите доступную сеть ${asset}.`);
  }
  const fiat = input.inputAsset === "RUB" || input.outputAsset === "RUB";
  if (
    !(fiat ? ["СБП", "Банковский перевод"] : ["Криптоперевод"]).includes(
      input.method,
    )
  )
    throw new Error("Выберите доступный способ расчёта.");
}
function grossAmount(input: bigint, from: Asset, to: Asset, market?: MarketSnapshot) {
  if (market) { const ratio = marketRatio(from,to,market); return input * ratio.numerator * 10n ** BigInt(ASSETS[to].decimals) / (ratio.denominator * 10n ** BigInt(ASSETS[from].decimals)); }
  const a = ASSETS[from],
    b = ASSETS[to];
  return (
    (input *
      a.price *
      10n ** BigInt(b.decimals) *
      (from === "RUB" ? 90n : 1n)) /
    (10n ** BigInt(a.decimals) * b.price * (from === "RUB" ? 92n : 1n))
  );
}
export function pairRate(from: Asset, to: Asset, market?: MarketSnapshot) {
  if (market) {
    if (from === "RUB") { const ratio=marketRatio(from,to,market); const cost=(ratio.denominator*100n+ratio.numerator-1n)/ratio.numerator; return `1 ${to} ≈ ${formatUnits(cost,2)} RUB`; }
    return `1 ${from} ≈ ${formatUnits(grossAmount(10n ** BigInt(ASSETS[from].decimals),from,to,market),ASSETS[to].decimals)} ${to}`;
  }
  if (from === "RUB") {
    const cost = (ASSETS[to].price * 92n + 89n) / 90n;
    return `1 ${to} ≈ ${formatUnits(cost, 2)} RUB`;
  }
  return `1 ${from} ≈ ${formatUnits(grossAmount(10n ** BigInt(ASSETS[from].decimals), from, to), ASSETS[to].decimals)} ${to}`;
}
export function calculatePair(input: PairInput, market?: MarketSnapshot) {
  return quoteForAmount(input, true, market);
}
// Preview conversion for any positive amount; order creation still enforces limits.
export function previewPair(input: PairInput, market?: MarketSnapshot) {
  return quoteForAmount(input, false, market);
}
function quoteForAmount(input: PairInput, enforceLimits: boolean, market?: MarketSnapshot) {
  validatePair(input);
  const a = ASSETS[input.inputAsset],
    b = ASSETS[input.outputAsset];
  if (typeof input.amount !== "string" || input.amount.length > 24)
    throw new Error("Введите корректную сумму.");
  const amount = parseAmount(input.amount, a.decimals);
  if (amount === null)
    throw new Error(
      `Введите число, не более ${a.decimals} знаков после запятой.`,
    );
  const { min, max } = limits(input.inputAsset);
  if (enforceLimits && amount < min)
    throw new Error(
      `Минимальная сумма — ${formatUnits(min, a.decimals)} ${input.inputAsset}.`,
    );
  if (enforceLimits && amount > max)
    throw new Error(
      `Максимальная сумма — ${formatUnits(max, a.decimals)} ${input.inputAsset}.`,
    );
  const gross = grossAmount(amount, input.inputAsset, input.outputAsset, market);
  const serviceFee = (gross * SETTINGS.serviceFeeBasisPoints + 9999n) / 10000n;
  const networkFee =
    input.outputNetwork === null ? 0n : b.networks[input.outputNetwork];
  const output = gross - serviceFee - networkFee;
  if (output <= 0n)
    throw new Error("Сумма не покрывает комиссии. Увеличьте сумму обмена.");
  return {
    amount,
    output,
    serviceFee,
    networkFee,
    rate: pairRate(input.inputAsset, input.outputAsset, market),
    rateSource: market?.source,
    rateUpdatedAt: market?.updatedAt,
    direction: pairDirection(input.inputAsset, input.outputAsset),
    serviceFeeText: `${formatUnits(serviceFee, b.decimals)} ${input.outputAsset}`,
    networkFeeText:
      input.outputAsset === "RUB"
        ? "Зависит от токена и сети"
        : `${formatUnits(networkFee, b.decimals)} ${input.outputAsset} · ${market ? "оценка" : "демо"}`,
  };
}
// Accept old USDT/RUB clients while keeping existing database records readable.
export function pairFromRequest(data: Record<string, unknown>): PairInput {
  if (data.inputAsset === undefined && data.outputAsset === undefined) {
    if (
      !["sell", "buy"].includes(String(data.direction)) ||
      !["TRC20", "ERC20"].includes(String(data.network))
    )
      throw new Error("Выберите направление и сеть.");
    const sell = data.direction === "sell";
    return {
      inputAsset: sell ? "USDT" : "RUB",
      outputAsset: sell ? "RUB" : "USDT",
      inputNetwork: sell ? String(data.network) : null,
      outputNetwork: sell ? null : String(data.network),
      amount: data.amount as string,
      method: data.method as string,
    };
  }
  if (!isAsset(data.inputAsset) || !isAsset(data.outputAsset))
    throw new Error("Выберите доступные валюты.");
  if (
    (data.inputAsset === "RUB" || data.outputAsset === "RUB") &&
    data.method !== "СБП"
  )
    throw new Error("Для рублей выберите СБП.");
  for (const [asset, network] of [
    [data.inputAsset, data.inputNetwork],
    [data.outputAsset, data.outputNetwork],
  ]) {
    if (
      !ALL_CURRENCY_CHOICES.some(
        (choice) => choice.asset === asset && choice.network === network,
      )
    )
      throw new Error("Выберите доступные валюты и сети.");
  }
  return {
    inputAsset: data.inputAsset,
    outputAsset: data.outputAsset,
    inputNetwork: data.inputNetwork as string | null,
    outputNetwork: data.outputNetwork as string | null,
    method: data.method as string,
    amount: data.amount as string,
  };
}
