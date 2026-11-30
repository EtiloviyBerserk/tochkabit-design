import {MaintenanceBoundary} from '../components/Maintenance';
import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Handshake,
  MessageSquare,
} from "lucide-react";
import { SUPPORT } from "../support";
import { api, errorMessage } from "../api";
import { TopicPicker } from "../components/TopicPicker";
import "./InfoPages.css";

export function PartnersPage() {
  return <main className="container info-page">
    <div className="page-breadcrumb"><a href="#/">Главная</a><span>/</span>Партнёрам</div>
    <section className="info-hero partners-hero"><div><h1>Реферальная<br />программа</h1><p>Приглашайте клиентов по своей ссылке и следите за регистрациями и заявками в кабинете. Ставка — 20% от комиссии сервиса.</p><a href="#/account/referrals" className="button button-primary">Получить свою ссылку<ArrowUpRight size={18} /></a><span className="availability-note">Регистрации учитываются. Автоматическое начисление вознаграждений и выплаты пока не подключены.</span></div><div className="info-hero-art" aria-hidden="true"><Handshake size={180} strokeWidth={0.8} /></div></section>
    <div className="info-cards">{[
      ["Своя ссылка", "Постоянный код аккаунта или уникальное имя до 15 символов. Созданные ранее ссылки сохраняют действие."],
      ["Статистика в кабинете", "Регистрации, клиенты с заявками, завершённые обмены и история начислений. Без контактов приглашённых клиентов."],
      ["Для мониторингов", "XML-файл с направлениями, курсами и лимитами. Доступны скачивание и постоянный адрес фида."],
    ].map(([title, text], i) => <article className="bento-tile" key={title}><span className="info-card-number">0{i + 1}</span><h2>{title}</h2><p>{text}</p></article>)}</div>
    <div className="info-callout"><h2>Вознаграждение от комиссии</h2><p>Ставка программы — 20% от комиссии сервиса. Сейчас комиссия сервиса равна 0%, поэтому вознаграждение по новым обменам составляет 0 ₽. Комиссия сети в базу расчёта не входит.</p><a href="#/documents/referral" className="text-link">Условия программы<ArrowRight size={17} /></a></div>
  </main>;
}

export function ContactsPage() {
  const [sent, setSent] = useState<{ id: string; telegram: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const attempt = useRef({ payload: "", id: "" });
  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;
    const data = new FormData(event.currentTarget);
    const fields = {
      name: String(data.get("name") || "").trim(),
      telegram: `@${String(data.get("telegram") || "").trim().replace(/^@/, "")}`,
      topic: String(data.get("topic") || ""),
      message: String(data.get("message") || "").trim(),
    };
    const payload = JSON.stringify(fields);
    if (attempt.current.payload !== payload)
      attempt.current = { payload, id: crypto.randomUUID() };
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const { inquiry } = await api<{ inquiry: { id: string } }>("/inquiries", "POST", {
        ...fields, requestId: attempt.current.id,
      });
      setSent({ id: inquiry.id, telegram: fields.telegram });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  return (
    <main className="container info-page">
      <div className="page-breadcrumb">
        <a href="#/">Главная</a>
        <span>/</span>Контакты
      </div>
      <div className="contact-heading">
        <h1>
          Давайте разберёмся
          <br />с вашей задачей
        </h1>
        <p>
          Вопрос об обмене, ВЭД или сотрудничестве — выберите тему обращения.
        </p>
      </div>
      <div className="contact-grid">
        <aside className="contact-cards">
          <article className="bento-tile">
            <MessageSquare size={25} />
            <h2>Поддержка</h2>
            <p>По вопросам обмена и заявок напишите в Telegram. Укажите номер заявки, если она уже создана.</p>
            <a href={SUPPORT.url} className="text-link" target="_blank" rel="noreferrer">{SUPPORT.username}<ArrowUpRight size={16} /></a>
            <p>Не сообщайте пароль, коды и приватные ключи. Документы для KYC не отправляются в Telegram.</p>
          </article>
          <article className="bento-tile">
            <BriefcaseBusiness size={25} />
            <h2>По деловым вопросам</h2>
            <p>
              Выберите «ВЭД» или «Партнёрство» в форме и опишите вашу задачу.
            </p>
          </article>
        </aside>
        <section className="contact-form-card bento-tile">
          <h2>{sent ? "Обращение принято" : "Отправить обращение"}</h2>
          {sent ? (
            <div className="inquiry-success" role="status" aria-live="polite">
              <span className="inquiry-success-icon"><CheckCircle2 size={32} strokeWidth={1.6} /></span>
              <h3>Спасибо за обращение!</h3>
              <p>Менеджер свяжется с вами в Telegram <strong>{sent.telegram}</strong>, чтобы обсудить ваш вопрос.</p>
              <span className="inquiry-reference">Номер обращения: {sent.id}</span>
              <button className="button button-quiet" type="button" onClick={() => {
                setSent(null);
                attempt.current = { payload: "", id: "" };
              }}>Отправить ещё обращение</button>
            </div>
          ) : (
            <>
            <p className="form-intro">Оставьте ваш вопрос и Telegram для связи. Менеджер ответит вам лично.</p>
            <MaintenanceBoundary sections={["support"]}><form onSubmit={submit} aria-busy={busy}>
              <fieldset className="inquiry-fields" disabled={busy}>
              <div className="form-row">
                <label>
                  Как к вам обращаться
                  <input
                    name="name"
                    autoComplete="name"
                    placeholder="Ваше имя"
                    maxLength={80}
                  />
                </label>
                <label>
                  Telegram для ответа
                  <input
                    name="telegram"
                    type="text"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="@username"
                    pattern="@?[A-Za-z0-9_]+"
                    title="Укажите username в Telegram: латинские буквы, цифры и знак подчёркивания"
                    required
                    maxLength={33}
                  />
                </label>
              </div>
              <TopicPicker />
              <label>
                Ваш вопрос
                <textarea
                  name="message"
                  placeholder="Опишите задачу, без платёжных данных и документов"
                  rows={5}
                  required
                  maxLength={3000}
                />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-primary" type="submit">
                {busy ? "Отправляем…" : "Отправить"}
                <ArrowRight size={18} />
              </button>
              </fieldset>
            </form></MaintenanceBoundary>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
