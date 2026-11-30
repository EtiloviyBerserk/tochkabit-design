import { metrikaGoal } from "../metrika";
import { COMMERCIAL_PAGES } from "../commercial-pages";
import "./DirectionPage.css";
import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { ArrowRight, CheckCircle2, ArrowUpRight } from "lucide-react";
import { FormPicker } from "../components/FormPicker";
import { api, errorMessage } from "../api";
import { formatUnits, parseAmount } from "../exchange";
import { VED_BASE_RATES, VED_COUNTRIES, VED_CURRENCIES } from "../ved";
import type { VedCurrency, VedRates } from "../ved";
import "./VedPage.css";

const countryOptions = [["", "Выберите страну"], ...VED_COUNTRIES] as const;
const nationalPhone = (value: string) => {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 10 && /^[78]/.test(digits)) digits = digits.slice(1);
  return digits.slice(0, 10);
};
export function VedPage() {
  const [rates, setRates] = useState<VedRates>(VED_BASE_RATES);
  const [loadingRates, setLoadingRates] = useState(true);
  const [country, setCountry] = useState("");
  const [currency, setCurrency] = useState<VedCurrency>("USD");
  const [amount, setAmount] = useState("5 000");
  const [name, setName] = useState("");
  const [contactType, setContactType] = useState("telegram");
  const [telegram, setTelegram] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ id: string; country: string; currency: string; amount: string; contact: string } | null>(null);
  const attempt = useRef({ payload: "", id: "" });
  const inFlight = useRef(false);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const loadRates = () => {
    return api<{ rates: VedRates }>("/ved/options").then((data) => setRates(data.rates))
      .catch(() => setRates(VED_BASE_RATES)).finally(() => setLoadingRates(false));
  };
  useEffect(() => { void loadRates(); }, []);
  useEffect(() => { if (sent) successHeading.current?.focus({ preventScroll: true }); }, [sent]);
  const minimum = rates.minimums[currency];
  const parsed = parseAmount(amount, 2);
  const belowMinimum = minimum && parsed !== null && parsed < BigInt(minimum);
  const chooseCurrency = (value: string) => {
    const next = value as VedCurrency;
    setCurrency(next);
    if (rates.minimums[next]) setAmount(formatUnits(BigInt(rates.minimums[next]!), 2));
    setError("");
  };
  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;
    setError("");
    if (!country) return setError("Выберите страну получателя.");
    if (!minimum) return setError("Курс для этой валюты временно недоступен. Повторите запрос или выберите USD.");
    if (parsed === null || parsed < BigInt(minimum)) return setError(`Минимальная сумма — ${formatUnits(BigInt(minimum), 2)} ${currency}.`);
    const contact = contactType === "phone" ? `+7${phone}` : `@${telegram.trim().replace(/^@/, "")}`;
    const fields = { country, currency, amount, name: name.trim(), contactType, contact, comment: comment.trim(), consent };
    const payload = JSON.stringify(fields);
    if (attempt.current.payload !== payload) attempt.current = { payload, id: crypto.randomUUID() };
    inFlight.current = true; setBusy(true);
    try {
      const { request } = await api<{ request: { id: string } }>("/ved/requests", "POST", { ...fields, requestId: attempt.current.id });
      metrikaGoal("ved_request_sent", request.id);
      setSent({ id: request.id, country: VED_COUNTRIES.find(([code]) => code === country)![1], currency, amount: formatUnits(parsed, 2), contact });
      setPhone(""); setTelegram(""); setComment(""); setName(""); setConsent(false);
    } catch (failure) { setError(errorMessage(failure)); }
    finally { inFlight.current = false; setBusy(false); }
  };
  return (
    <main className="container ved-page">
      <div className="page-breadcrumb"><a href="/">Главная</a><span>/</span>ВЭД</div>
      <section className="ved-layout" aria-labelledby="ved-title">
        <div className="ved-intro">
          <h1 id="ved-title">ВЭД: международные{" "}<br />платежи{" "}<br /><span>для бизнеса</span></h1>
          <p>Планируете оплатить поставку или услуги? Укажите страну получателя и сумму — менеджер уточнит возможность перевода и предложит условия.</p>
          <div className="ved-minimum"><span>Минимальная заявка</span><strong>5 000 <span>USD</span></strong><p>или эквивалент в валюте платежа</p></div>
          <a className="ved-intro-link" href="/#/contacts">Есть вопрос по документам? <ArrowUpRight size={17} /></a>
        </div>
        <section className="ved-form-card" aria-labelledby="ved-form-title">
          {sent ? (
            <div className="ved-success" role="status">
              <CheckCircle2 size={42} strokeWidth={1.5} />
              <h2 ref={successHeading} tabIndex={-1} id="ved-form-title">Заявка принята</h2>
              <p>Контакт для ответа: <strong>{sent.contact}</strong>. Менеджер свяжется с вами, чтобы уточнить детали платежа.</p>
              <dl><div><dt>Страна получателя</dt><dd>{sent.country}</dd></div><div><dt>Сумма платежа</dt><dd>{sent.amount} {sent.currency}</dd></div><div><dt>Номер заявки</dt><dd>{sent.id}</dd></div></dl>
              <p className="ved-caption">Заявка сохранена. Отправка заявки не выполняет платёж и не фиксирует курс.</p>
              <button className="button button-primary" onClick={() => { setSent(null); attempt.current = { payload: "", id: "" }; }}>Новая заявка <ArrowRight size={17} /></button>
            </div>
          ) : (
            <>
              <h2 id="ved-form-title">Расскажите о платеже</h2>
              <p className="ved-form-intro">Заполните детали и оставьте удобный способ связи.</p>
              <form onSubmit={submit} aria-busy={busy}>
                <fieldset disabled={busy} className="ved-fields">
                  <FormPicker label="Страна получателя" options={countryOptions} value={country} onChange={setCountry} />
                  <div className="ved-amount-row">
                    <label htmlFor="ved-amount">Сумма платежа<input id="ved-amount" inputMode="decimal" autoComplete="off" value={amount} maxLength={20} required onChange={(event) => setAmount(event.target.value)} aria-describedby="ved-minimum" /></label>
                    <FormPicker label="Валюта" options={VED_CURRENCIES} value={currency} onChange={chooseCurrency} />
                  </div>
                  <div className={`ved-rate-note${belowMinimum ? " is-error" : ""}`} id="ved-minimum">
                    {minimum ? <p>От {formatUnits(BigInt(minimum), 2)} {currency}{currency !== "USD" && " — эквивалент 5 000 USD"}.</p> : <p>Нет актуального курса для {currency}. <button type="button" disabled={loadingRates} onClick={() => { setLoadingRates(true); void loadRates(); }}>Обновить курс</button> или выберите USD.</p>}
                    {currency !== "USD" && rates.date && <span>Минимум по <a href="https://www.cbr.ru/currency_base/daily/" target="_blank" rel="noreferrer">курсу ЦБ РФ</a> на {rates.date}. Курс платежа согласовывается отдельно.</span>}
                  </div>
                  <label htmlFor="ved-name">Как к вам обращаться<input id="ved-name" autoComplete="name" placeholder="Ваше имя" value={name} maxLength={80} required onChange={(event) => setName(event.target.value)} /></label>
                  <div className="ved-contact-block">
                    <span>Как с вами связаться</span>
                    <div className="ved-contact-switch" role="group" aria-label="Способ связи">
                      <button type="button" aria-pressed={contactType === "telegram"} onClick={() => setContactType("telegram")}>Telegram</button>
                      <button type="button" aria-pressed={contactType === "phone"} onClick={() => setContactType("phone")}>Телефон</button>
                    </div>
                    {contactType === "telegram" ? <label htmlFor="ved-telegram" className="ved-contact-input"><span className="sr-only">Telegram для ответа</span><input id="ved-telegram" placeholder="@username" autoComplete="off" autoCapitalize="none" spellCheck={false} pattern="@?[A-Za-z0-9_]{5,32}" title="От 5 до 32 латинских букв, цифр или знаков подчёркивания" maxLength={33} value={telegram} required onChange={(event) => setTelegram(event.target.value)} /></label> : <div className="ved-phone"><label htmlFor="ved-phone" aria-hidden="true">+7</label><input id="ved-phone" aria-label="Номер телефона" type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="9991234567" minLength={10} maxLength={10} pattern="[0-9]{10}" required value={phone} onChange={(event) => setPhone(nationalPhone(event.target.value))} onPaste={(event) => { event.preventDefault(); setPhone(nationalPhone(event.clipboardData.getData("text"))); }} /></div>}
                  </div>
                  <label htmlFor="ved-comment"><span>Комментарий <span className="ved-optional">{country === "OTHER" ? "укажите страну" : "необязательно"}</span></span><textarea id="ved-comment" placeholder="Например: оплата оборудования по инвойсу, сроки и название компании" rows={3} maxLength={2000} required={country === "OTHER"} value={comment} onChange={(event) => setComment(event.target.value)} /></label>
                  <label className="ved-consent"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>Согласен на обработку персональных данных для ответа на заявку. <a href="#/documents/privacy" target="_blank" rel="noreferrer">Политика конфиденциальности</a></span></label>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button className="button button-primary ved-submit" type="submit" disabled={!minimum || loadingRates && currency !== "USD"}>{busy ? "Отправляем…" : "Оставить заявку"}<ArrowRight size={18} /></button>
                  <p className="ved-caption">Комиссию, курс и сроки согласуем после проверки деталей. Не прикладывайте паспорт и платёжные реквизиты к первому обращению.</p>
                </fieldset>
              </form>
            </>
          )}
        </section>
      </section>
      <section className="ved-process section" aria-labelledby="ved-process-title">
        <div><h2 id="ved-process-title">От заявки <br />до согласования</h2><p>Сначала уточняем детали, затем обсуждаем условия платежа.</p></div>
        <ol>{[
          ["Опишите задачу", "Страна, валюта, сумма и контакт — этого достаточно для первого обращения."],
          ["Обсудите условия", "Менеджер уточнит назначение платежа, документы и возможность перевода по вашему направлению."],
          ["Согласуйте платёж", "Проверьте комиссию, курс, сроки и реквизиты до подтверждения условий."],
        ].map(([title, text], index) => <li key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
      </section>
      <aside className="ved-documents"><h2>Что подготовить</h2><p>Для обсуждения пригодятся инвойс или договор, назначение платежа и сведения о получателе. Нужный комплект документов менеджер уточнит после заявки.</p><a href="/#/contacts">Уточнить детали <ArrowUpRight size={17} /></a></aside>
      <section className="direction-details ved-details" aria-label="Об условиях международных платежей">{COMMERCIAL_PAGES['/ved'].sections.map(item=><article key={item.title}><h2>{item.title}</h2><p>{item.text}</p></article>)}</section>
      <section className="direction-faq"><h2>Вопросы о платежах для бизнеса</h2><dl>{COMMERCIAL_PAGES['/ved'].faq.map(item=><div key={item.question}><dt>{item.question}</dt><dd>{item.answer}</dd></div>)}</dl></section>
    </main>
  );
}
