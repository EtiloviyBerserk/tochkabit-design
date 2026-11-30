export const SBP_BANKS = [
  ["sber", "Сбербанк"],
  ["tbank", "Т-Банк"],
  ["alfa", "Альфа-Банк"],
  ["vtb", "ВТБ"],
] as const;
export type SbpDetails = { phone: string; bankId: string };
export const sbpBankName = (id: string) => SBP_BANKS.find(([key]) => key === id)?.[1] || id;
export function validateSbp(value: unknown): SbpDetails {
  if (!value || typeof value !== "object") throw new Error("Укажите телефон и банк для СБП.");
  const fields = value as Record<string, unknown>;
  const phone = typeof fields.phone === "string" ? fields.phone.replace(/[\s()-]/g, "") : "";
  if (!/^\+7\d{10}$/.test(phone)) throw new Error("Введите телефон СБП: +7 и 10 цифр.");
  if (!SBP_BANKS.some(([id]) => id === fields.bankId)) throw new Error("Выберите банк для СБП.");
  return { phone, bankId: String(fields.bankId) };
}
