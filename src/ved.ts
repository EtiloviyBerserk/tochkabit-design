export const VED_COUNTRIES = [
  ["CN", "Китай"], ["AE", "ОАЭ"], ["TR", "Турция"], ["HK", "Гонконг"],
  ["KZ", "Казахстан"], ["AM", "Армения"], ["UZ", "Узбекистан"], ["KG", "Кыргызстан"],
  ["IN", "Индия"], ["VN", "Вьетнам"], ["TH", "Таиланд"], ["SG", "Сингапур"],
  ["RS", "Сербия"], ["DE", "Германия"], ["IT", "Италия"], ["FR", "Франция"],
  ["ES", "Испания"], ["GB", "Великобритания"], ["US", "США"], ["OTHER", "Другая страна"],
] as const;
export const VED_CURRENCIES = [
  ["USD", "USD · Доллар США"], ["EUR", "EUR · Евро"],
  ["CNY", "CNY · Китайский юань"], ["AED", "AED · Дирхам ОАЭ"],
] as const;
export type VedCurrency = typeof VED_CURRENCIES[number][0];
export type VedRates = { date: string | null; minimums: Partial<Record<VedCurrency, string>> };
export const VED_BASE_RATES: VedRates = { date: null, minimums: { USD: "500000" } };
