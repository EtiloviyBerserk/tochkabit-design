import { useState } from "react";
import type { SubmitEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { SUPPORT } from "../support";
import { clearReferral, referralForRegistration } from "../referrals";
import { ApiError, errorMessage } from "../api";
import "./AuthPage.css";
export function AuthPage({
  mode,
  onAuthenticate,
  pending,
}: {
  mode: "login" | "register";
  onAuthenticate: (
    mode: "login" | "register",
    values: { email: string; password: string; name?: string; referralCode?: string; mfaCode?: string },
  ) => Promise<void>;
  pending: boolean;
}) {
  const register = mode === "register";
  const [visible, setVisible] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const values = new FormData(e.currentTarget);
    const password = String(values.get("password"));
    if (register && password !== values.get("confirm")) {
      setError("Пароли не совпадают.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onAuthenticate(mode, {
        email: String(values.get("email")),
        password,
        ...(!register && mfaRequired ? {mfaCode:String(values.get("mfaCode")||"")} : {}),
        ...(register ? { referralCode: referralForRegistration() } : {}),
      });
      if (register) clearReferral();
    } catch (err) {
      if(err instanceof ApiError && err.code === "mfa_required") setMfaRequired(true);
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="container auth-page">
      <section className="auth-story" aria-labelledby="auth-story-title">
        <h1 id="auth-story-title">Ваш первый обмен<br /><span>начинается здесь.</span></h1>
        <p>Создайте аккаунт, чтобы обменивать криптовалюту и рубли.</p>
        <p className="auth-registration-note">После регистрации пройдите проверку личности — понадобятся ваш телефон, паспорт и селфи.</p>
        <a className="auth-support-link" href={SUPPORT.url} target="_blank" rel="noreferrer">Помочь с регистрацией? <ArrowRight size={16} /></a>
      </section>
      <section className="auth-form-card">
        <h2>{register ? "Регистрация" : "Вход в аккаунт"}</h2>
        <p>
          {register
            ? "Зарегистрируйтесь, чтобы оформить обмен."
            : "Войдите, чтобы открыть свой кабинет."}
        </p>
        <nav className="auth-tabs" aria-label="Вход или регистрация">
          <a
            href="#/account/login"
            aria-current={!register ? "page" : undefined}
          >
            Вход
          </a>
          <a
            href="#/account/register"
            aria-current={register ? "page" : undefined}
          >
            Регистрация
          </a>
        </nav>
        {pending && (
          <p className="notice">
            {register ? "После регистрации подтвердите обмен и пройдите верификацию. Валюты и сумма уже сохранены." : "После входа вы перейдёте к подтверждению выбранного обмена."}
          </p>
        )}
        <form onSubmit={submit}>
          <fieldset disabled={busy}>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@example.com"
              />
            </label>
            <label htmlFor="auth-password">Пароль</label>
            <div className="password-input">
              <input
                id="auth-password"
                name="password"
                type={visible ? "text" : "password"}
                autoComplete={register ? "new-password" : "current-password"}
                required
                minLength={7}
                maxLength={128}
                aria-describedby="password-hint"
              />
              <button
                type="button"
                aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
                aria-pressed={visible}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <span id="password-hint" className="field-hint">
              От 7 до 128 символов
            </span>
            {register && (
              <label>
                Повторите пароль
                <input
                  name="confirm"
                  type={visible ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={7}
                  maxLength={128}
                  required
                />
              </label>
            )}
            {!register && mfaRequired && <label>Код 2FA или резервный код<input name="mfaCode" autoComplete="one-time-code" maxLength={64} required autoFocus /></label>}
            <p role="alert" className="form-error">
              {error}
            </p>
            <button className="button button-primary" type="submit">
              {busy ? "Подождите…" : register ? "Создать аккаунт" : "Войти"}
              <ArrowRight size={17} />
            </button>
          </fieldset>
        </form>
        <p className="auth-note">
          {register
            ? "Email используется для входа. Подтверждение адреса и восстановление по почте пока не подключены."
            : "Забыли пароль? Восстановление по почте пока недоступно."}
        </p>
      </section>
    </main>
  );
}
