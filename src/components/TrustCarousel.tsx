import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
} from "lucide-react";
import { SUPPORT } from "../support";
import "./TrustCarousel.css";
const slides = [
  {
    label: "Защита данных",
    title: "Доступ к вашим данным",
    paragraphs: [
      "Историю заявок видите только вы после входа в аккаунт. Пароли хранятся в виде защищённого хеша.",
      "Если входили с чужого устройства, завершите его сеанс в настройках безопасности.",
    ],
    link: "#/account/security",
    action: "Проверить сеансы",
  },
  {
    label: "Безопасность обмена",
    title: "Проверьте сеть перед переводом",
    paragraphs: [
      "Для отправки USDT по TRC-20 укажите TRC-20 в заявке. Для ERC-20 — ERC-20. Сеть в кошельке должна совпадать с выбранной сетью отправления.",
      "Перед подтверждением ещё раз проверьте адрес получателя. Ошибочный перевод может быть невозможно вернуть.",
    ],
    link: "#exchange",
    action: "Выбрать сеть",
  },
  {
    label: "Поддержка",
    title: "Помощь с обменом",
    paragraphs: [
      `Напишите в ${SUPPORT.username}. Если заявка уже создана, укажите её номер.`,
      "Не прикладывайте пароли, коды подтверждения или приватные ключи. Для обращения в поддержку они не нужны.",
    ],
    link: SUPPORT.url,
    action: "Написать в Telegram",
  },
  {
    label: "AML & KYC",
    title: "Проверка личности",
    paragraphs: [
      "При первом обмене понадобятся номер телефона, фото паспорта и селфи. Результат проверки будет показан в заявке.",
      "Перед загрузкой документов ознакомьтесь с политикой KYC/KYT и порядком обработки персональных данных.",
    ],
    link: "#/documents/kyc-kyt",
    action: "Политика KYC/KYT",
  },
] as const;
export function TrustCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const playing = !paused && pageVisible;

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => setActive((current) => (current + 1) % slides.length),
      7000,
    );
    return () => window.clearTimeout(timer);
  }, [active, playing]);

  const touch = useRef<{ x: number; y: number; id: number } | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const select = (index: number) =>
    setActive((index + slides.length) % slides.length);
  return (
    <section
      id="security"
      className="container section trust-section"
      aria-labelledby={`${id}-heading`}

    >
      <div className="section-heading">
        <div>
          <h2 id={`${id}-heading`}>Безопасность и поддержка</h2>
        </div>
      </div>
      <div className="trust-tabs" role="tablist" aria-label="Темы об обмене">
        {slides.map((item, index) => (
          <button
            type="button"
            role="tab"
            key={item.label}
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            onClick={() => select(index)}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
                return;
              e.preventDefault();
              const next =
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? slides.length - 1
                    : (active +
                        (e.key === "ArrowRight" ? 1 : -1) +
                        slides.length) %
                      slides.length;
              select(next);
              tabs.current[next]?.focus();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="trust-carousel"
        role="region"
        aria-roledescription="карусель"
        aria-label="Защита и помощь при обмене"
        onPointerDown={(e) => {
          if (e.pointerType === "touch")
            touch.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerUp={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x,
            dy = e.clientY - start.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
            select(active + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
      >
        <button
          className="trust-arrow trust-prev"
          type="button"
          aria-label="Предыдущий слайд"
          onClick={() => select(active - 1)}
        >
          <ArrowLeft size={21} />
        </button>
        <div className="trust-panels">
        {slides.map((slide, index) => {
          const external = slide.link.startsWith("https:");
          const selected = index === active;
          return (
        <article
          key={slide.label}
          id={`${id}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          aria-hidden={!selected}
          inert={!selected}
          tabIndex={selected ? 0 : -1}
          className={`trust-panel${selected ? " is-active" : ""}`}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              select(active + (e.key === "ArrowRight" ? 1 : -1));
            }
          }}
        >
          <div className="trust-copy" key={slide.label}>
            <h3>{slide.title}</h3>
            <div className="trust-detail">
            <div className="trust-paragraphs">
              {slide.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <a
              className="trust-link"
              href={slide.link}
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {slide.action}
              <ArrowUpRight size={17} />
            </a>
            </div>
          </div>
        </article>
          );
        })}
        </div>
        <button
          className="trust-arrow trust-next"
          type="button"
          aria-label="Следующий слайд"
          onClick={() => select(active + 1)}
        >
          <ArrowRight size={21} />
        </button>
          <button
            className="trust-autoplay"
            type="button"
            aria-label={paused ? "Включить автоперелистывание" : "Приостановить автоперелистывание"}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        <div className="trust-pagination">
          <div className="trust-dots" role="group" aria-label="Выбрать слайд">
            {slides.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-label={`Слайд ${index + 1}: ${item.label}`}
                aria-pressed={index === active}
                onClick={() => select(index)}
              >
                <span />
              </button>
            ))}
          </div>
          <span className="trust-count" role="status" aria-live={playing ? "off" : "polite"}>
            {String(active + 1).padStart(2, "0")}
            <span> / 04</span>
          </span>
        </div>
      </div>
    </section>
  );
}
