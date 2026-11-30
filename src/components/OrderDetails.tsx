import { useState } from "react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import type { ExchangeOrder } from "../exchange-flow";
import { exchangeStatus } from "../exchange-flow";
import { SUPPORT, supportForOrder } from "../support";
import "./OrderDetails.css";
const stamp = (value: string) => new Date(value).toLocaleString("ru-RU", { timeZone: "Europe/Moscow", dateStyle: "medium", timeStyle: "short" });
export function OrderDetails({ order }: { order: ExchangeOrder }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const q = order.quote;
  return <section className="order-details" aria-labelledby="order-details-title">
    <div className="order-details-heading"><h2 id="order-details-title">Детали обмена</h2><span>Подтверждён {stamp(order.createdAt)} МСК</span></div>
    <div className="order-reference"><span>{order.id}</span><button type="button" aria-label="Скопировать номер обмена" onClick={async () => { try { await navigator.clipboard.writeText(order.id); setCopied(true); } catch { setError("Выделите номер обмена и скопируйте вручную."); } }}>{copied ? <Check size={17} /> : <Copy size={17} />}</button></div>
    {copied && <p className="order-copy-status" role="status">Номер скопирован</p>}{error && <p className="form-error" role="alert">{error}</p>}
    <div className="order-details-columns">
      <div><h3>Условия обмена</h3><dl>{[
        ["Отправляете", `${q.sent} ${q.inputAsset}`], ["Сеть отправления", q.inputNetwork || q.method],
        ["Получаете", `${q.received} ${q.outputAsset}`], ["Сеть получения", q.outputNetwork || q.method],
        ...(order.sbp ? [["Телефон СБП", order.sbp.phone], ["Банк СБП", order.sbp.bankName]] : []),
        ["Курс при подтверждении", q.rate], ["Комиссия сервиса", q.serviceFee], ["Комиссия сети", q.networkFee.replace(" · демо", "")],
      ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p>Условия зафиксированы при подтверждении обмена. Выполнение перевода отражается в его статусе.</p></div>
      <div><h3>История обмена</h3><ol className="order-timeline">{(order.events || [{ id: "created", createdAt: order.createdAt, status: "created" }]).map(event => <li key={event.id}><strong>{event.status === "created" ? "Обмен подтверждён" : exchangeStatus[event.status as keyof typeof exchangeStatus] || "Статус обновлён"}</strong><time dateTime={event.createdAt}>{stamp(event.createdAt)} МСК</time></li>)}</ol><p>Отображаются зарегистрированные события. Для старых обменов промежуточные этапы могут отсутствовать.</p>
        <a className="button button-secondary" href={supportForOrder(order.id)} target="_blank" rel="noreferrer">Поддержка по обмену <ArrowUpRight size={16} /></a><small>{SUPPORT.username} · номер обмена подставлен в черновик сообщения</small>
      </div>
    </div>
  </section>;
}
