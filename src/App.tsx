import {createDemoFlow} from './demo-flow';
import {DemoFlowPage} from './pages/DemoFlowPage';
import type {MarketSnapshot} from './market-rates';
import {MaintenanceBoundary} from './components/Maintenance';
import {routeMaintenance} from './maintenance-policy';
import { metrikaGoal } from "./metrika";
import { DirectionPage } from "./pages/DirectionPage";
import { COMMERCIAL_PAGES } from "./commercial-pages";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, UserRound, X } from "lucide-react";
import { Brand } from "./components/Brand";
import { captureReferral } from "./referrals";
import { useScrollReveal } from "./hooks/useScrollReveal";
import { useHashRoute } from "./hooks/useHashRoute";
import { NewsPage, NewsArticlePage } from "./pages/NewsPage";
import { HOME_META,setPageMeta } from "./seo-meta";
import { HomePage } from "./pages/HomePage";
import { VedPage } from "./pages/VedPage";
import { DocumentPage } from "./pages/DocumentPage";
import { documents } from "./documents";
import { ContactsPage, PartnersPage } from "./pages/InfoPages";
import { AccountPage } from "./pages/AccountPage";
import type { QuoteInput, ConfirmedExchangeInput } from "./types";
import { useAccount } from "./hooks/useAccount";
import { AuthPage } from "./pages/AuthPage";
import { TestExchangePage } from "./pages/TestExchangePage";
import { ExchangeConfirmPage } from "./pages/ExchangeConfirmPage";
import { ExchangePage } from "./pages/ExchangePage";
import { api } from "./api";
import "./App.css";
const currentYear = new Date().getFullYear();
const navigation = [
  ["/", "Главная"],
  ["/ved", "ВЭД"],
  ["/contacts", "Контакты"],
  ["/partners", "Партнёрам"],
];
export default function App() {
  const route = useHashRoute().split("?")[0];
  useLayoutEffect(() => { window.dispatchEvent(new Event("tochkabit:ready")); }, []);
  useEffect(() => { captureReferral(); }, []);
  const pageRef = useRef<HTMLDivElement>(null);
  useScrollReveal(pageRef, route);
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = pageRef.current?.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => animation?.cancel();
  }, [route]);
  const [menu, setMenu] = useState(false);
  const account = useAccount();
  const [pending, setPending] = useState<QuoteInput | null>(() => {
    try { return JSON.parse(sessionStorage.getItem("tochkabit:exchange-draft") || "null"); } catch { return null; }
  });
  const clearPending = () => { setPending(null); try { sessionStorage.removeItem("tochkabit:exchange-draft"); } catch { /* Optional non-sensitive draft. */ } };
  const createOrder = async (input: ConfirmedExchangeInput) => {
    const market=await api<MarketSnapshot>('/market/rates');
    const flow=createDemoFlow(input,market);
    clearPending();
    window.location.assign(`/#/exchange/flow/${flow.id}`);
  };
  const saveQuote = async (input: QuoteInput) => {
    metrikaGoal("exchange_start");
    setPending(input);
    try { sessionStorage.setItem("tochkabit:exchange-draft", JSON.stringify(input)); } catch { /* Store only the pair and amount, never SBP details. */ }
    window.location.assign(account.user ? "/#/exchange/confirm" : "/#/account/register");
  };
  const savePending = async () => {
    if (pending) window.location.assign(account.user ? "/#/exchange/confirm" : "/#/account/register");
  };
  const selectedDocument = documents.find((document) => document.route === route);
  useEffect(() => {
    document.title = `${route.startsWith("/exchange/test") ? "Тестовый обмен" : route.startsWith("/exchange/") ? "Оформление обмена" : route.startsWith("/account") ? "Личный кабинет" : (route.startsWith("/news") ? "Новости и полезное" : "") || selectedDocument?.title || navigation.find((n) => n[0] === route)?.[1] || "Главная"} — tochkabit`;
    if(COMMERCIAL_PAGES[route]) { const page=COMMERCIAL_PAGES[route];setPageMeta({title:page.title,description:page.description,path:page.path}); }
    else if(!route.startsWith('/news/')) setPageMeta({title:route==='/'?HOME_META.title:document.title,description:route==='/'?HOME_META.description:route==='/news'?'Новости tochkabit, инструкции по обмену криптовалют и материалы о международных платежах.':'Информация о сервисе tochkabit.',path:route==='/'?'/':route==='/news'?'/news':'/',noindex:route!=='/'&&route!=='/news'});
  }, [route, selectedDocument]);
  const page = (route.startsWith("/account") || route.startsWith("/exchange/")) ? (
    account.loading ? (
      <main className="container account-loading" aria-busy="true">
        <h1>Открываем кабинет</h1>
        <p>Загружаем ваш профиль и историю…</p>
      </main>
    ) : account.error ? (
      <main className="container account-loading">
        <h1>Не удалось открыть кабинет</h1>
        <p role="alert">{account.error}</p>
        <button
          className="button button-primary"
          onClick={() => void account.refresh()}
        >
          Повторить
        </button>
      </main>
    ) : !account.user ? (
      <AuthPage
        key={route}
        mode={route === "/account/register" ? "register" : "login"}
        pending={Boolean(pending)}
        onAuthenticate={async (mode, values) => {
          await account.authenticate(mode, values);
          if (pending) window.location.assign("#/exchange/confirm");
          else if (!route.startsWith("/exchange/")) window.location.assign("#/account");
        }}
      />
    ) : route.startsWith("/exchange/flow/") ? (
      <DemoFlowPage key={route} flowId={route.slice("/exchange/flow/".length)} />
    ) : route === "/exchange/confirm" ? (
      <ExchangeConfirmPage draft={pending} onConfirm={createOrder} />
    ) : route.startsWith("/exchange/test-verified/") ? (
      <TestExchangePage key={route} orderId={route.slice("/exchange/test-verified/".length)} alreadyVerified />
    ) : route.startsWith("/exchange/test/") ? (
      <TestExchangePage key={route} orderId={route.slice("/exchange/test/".length)} />
    ) : route.startsWith("/exchange/") ? (
      <ExchangePage key={route} orderId={route.slice("/exchange/".length)} />
    ) : (
      <>
        <div className="container">
          {pending && (
            <div className="account-feedback">
              <div>
                <strong>Продолжите оформление обмена</strong>
                <p>
                  {pending.amount} {pending.inputAsset} → {pending.outputAsset}{" "}
                  ·{" "}
                  {[pending.inputNetwork, pending.outputNetwork]
                    .filter(Boolean)
                    .join(" → ")}
                </p>
              </div>
              <button
                className="button button-primary"
                onClick={() => void savePending()}
              >
                Продолжить обмен
              </button>
              <button
                className="button button-quiet"
                onClick={clearPending}
              >
                Отменить
              </button>
            </div>
          )}
        </div>
        <AccountPage
          route={route}
          quotes={account.quotes}
          user={account.user}
          onNameChange={account.saveName}
          onLogout={async () => {
            window.location.assign("/");
          }}
          onRefresh={account.refresh}
        />
      </>
    )
  ) : selectedDocument ? (
    <DocumentPage document={selectedDocument} />
  ) : route === "/news" ? (
    <NewsPage />
  ) : route.startsWith("/news/") ? (
    <NewsArticlePage key={route} slug={route.slice("/news/".length)} />
  ) : route === "/buy-usdt" || route === "/sell-usdt" ? (
    <DirectionPage key={route} direction={route === "/buy-usdt"?"buy":"sell"} onSaveQuote={saveQuote} authenticated={Boolean(account.user)} />
  ) : route === "/ved" ? (
    <VedPage />
  ) : route === "/contacts" ? (
    <ContactsPage />
  ) : route === "/partners" ? (
    <PartnersPage />
  ) : (
    <HomePage onSaveQuote={saveQuote} authenticated={Boolean(account.user)} />
  );
  return (
    <div className={`site-ui plata-ui${route === "/" ? " is-plata-home" : " is-plata-page"}`}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Перейти к содержимому
      </a>
      <p className="launch-banner">
        Дизайн-превью TochkaBit · Кабинет открыт без входа. Профиль и курсы демонстрационные; реальные заявки и платежи отключены.
      </p>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav
            className={menu ? "header-nav open" : "header-nav"}
            aria-label="Главная навигация"
            id="main-nav"
          >
            {[["/#exchange", "Обмен"], ["/#directions", "Направления"], ["/#how", "Как обменять"], ["/ved", "Для бизнеса"], ["/contacts", "Поддержка"]].map(([path, label]) => (
              <a
                href={path.includes("#") ? path : path === "/" ? "/" : COMMERCIAL_PAGES[path] ? path : `/#${path}`}
                key={path}
                aria-current={route === path ? "page" : undefined}
                onClick={() => setMenu(false)}
              >
                {label}
              </a>
            ))}
          </nav>
          <a
            className="header-account"
            aria-label="Личный кабинет"
            href="/#/account"
            onClick={() => setMenu(false)}
          >
            <UserRound size={18} />
            <span>Личный кабинет</span>
            <ArrowUpRight size={15} />
          </a>
          <button
            className="menu-toggle"
            aria-label={menu ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={menu}
            aria-controls="main-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>
      <div id="main-content" tabIndex={-1} ref={pageRef}>
        <MaintenanceBoundary sections={routeMaintenance(route)}>{page}</MaintenanceBoundary>
      </div>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            {[
              {
                title: "О нас",
                links: [
                  ["#/about", "О сервисе"],
                  ["/news", "Новости"],
                  ["#exchange", "Лимиты и комиссии"],
                  ["#/documents/privacy", "Политика конфиденциальности"],
                  ["#/documents/terms", "Правила сервиса"],
                  ["#/account/referrals", "Реферальная программа"],
                  ["#/documents/risks", "Уведомление о рисках"],
                  ["#/contacts", "Контакты"],
                ],
              },
              {
                title: "Продукты",
                links: [
                  ["#exchange", "Обмен криптовалюты"],
                  ["/buy-usdt", "Купить USDT за рубли"],
                  ["/sell-usdt", "Продать USDT за рубли"],
                  ["#exchange", "Калькулятор обмена"],
                  ["/ved", "Для бизнеса и ВЭД"],
                  ["#/partners", "Партнёрам"],
                  ["#/account", "Личный кабинет"],
                ],
              },
              {
                title: "Поддержка",
                links: [
                  ["#/contacts", "Написать в поддержку"],
                  ["#faq", "FAQ"],
                  ["#/documents/kyc-kyt", "Политика KYC/KYT"],
                  ["#/documents/aml", "AML-политика"],
                  ["#how", "Как провести обмен"],
                  ["#/account/security", "Безопасность аккаунта"],
                ],
              },
            ].map(({ title, links }) => (
              <div className="footer-column" key={title}>
                <h2>{title}</h2>
                <nav aria-label={title}>
                  {links.map(([href, label]) => (
                    <a key={label} href={href.startsWith("#")?"/"+href:href} {...(href.startsWith("https:") ? { target: "_blank", rel: "noreferrer" } : {})}>{label}</a>
                  ))}
                </nav>
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <Brand />
            <div className="footer-meta">
          <div className="footer-payment-marks" aria-label="Валюты и платёжные системы">
            {[["/assets/payments/sbp.svg","СБП"],["/assets/currencies/usdt.svg","USDT"],["/assets/currencies/btc.svg","BTC"],["/assets/currencies/eth.svg","ETH"],["/assets/payments/mir.svg","Мир"]].map(([src,label]) => <span className="footer-payment-mark" key={label}><img src={src} alt="" width="30" height="30" loading="lazy" /><span>{label}</span></span>)}
          </div>
            <span>Авторские права © {currentYear} tochkabit. Все права защищены</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
