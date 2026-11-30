export type Direction = "sell" | "buy";
export type Network = "TRC20" | "ERC20";

// Illustrative fixed values. Production quotes must come from the backend.
export const SETTINGS = {
  sellRateKopecks: 9000n,
  buyRateKopecks: 9200n,
  serviceFeeBasisPoints: 0n,
  sellMin: 10_000000n,
  sellMax: 10_000_000000n,
  buyMin: 500_00n,
  buyMax: 900_000_00n,
} as const;
export const SERVICE_FEE_PERCENT = Number(SETTINGS.serviceFeeBasisPoints) / 100;

export const isAmountInput = (value: string): boolean => /^\d*(?:[.,]\d*)?$/.test(value);

export function parseAmount(value: string, decimals: number): bigint | null {
  const clean = value.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  if (!new RegExp(`^\\d+(?:\\.\\d{0,${decimals}})?$`).test(clean)) return null;
  const [whole, fractional = ""] = clean.split(".");
  return (
    BigInt(whole) * 10n ** BigInt(decimals) +
    BigInt(fractional.padEnd(decimals, "0"))
  );
}

export function calculateQuote(
  direction: Direction,
  input: bigint,
  network: Network,
) {
  const sell = direction === "sell";
  const min = sell ? SETTINGS.sellMin : SETTINGS.buyMin;
  const max = sell ? SETTINGS.sellMax : SETTINGS.buyMax;
  const decimals = sell ? 6 : 2;
  const unit = sell ? "USDT" : "₽";
  const error =
    input < min
      ? `Минимальная сумма — ${formatUnits(min, decimals, 0)} ${unit}.`
      : input > max
        ? `Максимальная сумма — ${formatUnits(max, decimals, 0)} ${unit}.`
        : null;
  const gross = sell
    ? (input * SETTINGS.sellRateKopecks) / 1_000000n
    : (input * 1_000000n) / SETTINGS.buyRateKopecks;
  // Round fees upward to avoid understating the fee at the smallest output unit.
  const serviceFee = (gross * SETTINGS.serviceFeeBasisPoints + 9999n) / 10000n;
  const networkFee = sell ? 0n : network === "TRC20" ? 1_000000n : 3_000000n;
  const net = gross - serviceFee - networkFee;
  return { output: net > 0n ? net : 0n, serviceFee, networkFee, error };
}

export function formatUnits(
  value: bigint,
  decimals: number,
  maxFraction = decimals,
): string {
  const scale = 10n ** BigInt(decimals);
  const whole = (value / scale).toLocaleString("ru-RU");
  const fraction = (value % scale)
    .toString()
    .padStart(decimals, "0")
    .slice(0, maxFraction)
    .replace(/0+$/, "");
  return fraction ? `${whole},${fraction}` : whole;
}
