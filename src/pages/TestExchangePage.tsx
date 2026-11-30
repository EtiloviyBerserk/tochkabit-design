import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { ArrowLeft, ArrowRight, Camera, Check, Clock3, FileImage, RotateCcw, Copy, ShieldCheck, UserRound } from "lucide-react";
import { api, errorMessage } from "../api";
import type { ExchangeOrder } from "../exchange-flow";
import "./ExchangePage.css";
import "./TestExchangePage.css";

type Stage = "phone" | "passport" | "selfie" | "reviewing" | "verified" | "payment" | "processing" | "done";
const stages: Stage[] = ["phone", "passport", "selfie", "reviewing", "verified", "payment", "processing", "done"];
function TestExchangeReceipt({ order }: { order: ExchangeOrder }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const q = order.quote;
  const rubles = q.inputAsset === "RUB" || q.outputAsset === "RUB";
  const sender = q.inputAsset === "RUB";
  return <section className="test-exchange-receipt" aria-label="Подробности тестового обмена">
    <div className="test-receipt-amounts">
      <div><span>Отправление по условиям</span><strong>{q.sent} {q.inputAsset}</strong><small>{q.inputNetwork || q.method}</small></div>
      <ArrowRight size={22} aria-hidden="true" />
      <div><span>Получение по условиям</span><strong>{q.received} {q.outputAsset}</strong><small>{q.outputNetwork || q.method}</small></div>
    </div>
    <dl className="test-receipt-details">
      <div><dt>Статус</dt><dd className="test-receipt-status"><Check size={16} />Тест завершён</dd></div>
      <div><dt>Номер обмена</dt><dd className="test-receipt-reference"><span>{order.id}</span><button type="button" aria-label="Скопировать номер обмена" onClick={async () => { try { await navigator.clipboard.writeText(order.id); setCopied(true); setCopyError(""); } catch { setCopyError("Не удалось скопировать. Выделите номер вручную."); } }}>{copied ? <Check size={16} /> : <Copy size={16} />}</button></dd></div>
      <div><dt>Дата подтверждения условий</dt><dd><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString("ru-RU", { timeZone: "Europe/Moscow", dateStyle: "medium", timeStyle: "short" })} МСК</time></dd></div>
      {order.testResult && <div><dt>Тест завершён</dt><dd>{new Date(order.testResult.completedAt).toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })} МСК</dd></div>}
      <div><dt>Курс при подтверждении</dt><dd>{q.rate}</dd></div>
      <div><dt>Комиссия сервиса</dt><dd>{q.serviceFee}</dd></div>
      <div><dt>Комиссия сети</dt><dd>{q.networkFee.replace(" · демо", "")}</dd></div>
      <div><dt>Способ обмена</dt><dd>{q.method}</dd></div>
      {rubles && <><div><dt>{sender ? "Телефон отправителя СБП" : "Телефон получателя СБП"}</dt><dd>{order.sbp?.phone || "Не указан в этом обмене"}</dd></div><div><dt>{sender ? "Банк отправителя" : "Банк получателя"}</dt><dd>{order.sbp?.bankName || "Не указан в этом обмене"}</dd></div></>}
    </dl>
    {copied && <p className="test-receipt-feedback" role="status">Номер обмена скопирован</p>}
    {copyError && <p className="form-error" role="alert">{copyError}</p>}
    <p className="test-receipt-note">Суммы и реквизиты взяты из условий обмена. Деньги не отправлялись и не зачислялись; транзакция в сети не создавалась.</p>
  </section>;
}
export function TestExchangePage({ orderId, alreadyVerified = false }: { orderId: string; alreadyVerified?: boolean }) {
  const storageKey = `tochkabit:test-flow:${orderId}:${alreadyVerified ? "verified" : "new"}`;
  const initialStage: Stage = alreadyVerified ? "payment" : "phone";
  const [stage, setStage] = useState<Stage>(() => {
    try { const value = sessionStorage.getItem(storageKey) as Stage; return stages.includes(value) && (!alreadyVerified || ["payment", "processing", "done"].includes(value)) ? value : initialStage; } catch { return initialStage; }
  });
  const [order, setOrder] = useState<ExchangeOrder | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [phone, setPhone] = useState("");
  const [passport, setPassport] = useState(false);
  const [selfie, setSelfie] = useState(false);
  const focusTarget = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let active = true;
    void api<{ order: ExchangeOrder }>(`/exchanges/${orderId}`).then((result) => { if (active) { setOrder(result.order); if (result.order.testResult) setStage("done"); setError(""); } }).catch((failure) => { if (active) setError(errorMessage(failure)); });
    return () => { active = false; };
  }, [orderId, retry]);
  useEffect(() => {
    try { sessionStorage.setItem(storageKey, stage); } catch { /* The walkthrough also works without storage. */ }
    focusTarget.current?.focus({ preventScroll: true });
    if (stage !== "reviewing" && stage !== "processing") return;
    const timer = setTimeout(() => {
      if (stage === "reviewing") { setStage("verified"); return; }
      void api<{ order: ExchangeOrder }>(`/exchanges/${orderId}/test/complete`, "POST", { alreadyVerified }).then(result => { setOrder(result.order); setStage("done"); }).catch(failure => { setError(errorMessage(failure)); setStage("payment"); });
    }, 1800);
    return () => clearTimeout(timer);
  }, [stage, storageKey, orderId, alreadyVerified]);
  useEffect(() => {
    if (stage !== "done" || !order || order.testResult || !order.testPreviewAvailable) return;
    let active = true;
    void api<{ order: ExchangeOrder }>(`/exchanges/${orderId}/test/complete`, "POST", { alreadyVerified }).then(result => { if (active) { setOrder(result.order); setError(""); } }).catch(failure => { if (active) setError(errorMessage(failure)); });
    return () => { active = false; };
  }, [stage, order, orderId, alreadyVerified]);
  const advance = (next: Stage) => { setError(""); setStage(next); };
  const submitPhone = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^\d{10}$/.test(phone)) { setError("Введите 10 цифр после +7."); return; }
    setPhone(""); advance("passport");
  };
  if (!order) return <main className="container exchange-page"><h1>{error ? "Не удалось открыть тестовый обмен" : "Открываем тестовый обмен…"}</h1>{error && <><p role="alert" className="form-error">{error}</p><button className="button button-secondary" onClick={() => setRetry(retry + 1)}>Повторить</button></>}</main>;
  if (!order.testPreviewAvailable) return <main className="container exchange-page"><h1>Тестовый режим недоступен</h1><p className="verification-intro">Этот сценарий включается только в локальной разработке.</p><a className="button button-primary" href={`#/exchange/${order.id}`}>Открыть обмен</a></main>;
  const quote = order.quote;
  const verificationStep = stage === "phone" ? 0 : stage === "passport" ? 1 : 2;
  const activeStage = stage === "done" ? 4 : stage === "processing" ? 3 : stage === "payment" || stage === "verified" ? 2 : 1;
  const restart = () => { setPassport(false); setSelfie(false); setPhone(""); advance(initialStage); };
  return <main className="container exchange-page test-exchange-page">
    <a className="exchange-back" href={`#/exchange/${order.id}`}><ArrowLeft size={16} />Открыть обмен</a>
    <div className="exchange-page-heading"><div><h1>Тестовый обмен</h1><p>{alreadyVerified ? "Клиент с подтверждённой личностью" : "Пройдите весь путь нового клиента"}</p></div><button className="button button-secondary test-restart" onClick={restart}><RotateCcw size={15} />Начать заново</button></div>
    <div className="test-flow-banner"><strong>Тестовый режим</strong><span>Используются готовые образцы. Документы и телефон не отправляются в Sumsub, деньги не переводятся.</span></div>
    <nav className="test-flow-scenarios" aria-label="Тестовый сценарий"><a href={`#/exchange/test/${order.id}`} aria-current={!alreadyVerified ? "page" : undefined}>Новый клиент</a><a href={`#/exchange/test-verified/${order.id}`} aria-current={alreadyVerified ? "page" : undefined}>Уже верифицирован</a></nav>
    <ol className="exchange-progress" aria-label="Этапы тестового обмена">{["Условия", "Верификация", "Обмен", "Результат"].map((label, index) => <li key={label} className={index < activeStage ? "done" : index === activeStage ? "active" : ""} aria-current={index === activeStage ? "step" : undefined}><span>{index < activeStage ? <Check size={15} /> : index + 1}</span>{label}</li>)}</ol>
    <div className={`exchange-layout${stage === "done" ? " test-result-layout" : ""}`}><section className="verification-card test-flow-card" aria-live="polite">
      {["phone", "passport", "selfie"].includes(stage) && <div className="verification-steps" aria-label="Этапы тестовой верификации">{["Телефон", "Паспорт", "Селфи"].map((label,index) => <span key={label} className={index < verificationStep ? "done" : index === verificationStep ? "active" : ""}>{index < verificationStep ? <Check size={14} /> : index + 1}<b>{label}</b></span>)}</div>}
      {stage === "phone" && <><h2 ref={focusTarget} tabIndex={-1}>{quote.inputAsset === "RUB" ? "Телефон отправителя" : quote.outputAsset === "RUB" ? "Телефон получателя" : "Ваш номер телефона"}</h2><p className="verification-intro">Введите тестовый номер — например, +7 000 000 00 00. Это поле работает только в браузере.</p><form onSubmit={submitPhone}><div className="verification-fields"><label htmlFor="test-phone">Номер телефона</label><div className="verification-phone-input"><label className="verification-phone-prefix" htmlFor="test-phone" aria-hidden="true">+7</label><input id="test-phone" type="tel" autoComplete="off" inputMode="numeric" value={phone} minLength={10} maxLength={10} pattern="[0-9]{10}" placeholder="0000000000" onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0,10))} onPaste={(event) => { event.preventDefault(); let value=event.clipboardData.getData("text").replace(/\D/g, ""); if(value.length>10&&/^[78]/.test(value))value=value.slice(1);setPhone(value.slice(0,10)); }} required /></div></div><div className="verification-actions"><button className="button button-primary" type="submit">Продолжить к паспорту<ArrowRight size={16} /></button></div></form></>}
      {stage === "passport" && <><h2 ref={focusTarget} tabIndex={-1}>Фото паспорта</h2><p className="verification-intro">В рабочем сценарии здесь будет форма Sumsub. Для теста выберите готовый образец без персональных данных.</p><div className={`test-document ${passport ? "selected" : ""}`}><FileImage size={35} /><strong>{passport ? "Тестовый паспорт выбран" : "Тестовый паспорт"}</strong><span>Образец без персональных данных</span>{passport ? <Check size={24} /> : <button className="button button-secondary" onClick={() => setPassport(true)}>Выбрать тестовый паспорт</button>}</div><div className="verification-actions"><button className="button button-secondary" onClick={() => advance("phone")}>Назад</button><button className="button button-primary" disabled={!passport} onClick={() => advance("selfie")}>Продолжить к селфи<ArrowRight size={16} /></button></div></>}
      {stage === "selfie" && <><h2 ref={focusTarget} tabIndex={-1}>Селфи</h2><p className="verification-intro">Вместо доступа к камере используется тестовое изображение.</p><div className={`test-document ${selfie ? "selected" : ""}`}><div className="test-selfie-icon">{selfie ? <UserRound size={55} strokeWidth={1.3} /> : <Camera size={35} />}</div><strong>{selfie ? "Тестовое селфи выбрано" : "Тестовое селфи"}</strong>{!selfie && <button className="button button-secondary" onClick={() => setSelfie(true)}>Выбрать тестовое селфи</button>}</div><div className="verification-actions"><button className="button button-secondary" onClick={() => advance("passport")}>Назад</button><button className="button button-primary" disabled={!selfie} onClick={() => advance("reviewing")}>Отправить на тестовую проверку<ArrowRight size={16} /></button></div></>}
      {stage === "reviewing" && <div className="verification-result"><div className="verification-result-icon"><Clock3 size={32} /></div><h2 ref={focusTarget} tabIndex={-1}>Тестовая проверка документов</h2><p>Имитируем ответ сервиса верификации. Через пару секунд откроется следующий этап.</p><span className="test-loading-line" aria-hidden="true" /></div>}
      {stage === "verified" && <div className="verification-result"><div className="verification-result-icon"><ShieldCheck size={32} /></div><h2 ref={focusTarget} tabIndex={-1}>Тестовая верификация пройдена</h2><p>Проверка завершена. Можно продолжить тестовый обмен.</p><button className="button button-primary" onClick={() => advance("payment")}>Перейти к обмену<ArrowRight size={16} /></button></div>}
      {stage === "payment" && <div className="verification-result"><h2 ref={focusTarget} tabIndex={-1}>Подтверждение обмена</h2>{alreadyVerified && <div className="test-verified-customer"><ShieldCheck size={24} /><div><strong>Личность подтверждена</strong><span>Паспорт и селфи уже проверены. Можно сразу перейти к обмену.</span><small>Тестовый номер: +7 ••• •••-••-00</small></div></div>}<p>Проверьте направление и сумму. Для тестового завершения нажмите кнопку ниже.</p><div className="test-payment-amount"><span>Сумма отправления</span><strong>{quote.sent} {quote.inputAsset}</strong><small>{quote.inputNetwork || "СБП"}</small></div><button className="button button-primary" onClick={() => advance("processing")}>Провести тестовый обмен<ArrowRight size={16} /></button><p>Реальные средства не переводятся.</p></div>}
      {stage === "processing" && <div className="verification-result"><div className="verification-result-icon"><Clock3 size={32} /></div><h2 ref={focusTarget} tabIndex={-1}>Имитируем выполнение обмена</h2><p>Тестовый обмен подтверждён. Готовим экран результата.</p><span className="test-loading-line" aria-hidden="true" /></div>}
      {stage === "done" && <div className="verification-result"><div className="verification-result-icon"><Check size={32} /></div><h2 ref={focusTarget} tabIndex={-1}>Тестовый обмен завершён</h2><p>{alreadyVerified ? "Клиент с готовой верификацией подтвердил условия и завершил тестовый обмен. Реальных переводов не было." : "Вы прошли весь путь: телефон, паспорт, селфи, проверку и обмен. Реальных переводов не было."}</p><TestExchangeReceipt order={order} /><a className="button button-secondary" href="#/account/history">История обменов <ArrowRight size={16} /></a><button className="button button-primary" onClick={restart}>Пройти ещё раз<RotateCcw size={16} /></button><a className="exchange-back" href={`#/exchange/${order.id}`}>Открыть обмен</a></div>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>{stage !== "done" && <aside className="exchange-summary"><h2>Условия теста</h2><span>Отправляете</span><strong>{quote.sent} {quote.inputAsset}</strong><small>{quote.inputNetwork || "СБП"}</small><div className="exchange-summary-line" /><span>Получаете</span><strong>{quote.received} {quote.outputAsset}</strong><small>{quote.outputNetwork || "СБП"}</small><p>Тест не меняет реальный обмен, баланс и реферальные начисления. В браузере сохраняется только этап прохождения, без номера телефона.</p></aside>}</div>
  </main>;
}
