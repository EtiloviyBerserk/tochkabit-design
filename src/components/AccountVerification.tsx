import {MaintenanceBoundary} from './Maintenance';
import { metrikaGoal } from "../metrika";
import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "../api";
import "./AccountVerification.css";
import { useAccountVerification } from "../hooks/useAccountVerification";
const SumsubWebSdk = lazy(() => import("@sumsub/websdk-react"));
const labels: Record<string, string> = { required: "Не пройдена", in_progress: "Ожидает документов", pending: "На проверке", approved: "Личность подтверждена", retry: "Нужны новые фото", declined: "Проверка не пройдена" };
type VerificationState = ReturnType<typeof useAccountVerification>;
export function VerificationCard({ verification }: { verification: VerificationState }) {
  const { data, error, load } = verification;
  const testApproved = Boolean(data?.testVerified && data?.testPreviewAvailable);
  const approved = (data?.status === "approved" || testApproved) && !error;
  return <section className="account-verification-card" aria-labelledby="account-verification-title">
    <span className={`account-verification-icon${approved ? " is-verified" : ""}`}>{approved ? <BadgeCheck size={28} /> : <ShieldCheck size={26} />}</span>
    <div><h2 id="account-verification-title">{approved ? "Аккаунт верифицирован" : "Верификация"}</h2><p>{testApproved ? "Тестовая проверка сохранена. Можно продолжить тестовый обмен без документов." : approved ? "Личность подтверждена. Ваш статус получен от сервиса проверки." : "Подтвердите личность перед обменом. Подготовьте телефон, паспорт и селфи."}</p><span className={`account-verification-status${approved ? " is-verified" : ""}`} role="status">{error || (testApproved ? "Тестовый режим" : data ? labels[data.status] || "Проверка личности" : "Проверяем статус…")}</span></div>
    {error ? <button className="button button-secondary" onClick={() => void load()}>Повторить</button> : <a className={`button ${approved ? "button-secondary" : "button-primary"}`} href="#/account/verification">{approved ? "Открыть статус" : data?.status === "pending" ? "Проверить статус" : "Пройти верификацию"}<ArrowRight size={17} /></a>}
  </section>;
}
function AccountVerificationContent({ verification }: { verification: VerificationState }) {
  const { data, error: loadError, load } = verification;
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [testStage, setTestStage] = useState<"phone" | "passport" | "selfie" | "review" | "done" | null>(null);
  useEffect(() => { if (testStage !== "review") return; const timer = setTimeout(() => { void api("/account/verification/test", "POST", { completed: true }).then(async () => { await load(); setTestStage("done"); }).catch(failure => { setError(errorMessage(failure)); setTestStage("selfie"); }); }, 1800); return () => clearTimeout(timer); }, [testStage, load]);
  const requestToken = async (initial: boolean) => {
    const result = await api<{ token: string }>("/account/verification/session", "POST", initial ? { phone: `+7${phone}`, consent } : {});
    if (initial) metrikaGoal("verification_start");
    return result.token;
  };
  const start = async () => {
    if (busy) return;
    setBusy(true); setError("");
    try { setToken(await requestToken(true)); setPhone(""); await load(); }
    catch (failure) { setError(errorMessage(failure)); }
    finally { setBusy(false); }
  };
  const phoneField = <label className="account-verification-phone">Номер телефона<div><span>+7</span><input aria-label="Номер телефона" autoComplete={testStage ? "off" : "tel-national"} inputMode="numeric" type="tel" minLength={10} maxLength={10} pattern="[0-9]{10}" value={phone} placeholder={testStage ? "0000000000" : "9991234567"} required onChange={event => setPhone(event.target.value.replace(/\D/g, "").slice(0,10))} onPaste={event => { event.preventDefault(); let digits = event.clipboardData.getData("text").replace(/\D/g, ""); if (digits.length > 10 && /^[78]/.test(digits)) digits = digits.slice(1); setPhone(digits.slice(0,10)); }} /></div></label>;
  if (!data) return <p role={loadError ? "alert" : "status"}>{loadError || "Загружаем статус проверки…"}{loadError && <button className="button button-secondary" onClick={() => void load()}>Повторить</button>}</p>;
  return <section className="account-verification-panel">
    <div className="account-verification-panel-heading"><ShieldCheck size={30} /><div><h2>{data.status === "approved" || (data.testVerified && data.testPreviewAvailable) ? "Статус верификации" : "Подтвердите личность"}</h2><p>{data.status === "approved" || (data.testVerified && data.testPreviewAvailable) ? "Проверка пройдена. Можно перейти к обмену." : "Телефон, паспорт и селфи — три этапа проверки перед обменом."}</p></div></div>
    {testStage ? <>
      <p className="notice"><strong>Тестовая верификация.</strong> Документы и телефон не отправляются в Sumsub. Этот сценарий не меняет реальный статус аккаунта.</p>
      {testStage === "phone" && <form onSubmit={event => { event.preventDefault(); setPhone(""); setTestStage("passport"); }}>{phoneField}<p>Введите тестовый номер +7 000 000 00 00.</p><button className="button button-primary" type="submit">Продолжить к паспорту <ArrowRight size={17} /></button></form>}
      {testStage === "passport" && <div className="account-verification-test-step"><h3>Фото паспорта</h3><p>Используем готовый тестовый образец. Загружать настоящий паспорт не нужно.</p><button className="button button-primary" onClick={() => setTestStage("selfie")}>Использовать тестовый паспорт <ArrowRight size={17} /></button></div>}
      {testStage === "selfie" && <div className="account-verification-test-step"><h3>Селфи</h3><p>Для проверки интерфейса используем готовый образец без доступа к камере.</p><button className="button button-primary" onClick={() => setTestStage("review")}>Использовать тестовое селфи <ArrowRight size={17} /></button></div>}
      {testStage === "review" && <p role="status">Имитируем проверку документов…</p>}
      {testStage === "done" && <div className="account-verification-test-step"><BadgeCheck size={40} className="verification-success-check" /><h3>Тестовая верификация пройдена</h3><p>Все шаги завершены. Реальная проверка выполняется отдельно через Sumsub.</p><a className="button button-primary" href="#exchange">К обмену <ArrowRight size={17} /></a></div>}
    </> : data.testVerified && data.testPreviewAvailable ? <div className="account-verification-test-step"><BadgeCheck size={40} className="verification-success-check" /><h3>Тестовая верификация пройдена</h3><p>Статус сохранён в аккаунте. Повторная проверка для тестового обмена не нужна.</p><a className="button button-primary" href="#exchange">Перейти к обмену <ArrowRight size={17} /></a></div> : data.status === "approved" ? <div className="account-verification-test-step"><BadgeCheck size={40} className="verification-success-check" /><h3>Личность подтверждена</h3><p>Проверка Sumsub успешно завершена.</p><a className="button button-primary" href="#exchange">Перейти к обмену <ArrowRight size={17} /></a></div> : data.status === "pending" ? <div className="account-verification-test-step"><h3>Документы на проверке</h3><p>Дождитесь решения Sumsub. Статус обновляется автоматически; вы можете вернуться сюда позже.</p><button className="button button-secondary" onClick={() => void load()}>Проверить статус</button></div> : data.status === "declined" ? <p role="alert">{data.reason || "Проверка не пройдена. Обратитесь в поддержку."}</p> : token ? <Suspense fallback={<p>Открываем Sumsub…</p>}><SumsubWebSdk accessToken={token} expirationHandler={() => requestToken(false)} config={{ lang: "ru", theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light" }} options={{ addViewportTag: false, adaptIframeHeight: true }} onMessage={(type: string) => { if (["idCheck.onApplicantSubmitted", "idCheck.onApplicantStatusChanged", "idCheck.onApplicantVerificationCompleted"].includes(type)) void load(); }} onError={() => setError("Не удалось загрузить проверку. Попробуйте ещё раз.")} /></Suspense> : data.verificationAvailable ? <form onSubmit={event => { event.preventDefault(); void start(); }}>
      {data.reason && <p>{data.reason}</p>}{phoneField}<p>Укажите свой номер, с которого будете отправлять или получать рубли через СБП.</p>
      <label className="account-verification-consent"><input type="checkbox" checked={consent} required onChange={event => setConsent(event.target.checked)} /><span>Разрешаю передать мой телефон в Sumsub для проверки личности. Паспорт и селфи загружаются напрямую в Sumsub. <a href="#/documents/privacy" target="_blank" rel="noreferrer">Политика конфиденциальности</a></span></label>
      <button className="button button-primary" disabled={busy}>{busy ? "Открываем проверку…" : "Продолжить к документам"}<ArrowRight size={17} /></button>
    </form> : <div className="account-verification-test-step"><p>Реальная проверка Sumsub пока не настроена. Документы не отправляются.</p>{data.testPreviewAvailable && <button className="button button-primary" onClick={() => setTestStage("phone")}>Пройти тестовую верификацию <ArrowRight size={17} /></button>}</div>}
    {(error || loadError) && <p className="form-error" role="alert">{error || loadError}</p>}
  </section>;
}

export function AccountVerification(props:Parameters<typeof AccountVerificationContent>[0]){return <MaintenanceBoundary sections={["verification"]}><AccountVerificationContent {...props}/></MaintenanceBoundary>;}
