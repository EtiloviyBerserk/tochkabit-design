import { metrikaGoal, completeExchangeAnalytics } from "../metrika";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { ArrowLeft, ArrowRight, Camera, Check, Clock3, FileImage, ShieldCheck, BadgeCheck } from "lucide-react";
import { OrderDetails } from "../components/OrderDetails";
import { api, errorMessage } from "../api";
import type { ExchangeOrder } from "../exchange-flow";
import { exchangeStatus } from "../exchange-flow";
import "./ExchangePage.css";
const SumsubWebSdk = lazy(() => import("@sumsub/websdk-react"));
const config = { lang: "ru", theme: "light" as const };
const nationalPhone = (value: string) => {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 10 && /^[78]/.test(digits)) digits = digits.slice(1);
  return digits.slice(0, 10);
};
const sdkOptions = { addViewportTag: false, adaptIframeHeight: true };
export function ExchangePage({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<ExchangeOrder | null>(null);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("+7");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [sdkStep, setSdkStep] = useState(1);
  const generation = useRef(0);
  const previousVerification = useRef<string | null>(null);
  const load = useCallback(async (run: number) => {
    try { const result = await api<{ order: ExchangeOrder }>(`/exchanges/${orderId}`); if (run === generation.current) { setOrder(result.order); if (!result.order.verification && result.order.sbp) setPhone(result.order.sbp.phone); setError(""); } }
    catch (failure) { if (run === generation.current) setError(errorMessage(failure)); }
  }, [orderId]);
  useEffect(() => {
    void load(++generation.current);
    return () => {
      // This ref tracks response generations, not a DOM node.
      // oxlint-disable-next-line react-hooks/exhaustive-deps
      generation.current++;
    };
  }, [load]);
  useEffect(() => {
    if (!["verification_in_progress", "under_review", "verification_rejected", "awaiting_payment", "processing"].includes(order?.status || "")) return;
    const refresh = () => { if (!document.hidden) void load(++generation.current); };
    const timer = window.setInterval(refresh, 10000);
    window.addEventListener("focus", refresh);
    return () => { clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [order?.status, load]);
  useEffect(() => {
    if (order?.testAccountVerified && order.testPreviewAvailable && order.status === "verification_required") window.location.replace(`#/exchange/test-verified/${order.id}`);
  }, [order]);
  useEffect(() => {
    if (!order) return;
    completeExchangeAnalytics(order.id, order.status === "completed", Boolean(order.testResult));
    const status = order.verification?.status;
    if (status && previousVerification.current && previousVerification.current !== "approved" && status === "approved" && !order.testResult) metrikaGoal("verification_complete", "account");
    if (status) previousVerification.current = status;
  }, [order]);
  const restoreTestVerification = async () => {
    if (busy) return;
    setBusy(true); setError("");
    try { await api("/account/verification/test", "POST", { completed: true }); window.location.replace(`#/exchange/test-verified/${orderId}`); }
    catch (failure) { setError(errorMessage(failure)); }
    finally { setBusy(false); }
  };
  const session = async (initial = false) => {
    const result = await api<{ token: string; order: ExchangeOrder }>(`/exchanges/${orderId}/verification/session`, "POST", initial ? { phone, consent } : {});
    if (initial) metrikaGoal("verification_start");
    setOrder(result.order); setPhone("+7"); return result.token;
  };
  const open = async (event?: SubmitEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (busy) return;
    setError("");
    if (!order?.verificationAvailable) { setError("Sumsub пока не настроен. Отправка документов недоступна."); return; }
    const initial = !order.verification;
    if (initial && (!/^\+7\d{10}$/.test(phone.replace(/[\s()-]/g, "")) || !consent)) { setError("Укажите телефон в формате +7XXXXXXXXXX и подтвердите передачу данных в Sumsub."); return; }
    setBusy(true);
    try { setToken(await session(initial)); }
    catch (failure) { setError(errorMessage(failure)); }
    finally { setBusy(false); }
  };
  if (!order) return <main className="container exchange-page"><h1>{error ? "Не удалось открыть обмен" : "Открываем обмен…"}</h1>{error && <><p className="form-error" role="alert">{error}</p><button className="button button-secondary" onClick={() => void load(++generation.current)}>Повторить</button></>}</main>;
  const quote = order.quote;
  const editable = ["verification_required", "verification_in_progress", "verification_rejected"].includes(order.status);
  const verified = ["awaiting_payment", "processing", "completed"].includes(order.status);
  const activeStage = order.status === "completed" ? 4 : order.status === "processing" ? 3 : verified ? 2 : 1;
  const phoneTitle = quote.inputAsset === "RUB" ? "Телефон отправителя" : quote.outputAsset === "RUB" ? "Телефон получателя" : "Ваш номер телефона";
  return <main className="container exchange-page">
    <a className="exchange-back" href="#/account/exchanges"><ArrowLeft size={16} />Мои обмены</a>
    <div className="exchange-page-heading"><div><h1>Статус обмена</h1><p>Обмен № {order.id.slice(0,8).toUpperCase()}</p></div><span className="exchange-status">{exchangeStatus[order.status]}</span></div>
    {order.sbp && <section className="exchange-sbp-details" aria-label="Реквизиты СБП"><h2>{quote.inputAsset === "RUB" ? "Отправление рублей через СБП" : "Получение рублей через СБП"}</h2><dl><div><dt>Телефон</dt><dd>{order.sbp.phone}</dd></div><div><dt>Банк</dt><dd>{order.sbp.bankName}</dd></div></dl></section>}
    <ol className="exchange-progress" aria-label="Этапы обмена">{["Условия", "Верификация", "Обмен", "Результат"].map((label, index) => <li key={label} className={index < activeStage ? "done" : index === activeStage ? "active" : ""} aria-current={index === activeStage ? "step" : undefined}><span>{index < activeStage ? <Check size={15} /> : index + 1}</span>{label}</li>)}</ol>
    <div className="exchange-layout"><section className="verification-card">
      {editable ? <>
        <div className="verification-title"><ShieldCheck size={24} /><h2>Перед обменом — верификация</h2></div>
        <p className="verification-intro">Телефон для обмена, фото паспорта и селфи. Проверку выполняет Sumsub — прямо на этой странице.</p>
        <div className="verification-steps" aria-label="Данные для проверки">{["Телефон", "Паспорт", "Селфи"].map((label, index) => { const current = order.verification ? sdkStep : 0; return <span key={label} className={index < current ? "done" : index === current ? "active" : ""}>{index < current ? <Check size={14} /> : index + 1}<b>{label}</b></span>; })}</div>
        {order.status === "verification_rejected" && <div className="verification-rejection" role="status"><strong>Нужна повторная проверка</strong><p>{order.verification?.reason}</p></div>}
        {!order.verificationAvailable && <div className="verification-configuration"><strong>Подключение Sumsub готовится</strong><p>Отправка документов станет доступна после настройки сервиса. Сейчас паспорт и селфи не загружаются.</p></div>}
        {token ? <Suspense fallback={<p role="status">Открываем защищённую форму Sumsub…</p>}><SumsubWebSdk accessToken={token} expirationHandler={() => session()} config={config} options={sdkOptions} onMessage={(type, payload) => {
          if (type === "idCheck.onStepInitiated" && payload && typeof payload === "object" && "idDocSetType" in payload) {
            if (payload.idDocSetType === "SELFIE") setSdkStep(2);
            else if (payload.idDocSetType === "IDENTITY") setSdkStep(1);
          }
          if (["idCheck.onApplicantSubmitted", "idCheck.onApplicantStatusChanged", "idCheck.applicantStatus", "idCheck.onApplicantVerificationCompleted"].includes(type)) void load(++generation.current); }} onError={() => setError("Не удалось открыть форму Sumsub. Проверьте доступ к камере или откройте проверку заново.")} /></Suspense> : order.verification ? <div className="verification-resume"><p>Продолжите проверку с того места, где остановились. Повторно вводить телефон не нужно.</p><button className="button button-primary" disabled={busy || !order.verificationAvailable} onClick={() => void open()}>{busy ? "Открываем…" : "Продолжить проверку"}<ArrowRight size={16} /></button></div> : <form onSubmit={(event) => void open(event)}>
          <div className="verification-fields"><label htmlFor="verification-phone">{phoneTitle}</label><div className="verification-phone-input"><label className="verification-phone-prefix" htmlFor="verification-phone" aria-hidden="true">+7</label><input id="verification-phone" name="phone" type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={10} minLength={10} pattern="[0-9]{10}" value={phone.slice(2)} placeholder="9991234567" disabled={busy} readOnly={Boolean(order.sbp)} onChange={(event) => setPhone(`+7${nationalPhone(event.target.value)}`)} onPaste={(event) => { event.preventDefault(); setPhone(`+7${nationalPhone(event.clipboardData.getData("text"))}`); }} required /></div><p>{quote.inputAsset === "RUB" ? "Номер, с которого вы будете отправлять рубли через СБП." : quote.outputAsset === "RUB" ? "Номер, на который нужно зачислить рубли через СБП." : "Номер для связи по вашей обмену."} Он должен принадлежать вам.</p></div>
          <div className="verification-document-guide"><div><FileImage size={21} /><span><strong>Паспорт</strong><small>Разворот с фото, без бликов и обрезанных краёв.</small></span></div><div><Camera size={21} /><span><strong>Селфи</strong><small>При хорошем освещении. Следуйте подсказкам Sumsub.</small></span></div></div>
          <label className="verification-consent"><input type="checkbox" checked={consent} required onChange={(event) => setConsent(event.target.checked)} /><span>Разрешаю передать мой телефон в Sumsub для проверки личности. Фото паспорта и селфи будут загружены напрямую в Sumsub. <a href="#/documents/privacy" target="_blank" rel="noopener noreferrer">Политика конфиденциальности</a></span></label>
          {!order.verificationAvailable && order.testPreviewAvailable && <p><button className="button button-secondary" type="button" disabled={busy} onClick={() => void restoreTestVerification()}>Я уже прошёл тестовую верификацию <ArrowRight size={16} /></button></p>}
          <div className="verification-actions">{!order.verificationAvailable && order.testPreviewAvailable ? <a className="button button-primary" href={`#/exchange/test/${order.id}`}>Пройти тестовый обмен<ArrowRight size={16} /></a> : <button className="button button-primary" type="submit" disabled={busy || !order.verificationAvailable}>{busy ? "Открываем проверку…" : "Продолжить к документам"}<ArrowRight size={16} /></button>}</div>
        </form>}
      </> : order.status === "under_review" ? <div className="verification-result"><div className="verification-result-icon"><Clock3 size={32} /></div><h2>Документы на проверке</h2><p>Sumsub проверяет ваши данные. Дождитесь решения — статус обновится автоматически.</p><p>Можно закрыть страницу и вернуться через «Мои обмены». Пока проверка не завершена, обмен недоступен.</p><button className="button button-secondary" onClick={() => void load(++generation.current)}>Проверить статус</button></div> : order.status === "verification_declined" ? <div className="verification-result"><h2>Верификация не пройдена</h2><p>{order.verification?.reason}</p><p>Продолжить обмен нельзя. Если нужна помощь, обратитесь в поддержку.</p><a className="button button-secondary" href="#/contacts">Связаться с поддержкой</a></div> : order.status === "processing" || order.status === "completed" ? <div className="verification-result"><div className="verification-result-icon"><Check size={32} /></div><h2>{order.status === "completed" ? "Обмен завершён" : "Обмен выполняется"}</h2><p>{order.status === "completed" ? "Перевод выполнен сервисом. Обмен сохранён в разделе «Мои обмены»." : "Обмен обрабатывается. Ожидайте выполнения перевода — статус обновится после подтверждения сервисом."}</p><a className="button button-secondary" href="#/account/exchanges">Мои обмены</a></div> : <div className="verification-result"><div className="verification-result-icon is-verified"><BadgeCheck size={32} /></div><h2>Обмен подтверждён</h2><p>Следующий этап — обмен. Приём переводов и исполнение обменов пока не подключены.</p>{order.testPreviewAvailable ? <a className="button button-primary" href={`#/exchange/test-verified/${order.id}`}>Пройти тестовый обмен<ArrowRight size={16} /></a> : <button className="button button-primary" disabled>Перейти к обмену</button>}<p>Обмен завершится после подтверждения поступления средств и выполнения перевода сервисом.</p></div>}
      {error && <div><p className="form-error" role="alert">{error}</p>{token && editable && <button className="button button-secondary" onClick={() => { setToken(""); setError(""); }}>Открыть проверку заново</button>}</div>}
    </section><aside className="exchange-summary"><h2>Ваш обмен</h2><span>Отправляете</span><strong>{quote.sent} {quote.inputAsset}</strong><small>{quote.inputNetwork || "СБП"}</small><div className="exchange-summary-line" /><span>Получаете</span><strong>{quote.received} {quote.outputAsset}</strong><small>{quote.outputNetwork || "СБП"}</small><dl><div><dt>Комиссия сервиса</dt><dd>{quote.serviceFee}</dd></div><div><dt>Комиссия сети</dt><dd>{quote.networkFee.replace(" · демо", "")}</dd></div></dl><p>Суммы рассчитаны по условиям калькулятора. Проверка личности не фиксирует курс и не означает проведение обмена.</p></aside></div>
  <OrderDetails order={order} /></main>;
}
