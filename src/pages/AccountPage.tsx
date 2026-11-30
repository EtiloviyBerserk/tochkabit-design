import {AccountMfa} from "../components/AccountMfa";
import { useCallback, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  History,
  LayoutDashboard,
  UsersRound,
  LogOut,
  ShieldCheck,
  UserRound,
  Wallet,
  MessageSquare,
  BadgeCheck,
} from "lucide-react";
import { api, errorMessage } from "../api";
import type { SavedQuote, User } from "../types";
import { ExchangeOrders } from "../components/ExchangeOrders";
import { SupportPanel } from "../components/SupportPanel";
import { SecuritySessions } from "../components/SecuritySessions";
import { ReferralProgram } from "../components/ReferralProgram";
import { AccountVerification, VerificationCard } from "../components/AccountVerification";
import "./AccountPage.css";
import { useAccountVerification } from "../hooks/useAccountVerification";
const date = (value: string) =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Moscow",
  }).format(new Date(value));
const tabs = [
  ["/account", "Обзор", LayoutDashboard],
  ["/account/exchanges", "Мои обмены", ArrowRight],
  ["/account/history", "История обменов", History],
  ["/account/profile", "Профиль", UserRound],
  ["/account/verification", "Верификация", ShieldCheck],
  ["/account/security", "Безопасность", ShieldCheck],
  ["/account/support", "Поддержка", MessageSquare],
  ["/account/referrals", "Реферальная программа", UsersRound],
] as const;
export function AccountPage({
  route,
  quotes,
  user,
  onNameChange,
  onLogout,
  onRefresh,
}: {
  route: string;
  quotes: SavedQuote[];
  user: User;
  onNameChange: (name: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onRefresh: () => Promise<void>;
}) {
  const verification = useAccountVerification();
  const accountVerified = (verification.data?.status === "approved" || Boolean(verification.data?.testVerified && verification.data?.testPreviewAvailable)) && !verification.error;
  const [referralRevision, setReferralRevision] = useState(0);
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = tabs.find((t) => t[0] === route) || tabs[0];
  const filtered = quotes.filter(
    (q) => filter === "all" || q.direction === filter,
  );
  const action = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="container account-page">
      <div className="page-breadcrumb">
        <a href="#/">Главная</a>
        <span>/</span>Личный кабинет
      </div>
      <div className="account-shell">
        <aside className="account-sidebar">
          <div className="account-identity">
            <span className="avatar">
              <UserRound size={26} />
            </span>
            <strong>{user.name}</strong>
            <span className="account-email">{user.email}</span>
            <span className="tag">Личный аккаунт</span>
            <span className={`account-identity-verification${accountVerified ? " is-verified" : ""}`} role="status">
              {accountVerified && <BadgeCheck size={17} />}
              {verification.error ? "Статус проверки недоступен" : !verification.data ? "Проверяем статус…" : accountVerified ? verification.data.testVerified && verification.data.testPreviewAvailable ? "Аккаунт верифицирован · тест" : "Верифицирован · демо" : verification.data.status === "pending" ? "На проверке" : "Не верифицирован"}
            </span>
          </div>
          <label className="account-mobile-nav">Раздел кабинета<select aria-label="Раздел кабинета" value={current[0]} onChange={event=>{window.location.hash=event.target.value;}}>{tabs.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
          <nav aria-label="Разделы кабинета">
            {tabs.map(([href, label, Icon]) => (
              <a
                key={href}
                href={`#${href}`}
                className={current[0] === href ? "active" : ""}
                aria-current={current[0] === href ? "page" : undefined}
              >
                <Icon size={19} />
                {label}
              </a>
            ))}
          </nav>
          <button
            className="logout-button"
            disabled={busy}
            onClick={() => void action(onLogout)}
          >
            <LogOut size={17} />
            {busy ? "Подождите…" : "На главную"}
          </button>
          <p>Демо-профиль для просмотра дизайна. Данные не сохраняются.</p>
        </aside>
        <section className="account-content">
          <div className="account-heading">
            <div>
              <h1>
                {current[0] === "/account" ? "С возвращением!" : current[1]}
              </h1>
            </div>
            <button
              className="account-refresh"
              disabled={busy}
              onClick={() => void action(async () => { await onRefresh(); await verification.load(); setReferralRevision((value) => value + 1); })}
            >
              Обновить данные
            </button>
          </div>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          {current[0] === "/account" && (
            <>
              <VerificationCard verification={verification} />
              <div className="dashboard-grid">
                <a href="#exchange" className="dashboard-exchange bento-tile">
                  <Wallet size={27} />
                  <h2>Начать обмен</h2>
                  <p>
                    Выберите сумму и направление.
                    <br />
                    Проверьте условия и оформите заявку.
                  </p>
                  <span className="tile-link">
                    Открыть калькулятор
                    <ArrowUpRight size={19} />
                  </span>
                </a>
                <div className="dashboard-count bento-tile">
                  <History size={23} />
                  <strong>{orderCount ?? "…"}</strong>
                  <span>обменов</span>
                </div>
                <a
                  href="#/account/profile"
                  className="dashboard-profile bento-tile"
                >
                  <UserRound size={22} />
                  <h3>Ваш профиль</h3>
                  <p>Настройте отображаемое имя</p>
                  <ArrowUpRight size={19} />
                </a>
              </div>
              <div className="account-panel">
                <div className="panel-heading">
                  <h2>Последние обмены</h2>
                  <a className="text-link" href="#/account/history">
                    Вся история
                    <ArrowRight size={16} />
                  </a>
                </div>
                <ExchangeOrders recent onCount={setOrderCount} key={referralRevision} />
              </div>
              <p className="notice">
                В дизайн-превью используются демонстрационные курсы.
                Реальные обмены и переводы отключены.
              </p>
            </>
          )}
          {current[0] === "/account/history" && <div className="account-panel"><ExchangeOrders key={referralRevision} /></div>}
          {current[0] === "/account/history" && quotes.length > 0 && (
            <div className="account-panel">
              <div className="panel-heading">
                <h2>
                  Ранее сохранённые условия{" "}
                  <span className="count-label">{quotes.length}</span>
                </h2>
                <select
                  aria-label="Фильтр направления"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">Все направления</option>
                  <option value="sell">Крипто → RUB</option>
                  <option value="buy">RUB → крипто</option>
                  <option value="swap">Крипто → крипто</option>
                </select>
              </div>
              {filtered.length ? (
                <div className="history-list">
                  {filtered.map((q) => (
                    <details className="history-item" key={q.id}>
                      <summary>
                        <div>
                          <span>
                            {q.inputAsset} → {q.outputAsset} ·{" "}
                            {date(q.createdAt)}
                          </span>
                          <strong>
                            {q.sent} {q.inputAsset}
                            <ArrowRight size={16} />
                            {q.received} {q.outputAsset}
                          </strong>
                          <small>{q.id}</small>
                        </div>
                        <span className="history-indicator">+</span>
                      </summary>
                      <dl className="quote-details">
                        {[
                          ["Статус", "Предварительный обмен · перевод не выполнен"],
                          ["Сети", q.network],
                          ["Способ обмена", q.method],
                          ["Курс", q.rate],
                          ["Комиссия сервиса", q.serviceFee],
                          ["Комиссия сети", q.networkFee],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  ))}
                </div>
              ) : (
                <EmptyHistory />
              )}
              <p className="account-caption">
                История доступна после перезагрузки и повторного входа. Переводы
                не выполняются.
              </p>
            </div>
          )}
          {current[0] === "/account/profile" && (
            <div className="account-panel profile-panel">
              <span className="avatar">
                <UserRound size={32} />
              </span>
              <h2>Как к вам обращаться?</h2>
              <p>Имя отображается в вашем личном кабинете.</p>
              <div className="profile-email">Email для входа: {user.email}</div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const name = String(
                    new FormData(e.currentTarget).get("name") || "",
                  ).trim();
                  if (!name) {
                    setError("Введите имя.");
                    return;
                  }
                  void action(async () => {
                    await onNameChange(name);
                    setSaved(true);
                  });
                }}
              >
                <label>
                  Отображаемое имя
                  <input
                    key={user.name}
                    name="name"
                    defaultValue={user.name}
                    maxLength={50}
                    required
                    disabled={busy}
                    onChange={() => setSaved(false)}
                  />
                </label>
                <button
                  className="button button-primary"
                  disabled={busy}
                  type="submit"
                >
                  {busy ? (
                    "Сохраняем…"
                  ) : saved ? (
                    <>
                      <Check size={18} />
                      Сохранено
                    </>
                  ) : (
                    "Сохранить имя"
                  )}
                </button>
                <p className="account-caption" role="status">
                  {saved
                    ? "Имя сохранено в вашем аккаунте."
                    : "В дизайн-превью изменения не сохраняются."}
                </p>
              </form>
            </div>
          )}
          {current[0] === "/account/support" && <SupportPanel />}
          {current[0] === "/account/security" && <SecuritySettings />}
          {current[0] === "/account/verification" && <AccountVerification verification={verification} />}
          {current[0] === "/account/exchanges" && <ExchangeOrders key={referralRevision} />}
          {current[0] === "/account/referrals" && <ReferralProgram key={referralRevision} />}
        </section>
      </div>
    </main>
  );
}
function EmptyHistory() {
  return (
    <div className="empty-history">
      <History size={33} strokeWidth={1.4} />
      <h3>Здесь начнётся ваша история</h3>
      <p>
        Начните обмен в калькуляторе.
        <br />
        Его суммы и условия появятся здесь.
      </p>
      <a className="button button-secondary" href="#exchange">
        Начать обмен
        <ArrowRight size={17} />
      </a>
    </div>
  );
}
function SecuritySettings() {
  const [mfaEnabled,setMfaEnabled]=useState(false);
  const [securityRevision,setSecurityRevision]=useState(0);
  const mfaChanged=useCallback((enabled:boolean)=>{setMfaEnabled(enabled);setSecurityRevision(value=>value+1);},[]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  return (
    <div className="security-grid">
      <AccountMfa onEnabledChange={mfaChanged}/>
      <article className="account-panel">
        <ShieldCheck size={25} />
        <span className="tag">Подключено</span>
        <h2>Пароль и вход</h2>
        <p>После смены пароля все остальные сессии будут завершены.</p>
        <form
          className="security-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const form = e.currentTarget;
            const data = new FormData(form);
            if (data.get("password") !== data.get("confirm")) {
              setError("Пароли не совпадают.");
              return;
            }
            setBusy(true);
            setError("");
            setMessage("");
            try {
              await api("/account/password", "POST", {
                currentPassword: data.get("current"),
                password: data.get("password"),
                mfaCode: data.get("mfaCode"),
              });
              form.reset();
              setMessage("Пароль изменён. Другие сессии завершены.");
            } catch (err) {
              setError(errorMessage(err));
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Текущий пароль
            <input
              name="current"
              type="password"
              autoComplete="current-password"
              minLength={7}
              maxLength={128}
              required
              disabled={busy}
            />
          </label>
          <label>
            Новый пароль
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={7}
              maxLength={128}
              required
              disabled={busy}
            />
          </label>
          <span className="field-hint">От 7 до 128 символов</span>
          <label>
            Повторите новый пароль
            <input
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={7}
              maxLength={128}
              required
              disabled={busy}
            />
          </label>
          {mfaEnabled&&<label>Код 2FA или резервный код<input name="mfaCode" autoComplete="one-time-code" required maxLength={64} disabled={busy}/></label>}
          <button className="button button-primary" disabled={busy}>
            {busy ? "Подождите…" : "Изменить пароль"}
          </button>
        </form>
      </article>
      <article className="account-panel">
        <ShieldCheck size={25} />
        <h2>Другие устройства</h2>
        <p>
          Завершите все сессии, кроме текущей. Для входа на других устройствах
          потребуется пароль и код 2FA, если защита включена.
        </p>
        <button
          className="button button-secondary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            setMessage("");
            try {
              await api("/account/logout-others", "POST", {});
              setMessage("Все другие сессии завершены.");
            } catch (err) {
              setError(errorMessage(err));
            } finally {
              setBusy(false);
            }
          }}
        >
          Выйти на других устройствах
        </button>
      </article>
      <SecuritySessions key={`${message}:${securityRevision}`} />
      <p role="alert" className="form-error">
        {error}
      </p>
      <p role="status" className="account-status-message">
        {message}
      </p>
      <p className="notice">
        Подтверждение email и восстановление пароля по почте пока не подключены.
      </p>
    </div>
  );
}
