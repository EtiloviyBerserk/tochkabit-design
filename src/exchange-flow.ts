export type ExchangeOrder = {
  testAccountVerified?: boolean;
  testResult?: { completedAt: string; alreadyVerified: number } | null;
  id: string; createdAt: string;
  sbp?: { phone: string; bankId: string; bankName: string } | null;
  events?: { id: string; createdAt: string; status: string }[];
  status: "verification_required" | "verification_in_progress" | "verification_declined" | "under_review" | "verification_rejected" | "awaiting_payment" | "processing" | "completed";
  quote: { sent: string; received: string; inputAsset: string; outputAsset: string; inputNetwork: string | null; outputNetwork: string | null; method: string; serviceFee: string; networkFee: string; rate: string };
  verificationAvailable: boolean;
  testPreviewAvailable: boolean;
  verification: { status: string; reason: string; createdAt: string } | null;
};
export const exchangeStatus = {
  verification_required: "Нужна верификация", verification_in_progress: "Загрузите документы", verification_declined: "Проверка не пройдена", under_review: "На проверке", verification_rejected: "Нужны новые фото",
  awaiting_payment: "Ожидает перевода", processing: "Обмен выполняется", completed: "Обмен завершён",
};
export const exchangeCompleted = (order: ExchangeOrder) => order.status === "completed" || Boolean(order.testResult);
export const exchangeLink = (order: ExchangeOrder) => order.id.startsWith("FLOW-") ? `#/exchange/flow/${order.id}` : `#/exchange/${order.testResult ? order.testResult.alreadyVerified ? "test-verified/" : "test/" : ""}${order.id}`;
export const exchangeDate = (value: string) => new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "short", year: "numeric", timeZone: "Europe/Moscow" }).format(new Date(value));
