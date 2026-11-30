import { useEffect, useState } from "react";
import { api, errorMessage } from "../api";
import { SUPPORT } from "../support";
import "./SecuritySessions.css";
type SecurityData = { sessions: { id: string; current: boolean; device: string; createdAt: string | null; lastSeen: string | null; expiresAt: string }[]; events: { id: string; type: string; createdAt: string; device: string }[] };
const labels: Record<string, string> = { signed_in: "Вход в аккаунт", mfa_enabled:"Двухфакторная защита включена", mfa_disabled:"Двухфакторная защита отключена", password_changed: "Пароль изменён", session_revoked: "Сеанс устройства завершён", other_sessions_revoked: "Другие сеансы завершены" };
const stamp = (value: string) => new Date(value).toLocaleString("ru-RU", { timeZone: "Europe/Moscow", dateStyle: "medium", timeStyle: "short" });
export function SecuritySessions() {
  const [data, setData] = useState<SecurityData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    void api<SecurityData>("/account/security").then(result => { if (active) { setData(result); setError(""); } }).catch(failure => { if (active) setError(errorMessage(failure)); });
    return () => { active = false; };
  }, [revision]);
  const revoke = async (id: string) => {
    if (busy) return;
    setBusy(id); setError("");
    try { setData(await api<SecurityData>("/account/sessions/revoke", "POST", { id })); }
    catch (failure) { setError(errorMessage(failure)); }
    finally { setBusy(""); }
  };
  return <section className="security-sessions account-panel">
    <div className="security-sessions-heading"><h2>Устройства и входы</h2><button className="text-link" onClick={() => setRevision(revision + 1)}>Обновить</button></div>
    <p>Список активных сеансов. Название устройства определяется по браузеру; время указано по Москве.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {!data ? <p role="status">Загружаем устройства…</p> : <>
      <ul className="session-list">{data.sessions.map(session => <li key={session.id}><div><strong>{session.device}</strong><span>{session.lastSeen ? `Последняя активность: ${stamp(session.lastSeen)}` : "Время последней активности неизвестно"}</span><small>Действует до {stamp(session.expiresAt)}</small></div>{session.current ? <span className="tag">Это устройство</span> : <button className="button button-secondary" disabled={Boolean(busy)} onClick={() => void revoke(session.id)}>{busy === session.id ? "Завершаем…" : "Завершить сеанс"}</button>}</li>)}</ul>
      <h3>Последние события</h3>
      {data.events.length ? <ol className="security-event-list">{data.events.map(event => <li key={event.id}><div><strong>{labels[event.type] || "Событие безопасности"}</strong><span>{event.device}</span></div><time dateTime={event.createdAt}>{stamp(event.createdAt)}</time></li>)}</ol> : <p>Новых событий пока нет. Журнал ведётся с момента подключения этой функции.</p>}
    </>}
    <div className="security-help"><strong>Не узнаёте устройство?</strong><p>Завершите его сеанс, смените пароль и напишите <a href={SUPPORT.url} target="_blank" rel="noreferrer">{SUPPORT.username}</a>. Не сообщайте пароль и коды подтверждения.</p></div>
  </section>;
}
