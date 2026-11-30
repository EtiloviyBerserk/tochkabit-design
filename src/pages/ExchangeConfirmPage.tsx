import { useMarketRates } from "../hooks/useMarketRates";
import { useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck } from "lucide-react";
import type { QuoteInput, ConfirmedExchangeInput } from "../types";
import { ASSETS, calculatePair } from "../market";
import { formatUnits } from "../exchange";
import { SBP_BANKS } from "../sbp";
import { errorMessage } from "../api";
import { FormPicker } from "../components/FormPicker";
import { useAccountVerification } from "../hooks/useAccountVerification";
import "./ExchangePage.css";
import "./ExchangeConfirmPage.css";
export function ExchangeConfirmPage({ draft, onConfirm }: { draft: QuoteInput | null; onConfirm: (input: ConfirmedExchangeInput) => Promise<void> }) {
  const verification = useAccountVerification();
  const [phone, setPhone] = useState("");
  const [bankId, setBankId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { market, error: marketError } = useMarketRates();
  if (!draft) return <main className="container exchange-page"><h1>Выберите направление обмена</h1><p className="verification-intro">Укажите валюты и сумму в калькуляторе.</p><a className="button button-primary" href="#exchange">Открыть калькулятор <ArrowRight size={17} /></a></main>;
  let quote;
  if (!market) return <main className="container exchange-page"><h1>Подтвердите обмен</h1><p role="status">{marketError || "Загружаем курс Rapira…"}</p><a href="#exchange">Вернуться к калькулятору</a></main>;
  try { quote = calculatePair(draft, market); } catch (failure) { return <main className="container exchange-page"><h1>Проверьте сумму обмена</h1><p className="form-error">{errorMessage(failure)}</p><a className="button button-primary" href="#exchange">Вернуться к калькулятору</a></main>; }
  const fiat = draft.inputAsset === "RUB" || draft.outputAsset === "RUB";
  const sendingRubles = draft.inputAsset === "RUB";
  const verified = (verification.data?.status === "approved" || Boolean(verification.data?.testVerified && verification.data?.testPreviewAvailable)) && !verification.error;
  return <main className="container exchange-page">
    <a className="exchange-back" href="#exchange"><ArrowLeft size={16} />Изменить направление или сумму</a>
    <div className="exchange-page-heading"><h1>Подтвердите обмен</h1>{verified && <span className="exchange-confirm-verified"><BadgeCheck size={19} />{verification.data?.testVerified && verification.data?.testPreviewAvailable ? "Верифицирован · тестовый режим" : "Аккаунт верифицирован"}</span>}</div>
    <div className="exchange-confirm-layout">
      <form className="exchange-confirm-form" onSubmit={async event => { event.preventDefault(); if (busy) return; if (fiat && !bankId) { setError("Выберите банк для СБП."); return; } setBusy(true); setError(""); try { await onConfirm({ ...draft, expectedReceived: quote.output.toString(), ...(fiat ? { sbp: { phone: `+7${phone}`, bankId } } : {}) }); } catch (failure) { setError(errorMessage(failure)); window.dispatchEvent(new Event("tochkabit:refresh-rates")); } finally { setBusy(false); } }}>
        <h2>{fiat ? sendingRubles ? "Откуда отправите рубли" : "Куда зачислить рубли" : "Проверьте направление и сумму"}</h2>
        {fiat && <><p>{sendingRubles ? "Укажите свой телефон и банк, из которого будете переводить деньги через СБП." : "Укажите свой телефон и банк, в который нужно зачислить деньги через СБП."}</p>
          <label className="exchange-confirm-phone">{sendingRubles ? "Телефон отправителя" : "Телефон получателя"}<div><span>+7</span><input type="tel" aria-label={sendingRubles ? "Телефон отправителя" : "Телефон получателя"} inputMode="numeric" autoComplete="tel-national" minLength={10} maxLength={10} pattern="[0-9]{10}" placeholder="9991234567" value={phone} onChange={event => setPhone(event.target.value.replace(/\D/g, "").slice(0,10))} onPaste={event => { event.preventDefault(); let digits=event.clipboardData.getData("text").replace(/\D/g, ""); if(digits.length>10 && /^[78]/.test(digits))digits=digits.slice(1); setPhone(digits.slice(0,10)); }} required disabled={busy} /></div></label>
          <FormPicker label={sendingRubles ? "Банк отправителя" : "Банк получателя"} value={bankId} options={[["", "Выберите банк"], ...SBP_BANKS]} onChange={setBankId} />
          <p className="exchange-confirm-owner">Телефон и банковский счёт должны принадлежать вам.{verified ? " Используйте номер, подтверждённый при верификации." : " Этот номер будет использован при проверке личности."}</p>
        </>}
        <p className="notice">{!verification.data && !verification.error ? "Проверяем статус верификации аккаунта…" : verification.error ? "Не удалось получить статус аккаунта. При подтверждении обмена сервер повторно проверит верификацию." : verified ? "Повторная верификация не нужна. После подтверждения откроется статус обмена." : "Перед переводом средств нужно пройти проверку личности. Она откроется после подтверждения обмена."}</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Подтверждаем…" : "Подтвердить обмен"}<ArrowRight size={18} /></button>
      </form>
      <aside className="exchange-confirm-summary"><h2>Ваш обмен</h2><span>Отправляете</span><strong>{formatUnits(quote.amount, ASSETS[draft.inputAsset].decimals)} {draft.inputAsset}</strong><small>{draft.inputNetwork || "СБП"}</small><span>Получаете</span><strong>{formatUnits(quote.output, ASSETS[draft.outputAsset].decimals)} {draft.outputAsset}</strong><small>{draft.outputNetwork || "СБП"}</small><dl><div><dt>Курс Rapira</dt><dd>{quote.rate}</dd></div><div><dt>Комиссия сервиса</dt><dd>{quote.serviceFeeText}</dd></div><div><dt>Комиссия сети</dt><dd>{quote.networkFeeText.replace(" · демо", "")}</dd></div></dl></aside>
    </div>
  </main>;
}
