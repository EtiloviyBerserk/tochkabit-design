import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Link2, ArrowUpRight } from "lucide-react";
import { api, errorMessage } from "../api";
import { ReferralHistory } from "./ReferralHistory";
import { referralPath, formatReferralRub } from "../referrals";
import "./ReferralProgram.css";

type ReferralData = { pendingMinor: string; activeInvitedCount: number; exchangeCount: number; completedExchangeCount: number; code: string; alias: string | null; invitedCount: number; earnedMinor: string; availableMinor: string; withdrawalsEnabled: boolean; withdrawalRequestsEnabled: boolean; withdrawalRequests: {id:string;amount_minor:string;status:string;created_at:string;reason:string}[]; currency: "RUB"; referralPercent: number; referralBasis: "service_fee" };
export function ReferralProgram() {
  const [data, setData] = useState<ReferralData | null>(null);
  const [alias, setAlias] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState("");
  const generation = useRef(0);
  const [requestOpen,setRequestOpen]=useState(false),[requestBusy,setRequestBusy]=useState(false);
  const withdrawalId=useRef("");
  const fetchData = async (run: number) => {
    try {
      const result = await api<ReferralData>("/account/referrals");
      if (run !== generation.current) return;
      setData(result); setAlias(result.alias || "");
    } catch (failure) { if (run === generation.current) setError(errorMessage(failure)); }
    finally { if (run === generation.current) setLoading(false); }
  };
  const load = () => {
    setLoading(true); setError("");
    void fetchData(++generation.current);
  };
  useEffect(() => {
    void fetchData(++generation.current);
    return () => {
      // Invalidate the request generation, not a DOM node reference.
      // oxlint-disable-next-line react-hooks/exhaustive-deps
      generation.current++;
    };
  }, []);
  const url = (code: string) => new URL(referralPath(code), window.location.origin).href;
  const copy = async (text: string, field: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(field); }
    catch { setError("Не удалось скопировать. Выделите ссылку и скопируйте её вручную."); }
  };
  const save = async () => {
    if (saving) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const result = await api<ReferralData>("/account/referrals", "PATCH", { alias: alias.trim() });
      setData(result); setAlias(result.alias || ""); setCopied("");
      setNotice(result.alias ? "Уникальная ссылка сохранена." : "Используется постоянная ссылка.");
    } catch (failure) { setError(errorMessage(failure)); }
    finally { setSaving(false); }
  };
  const feedUrl = new URL("/api/monitoring/rates.xml", window.location.origin).href;
  return (
    <div className="referral-program" aria-busy={loading}>
      <p className="referral-description">Приглашайте друзей по своей ссылке. Регистрации по приглашению учитываются в вашем аккаунте.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="referral-note" role="status">Загружаем ссылки…</p> : !data ? (
        <button className="button button-secondary" onClick={() => void load()}>Повторить</button>
      ) : (
        <>
          <section className="referral-stats" aria-label="Статистика реферальной программы">
            <div className="referral-stat referral-stat-earnings"><span>Заработок</span><strong>{formatReferralRub(data.earnedMinor)}</strong><small>Всего начислено</small></div>
            <div className="referral-stat"><span>Приглашённые</span><strong>{data.invitedCount.toLocaleString("ru-RU")}</strong><small>Зарегистрировались по вашей ссылке</small></div>
            <div className="referral-stat"><span>Реферальный процент</span><strong>{data.referralPercent.toLocaleString("ru-RU")}<em>%</em></strong><small>От комиссии сервиса</small></div>
          </section>
          <section className="referral-funnel" aria-label="Результат приглашений">
            <div><strong>{data.invitedCount}</strong><span>Регистраций</span></div><span aria-hidden="true">→</span>
            <div><strong>{data.activeInvitedCount}</strong><span>Клиентов с заявками</span></div><span aria-hidden="true">→</span>
            <div><strong>{data.completedExchangeCount}</strong><span>Завершённых обменов</span></div>
          </section>
          <p className="referral-note">Всего заявок приглашённых клиентов: {data.exchangeCount}. Ожидают подтверждения начисления: {formatReferralRub(data.pendingMinor)}. Показатели получены из реальных регистраций и заявок, тестовые сценарии в них не включаются.</p>
          <section className="referral-panel"><h2>Как считается вознаграждение</h2><p>Ставка {data.referralPercent}% применяется к комиссии сервиса, а не ко всей сумме обмена. При текущей комиссии сервиса 0% вознаграждение по новым обменам составляет 0 ₽. Ранее подтверждённые начисления сохраняются.</p><p>Регистрация учитывается, если приглашённый клиент создаёт новый аккаунт по вашей ссылке. Начисление должно быть подтверждено после исполнения обмена; создание заявки и прохождение проверки сами по себе не дают вознаграждения.</p><a className="text-link" href="#/documents/referral">Условия реферальной программы <ArrowUpRight size={16} /></a></section>
          <section className="referral-withdrawal" aria-label="Вывод реферальных средств">
            <div><span>Доступно к выводу</span><strong>{formatReferralRub(data.availableMinor)}</strong></div>
            <div className="referral-withdrawal-action"><button className="button button-primary" type="button" disabled={!data.withdrawalRequestsEnabled||BigInt(data.availableMinor)<=0n} onClick={()=>{withdrawalId.current=crypto.randomUUID();setRequestOpen(v=>!v);}} aria-describedby="referral-withdrawal-hint"><ArrowUpRight size={18} aria-hidden="true" />Вывести средства</button><p id="referral-withdrawal-hint">{BigInt(data.availableMinor)>0n?"Можно оставить запрос на рассмотрение менеджеру. Перевод выполняется отдельно.":"Пока нет доступных начислений для запроса на вывод."}</p></div>
          </section>
          {requestOpen&&<section className="referral-panel"><h2>Запрос на вывод</h2><p>Сумма резервируется до рассмотрения. Отправка запроса сама по себе не выполняет денежный перевод.</p><form className="referral-request-form" onSubmit={async e=>{e.preventDefault();if(requestBusy)return;const values=new FormData(e.currentTarget);setRequestBusy(true);setError("");try{await api("/account/referrals/withdrawal-requests","POST",{requestId:withdrawalId.current,amount:String(values.get("amount")),contact:String(values.get("contact"))});setRequestOpen(false);setNotice("Запрос сохранён. Менеджер рассмотрит его и свяжется с вами. Выплата ещё не выполнена.");load();}catch(failure){setError(errorMessage(failure));}finally{setRequestBusy(false);}}}><label>Сумма в рублях<input name="amount" required inputMode="decimal" maxLength={22} placeholder="0,00"/></label><label>Telegram или телефон для связи<input name="contact" required minLength={5} maxLength={80} placeholder="@username или +7…"/></label><button className="button button-primary" disabled={requestBusy}>{requestBusy?"Отправляем…":"Отправить запрос"}</button></form></section>}
          {data.withdrawalRequests?.length>0&&<section className="referral-panel"><h2>Запросы на вывод</h2>{data.withdrawalRequests.map(row=><div className="referral-request-row" key={row.id}><strong>{formatReferralRub(row.amount_minor)}</strong><span>{{requested:"На рассмотрении",approved:"Согласован · не выплачен",rejected:"Отклонён",paid:"Выплачен"}[row.status]||row.status}</span><small>{new Date(row.created_at).toLocaleString("ru-RU")}</small>{row.reason&&<p>{row.reason}</p>}</div>)}</section>}
          <ReferralHistory />
          <section className="referral-panel">
            <h2><Link2 size={22} aria-hidden="true" />Ваша реферальная ссылка</h2>
            <p>Постоянная ссылка закреплена за аккаунтом и доступна после повторного входа.</p>
            <div className="referral-link-row">
              <input aria-label="Постоянная реферальная ссылка" readOnly value={url(data.code)} onFocus={(e) => e.currentTarget.select()} />
              <button className="button button-primary" onClick={() => void copy(url(data.code), "default")}>
                {copied === "default" ? <Check size={17} /> : <Copy size={17} />}{copied === "default" ? "Скопировано" : "Копировать"}
              </button>
            </div>
            <form className="referral-alias-form" onSubmit={(e) => { e.preventDefault(); void save(); }}>
              <label htmlFor="referral-alias">Уникальное имя ссылки</label>
              <div className="referral-link-row">
                <div className="referral-alias-input"><span>?ref=</span><input id="referral-alias" value={alias} maxLength={15} pattern={"[A-Za-z0-9][A-Za-z0-9_\\-]{0,14}"} autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="your-name" disabled={saving}
                  onChange={(e) => { setAlias(e.target.value); setNotice(""); }} aria-describedby="referral-alias-hint" /></div>
                <button className="button button-secondary" type="submit" disabled={saving}>{saving ? "Сохраняем…" : "Сохранить"}</button>
              </div>
              <span id="referral-alias-hint" className="referral-note">До 15 символов: латинские буквы, цифры, дефис и подчёркивание. Имя проверяется на уникальность.</span>
              <span className="referral-length">{alias.length} / 15</span>
            </form>
            {data.alias && <div className="referral-custom-link"><a href={url(data.alias)} target="_blank" rel="noopener noreferrer">{url(data.alias)}</a><button type="button" aria-label="Скопировать уникальную ссылку" onClick={() => void copy(url(data.alias!), "custom")}>{copied === "custom" ? <Check size={17} /> : <Copy size={17} />}</button></div>}
            {notice && <p className="referral-feedback" role="status">{notice}</p>}
            {copied && <span className="referral-note" role="status">Ссылка скопирована.</span>}
          </section>
        </>
      )}
      <section className="referral-panel referral-monitoring">
        <h2>XML для мониторингов</h2>
        <p>Коды валют, направления обмена, курсы, комиссии и лимиты в одном файле.</p>
        <div className="referral-link-row"><input aria-label="Адрес XML-фида" readOnly value={feedUrl} onFocus={(e) => e.currentTarget.select()} /><button className="button button-secondary" onClick={() => void copy(feedUrl, "xml")}><Copy size={17} />Адрес фида</button></div>
        <a className="button button-primary referral-download" href="/api/monitoring/rates.xml?download=1" download="tochkabit-rates.xml"><Download size={18} />Скачать XML</a>
        <p className="referral-note">Файл подходит для настройки интеграции. Курсы берутся из текущего калькулятора; реальные котировки и резервы ещё не подключены, поэтому резервы в XML равны нулю.</p>
      </section>
      <p className="referral-note">Ставка — {data ? data.referralPercent.toLocaleString("ru-RU") : "20"}% от комиссии сервиса. Начисление вознаграждений и вывод средств пока не подключены. Созданные ранее ссылки сохраняют действие при изменении уникального имени.</p>
    </div>
  );
}
