import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { api, errorMessage } from "../api";
import type { ExchangeOrder } from "../exchange-flow";
import { exchangeDate, exchangeStatus, exchangeCompleted, exchangeLink } from "../exchange-flow";
import "../pages/ExchangePage.css";
export function ExchangeOrders({ recent = false, onCount }: { recent?: boolean; onCount?: (count: number) => void }) {
  const [orders, setOrders] = useState<ExchangeOrder[] | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  useEffect(() => {
    let active = true;
    void api<{ orders: ExchangeOrder[] }>("/exchanges").then((result) => { if (active) { setOrders(result.orders); onCount?.(result.orders.length); setError(""); } }).catch((failure) => { if (active) setError(errorMessage(failure)); });
    return () => { active = false; };
  }, [retry, onCount]);
  if (error) return <><p className="form-error" role="alert">{error}</p><button className="button button-secondary" onClick={() => setRetry(retry + 1)}>Повторить</button></>;
  if (!orders) return <p role="status">Загружаем обмены…</p>;
  if (!orders.length) return <div className="referral-history-empty"><strong>У вас пока нет обменов</strong><span>Выберите направление и сумму в калькуляторе, чтобы начать обмен.</span><a className="button button-primary" href="#exchange">К обмену</a></div>;
  const filtered = orders.filter(order => (filter === "all" || (filter === "completed" ? exchangeCompleted(order) : filter === "declined" ? order.status === "verification_declined" : !exchangeCompleted(order) && order.status !== "verification_declined")) && `${order.id} ${order.quote.inputAsset} ${order.quote.outputAsset}`.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    {!recent && <div className="order-list-toolbar"><div role="group" aria-label="Фильтр обменов">{[["all", "Все"], ["active", "В работе"], ["completed", "Завершённые"], ["declined", "Не прошли проверку"]].map(([value, label]) => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div><input aria-label="Поиск обмена" placeholder="Номер обмена или валюта" value={search} onChange={event => setSearch(event.target.value)} /></div>}
    {!recent && <p className="order-list-count" role="status">Найдено: {filtered.length} · Показаны последние {orders.length} обменов</p>}
    <div className="exchange-order-list">{(recent ? filtered.slice(0, 3) : filtered).map((order) => <a className="exchange-order-link" key={order.id} href={exchangeLink(order)}><div><strong>{order.quote.sent} {order.quote.inputAsset} → {order.quote.received} {order.quote.outputAsset}</strong><small>{order.quote.inputNetwork || order.quote.method} → {order.quote.outputNetwork || order.quote.method}</small><small>№ {order.id.slice(0,8).toUpperCase()} · {exchangeDate(order.createdAt)}</small></div><span className={`exchange-status status-${order.status}`}>{order.testResult ? "Завершён · тестовый" : exchangeStatus[order.status]} <ArrowUpRight size={13} /></span></a>)}</div>
    {!filtered.length && <p className="order-list-count">По вашему запросу обменов нет. Измените фильтр или номер.</p>}
  </>;
}
