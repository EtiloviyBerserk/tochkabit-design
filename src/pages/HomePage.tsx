import { useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight, Check, ShieldCheck, Layers, Smartphone, FileCheck2, Wallet, Camera, Flashlight, Wifi, BatteryFull, Signal } from "lucide-react";
import { ExchangeCalculator } from "../components/ExchangeCalculator";
import { useAccountVerification } from "../hooks/useAccountVerification";
import { NewsSection } from "../components/NewsSection";

import { SERVICE_FEE_PERCENT } from "../exchange";
import type { QuoteInput } from "../types";
import "./HomePage.css";
import "./HomeBento.css";

const faq = [
  [
    "Как работает обмен?",
    "Выберите валюты отправления и получения, укажите сумму и сети. Доступны USDT TRC-20, USDT ERC-20, BTC, ETH, TON и рубли через СБП. До продолжения калькулятор покажет комиссии и результат.",
  ],
  [
    "Что входит в комиссию?",
    "Комиссия сервиса — 0%. Оплачивается только комиссия сети: при получении криптовалюты она учитывается в итоге, а комиссия отправки зависит от токена и сети и показывается в кошельке перед переводом.",
  ],
  [
    "Что нужно для верификации?",
    "После входа и создания заявки укажите свой номер телефона, загрузите фото паспорта и сделайте селфи в форме Sumsub. При обмене через СБП используйте принадлежащий вам номер отправителя или получателя. Результат проверки появится в заявке.",
  ],
  [
    "Как выбрать сеть USDT?",
    "USDT TRC-20 и USDT ERC-20 — отдельные пункты в меню валюты. Выберите сеть вашего кошелька. Для обмена между сетями выберите разные варианты USDT в полях отправления и получения.",
  ],
  [
    "Когда фиксируется курс?",
    "Калькулятор показывает курс для выбранной пары валют и итог с учётом комиссий. Предварительный расчёт не фиксирует курс сделки.",
  ],
  [
    "Для чего нужен личный кабинет?",
    "Войдите по email и паролю, чтобы оформить заявку, пройти верификацию и следить за её статусом. Заявки доступны в разделе «Мои обмены» после перезагрузки и повторного входа.",
  ],
];

function FaqItem({ question, answer, open, onToggle }: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: (button: HTMLButtonElement) => void;
}) {
  const id = useId();
  return (
    <div className="faq-item">
      <h3>
        <button className="faq-question" id={`${id}-question`} type="button"
          aria-expanded={open} aria-controls={`${id}-answer`} onClick={(event) => onToggle(event.currentTarget)}>
          {question}<span aria-hidden="true">+</span>
        </button>
      </h3>
      <div className={`faq-answer${open ? " is-open" : ""}`} id={`${id}-answer`}
        role="region" aria-labelledby={`${id}-question`} aria-hidden={!open} inert={!open}>
        <div><p>{answer}</p></div>
      </div>
    </div>
  );
}

function Coin({ code, size = 36 }: { code: string; size?: number }) {
  return <img src={`/assets/${code === "sbp" ? "payments" : "currencies"}/${code}.svg`} alt="" width={size} height={size} />;
}

function PhoneIllustration({ wallet = false }: { wallet?: boolean }) {
  return <div className={`phone-mockup${wallet ? " phone-wallet-mockup" : ""}`} aria-label={wallet ? "Демонстрационный пример зачисления USDT в Trust Wallet" : "Концепт экрана блокировки iPhone"}>
    <img className="phone-studio-photo" src={wallet ? "/images/tochkabit/phone-hand-red-v2.webp" : "/images/tochkabit/phone-iphone17pro.webp"} alt="" loading="lazy" width="1200" height="1200"/>
    {wallet ? <div className="wallet-screen" aria-hidden="true"><div className="wallet-status-bar"><span>9:41</span><span><Signal/><Wifi/><BatteryFull/></span></div><img className="wallet-brand-logo" src="/assets/brands/trust-wallet-white.svg" alt=""/><div className="wallet-received-icon"><Check/></div><span className="wallet-received-title">Получено</span><strong className="wallet-received-amount">+100 USDT</strong><span className="wallet-received-subtitle">Баланс кошелька пополнен</span><div className="wallet-receipt"><div><span>Актив</span><b><Coin code="usdt" size={12}/>Tether USDT</b></div><div><span>Сеть</span><b>TRON · TRC-20</b></div><div><span>Статус</span><b className="wallet-success">Зачислено</b></div></div><span className="wallet-demo-label">ДЕМО · ПРИМЕР ЗАЧИСЛЕНИЯ</span></div>
    : <div className="phone-screen-overlay" aria-hidden="true"><span className="phone-concept-date">29 ноября</span><span className="phone-concept-time">9:41</span><div className="phone-concept-notification"><span className="notification-brand"><img src="/brand/mark.svg" alt=""/></span><span><span className="notification-heading"><strong>tochkabit</strong><em>сейчас</em></span><b>Детали вашего обмена</b><small>В личном кабинете</small></span></div><span className="ios-shortcut ios-flashlight"><Flashlight/></span><span className="ios-shortcut ios-camera"><Camera/></span><span className="phone-concept-home"/></div>}
    <span className="phone-mockup-caption">{wallet ? "Демонстрационный пример · 100 USDT" : "Концепт мобильного интерфейса"}</span>
  </div>;
}

export function HomePage({
  onSaveQuote,
  authenticated,
}: {
  onSaveQuote: (quote: QuoteInput) => Promise<void>;
  authenticated: boolean;
}) {
  const verification = useAccountVerification(authenticated);
  const [activeNetwork, setActiveNetwork] = useState("TRC-20");
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const questionAnchor = useRef<{ button: HTMLButtonElement; top: number } | null>(null);
  useLayoutEffect(() => {
    const anchor = questionAnchor.current;
    if (!anchor) return;
    let frame = 0;
    let stopped = false;
    const started = performance.now();
    const stop = () => { stopped = true; cancelAnimationFrame(frame); };
    const holdPosition = () => {
      if (stopped || !anchor.button.isConnected) return;
      const shift = anchor.button.getBoundingClientRect().top - anchor.top;
      if (Math.abs(shift) > 0.5) window.scrollBy({ top: shift, behavior: "instant" });
      // Track every frame of the 300 ms height transition, including its final layout.
      if (performance.now() - started < 350) frame = requestAnimationFrame(holdPosition);
    };
    holdPosition();
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      stop();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [openQuestion]);
  return (
    <main className="custodex-home brand-home bento-home">
      <section className="tb-hero" aria-labelledby="home-title">
        <div className="tb-hero-art" aria-hidden="true"/>
        <div className="container tb-hero-grid">
          <div className="tb-hero-copy">
            <div className="tb-hero-promo">
              <h1 id="home-title"><span>Криптовалюта</span><br/>за рубли</h1>
              <p>Покупайте и продавайте через СБП.</p>
              <ol className="tb-hero-steps" aria-label="Этапы обмена">
                {['Рассчитайте', 'Пройдите проверку', 'Оформите обмен'].map((step, index) => <li key={step}><span aria-hidden="true">0{index + 1}</span><strong>{step}</strong></li>)}
              </ol>
            </div>
            <div className="tb-hero-facts">
              <div className="tb-hero-fee"><strong>{SERVICE_FEE_PERCENT.toLocaleString('ru-RU')}%</strong><span>Комиссия сервиса</span><small>Комиссия сети — отдельно</small></div>
              <div className="tb-hero-assets"><span className="tb-hero-coins" aria-label="USDT, Bitcoin, Ethereum и TON">{['usdt','btc','eth','ton'].map(code=><span key={code} className={`hero-coin-${code}`}>{code === "usdt" ? <img src="/assets/currencies/usdt-round.png" alt="" width="44" height="44"/> : <Coin code={code} size={32}/>}</span>)}</span><span>Ваша валюта и сеть</span><small>Выберите в калькуляторе</small></div>
            </div>
          </div>
          <div className="tb-hero-calculator"><ExchangeCalculator initialDirection="buy" onSaveQuote={onSaveQuote} authenticated={authenticated} verified={authenticated && (verification.data?.status === "approved" || Boolean(verification.data?.testVerified && verification.data?.testPreviewAvailable)) && !verification.error}/><div className="tb-calculator-bottom"><ShieldCheck size={14}/> Условия видны до оформления заявки</div></div>
        </div>
      </section>

      <section className="container tb-benefits tb-section" aria-labelledby="benefits-title">
        <div className="tb-heading centered"><h2 id="benefits-title">Криптовалюта ближе,<br/><span>когда всё понятно</span></h2><p>От первого расчёта до деталей вашей заявки.</p></div>
        <div className="tb-bento">
          <article className="tb-bento-main"><div><strong>{SERVICE_FEE_PERCENT.toLocaleString('ru-RU')}%</strong><p>Комиссия сервиса</p></div><div className="tb-bento-photo"><img src="/images/tochkabit/fee-zero.webp" alt="" loading="lazy" width="1600" height="1067"/></div><p className="tb-bento-note">Комиссия сети учитывается отдельно. Итоговая сумма — в калькуляторе.</p></article>
          <article className="tb-bento-ruble"><h3>Рубли через СБП</h3><p>Покупайте криптовалюту<br/>и получайте рубли.</p><img className="bento-art bento-art-ruble" src="/images/tochkabit/sbp-payment.webp" alt="" loading="lazy" width="1000" height="1000"/><span className="sbp-logo-plate"><img src="/assets/brands/sbp-blue.svg" alt="СБП" width="42" height="42"/><strong>СБП</strong></span></article>
          <article className="tb-bento-networks"><h3>Ваша валюта.<br/>Нужная сеть.</h3><p>USDT, BTC, ETH и TON.</p><img className="bento-art bento-art-network" src="/images/tochkabit/network-routing.webp" alt="" loading="lazy" width="1000" height="1000"/><div className="crypto-logo-rail" aria-label="Криптовалюты USDT, Bitcoin, Ethereum и TON">{['usdt','btc','eth','ton'].map(code=><span key={code}><Coin code={code} size={25}/></span>)}</div><div className="network-logo-rail"><span><img src="/assets/currencies/tron.png" alt="" width="15" height="15"/>TRON · TRC-20</span><span><Coin code="eth" size={15}/>Ethereum · ERC-20</span></div><a href="#networks">Разобраться в сетях <ChevronRight size={17}/></a></article>
          <article className="tb-bento-support"><div><img className="support-small-mark" src="/brand/mark.svg" alt="" width="30" height="30"/><h3>Не оставайтесь<br/>с вопросом один на один</h3><p>Уточните условия или обратитесь по своей заявке.</p><a href="/#/contacts">Связаться с поддержкой <ChevronRight size={17}/></a></div><div className="support-brand-art"><div className="support-brand-mark"><img src="/brand/mark.svg" alt="" width="72" height="72"/></div><strong>tochkabit<span>.</span></strong><span>Поддержка</span></div></article>
        </div>
      </section>

      <section className="tb-directions-band" id="directions" aria-labelledby="directions-title"><div className="container tb-directions-layout"><div><div className="tb-heading"><h2 id="directions-title">Разные задачи.<br/><span>Одна точка обмена.</span></h2><p>Покупка, продажа и обмен криптовалюты —<br/>выбирайте свой сценарий.</p></div><div className="tb-direction-list">{[
        {Icon:Wallet,title:'Купить криптовалюту',text:'Рубли через СБП → криптовалюта',href:'/buy-usdt'},
        {Icon:Smartphone,title:'Продать криптовалюту',text:'Криптовалюта → рубли через СБП',href:'/sell-usdt'},
        {Icon:Layers,title:'Обменять криптовалюту',text:'Разные валюты и сети',href:'#exchange'},
      ].map(({Icon,title,text,href})=><a href={href} key={title}><span className="direction-icon"><Icon size={23} strokeWidth={1.6}/></span><span><strong>{title}</strong><small>{text}</small></span><ChevronRight size={19}/></a>)}</div></div><PhoneIllustration/></div></section>

      <section className="tb-ecosystem container tb-section" aria-labelledby="tools-title"><div className="tb-heading centered"><h2 id="tools-title">Важные детали.<br/><span>На каждом этапе.</span></h2><p>Проверьте сеть до оформления обмена.</p></div>
        <div className="tb-tools-grid">
        <div className="tb-feature-row" id="networks"><div className="tb-feature-copy"><h3>Выбирайте сеть<br/>вашего кошелька</h3><p>Валюта и сеть перевода — разные вещи. Проверьте, какой вариант поддерживает ваш кошелёк.</p><div className="tb-network-tabs" role="group" aria-label="Выбор сети">{['TRC-20','ERC-20','Bitcoin','Ethereum','TON'].map(name=><button key={name} type="button" aria-pressed={activeNetwork===name} aria-controls="network-guide" onClick={()=>setActiveNetwork(name)}>{name}</button>)}</div></div><div className="tb-feature-art tb-network-art"><img src="/images/tochkabit/network-routing.webp" className="feature-photo" alt="" loading="lazy" width="1000" height="1000"/><div className="tb-network-card" id="network-guide" role="region" aria-label="Справочник сетей" aria-live="polite"><div className="network-card-caption">ВАЛЮТА И СЕТЬ <Layers size={18}/></div><Coin code={({ 'TRC-20':'usdt','ERC-20':'usdt',Bitcoin:'btc',Ethereum:'eth',TON:'ton'} as Record<string,string>)[activeNetwork]} size={58}/><h3>{activeNetwork}</h3><p>{({'TRC-20':'USDT в сети TRON. Выбирайте TRC-20, если этот вариант указан в вашем кошельке.','ERC-20':'USDT в сети Ethereum. Адрес получения должен поддерживать USDT ERC-20.',Bitcoin:'BTC в сети Bitcoin. Для получения нужен адрес Bitcoin-кошелька.',Ethereum:'ETH в сети Ethereum. Проверьте адрес и выбранную валюту перед переводом.',TON:'Toncoin в сети TON. Проверьте требования кошелька к адресу и комментарию.'} as Record<string,string>)[activeNetwork]}</p><div className="network-match"><Check size={15}/> Сеть в заявке и кошельке должна совпадать</div></div></div></div>
        </div>
      </section>

      <section className="container tb-process-section" id="how" aria-labelledby="how-title"><div className="tb-process-panel"><div className="tb-heading centered light"><h2 id="how-title">От расчёта к обмену.<br/><span>Шаг за шагом.</span></h2></div><ol>{[
        ['Выберите направление','Укажите валюты, сеть и сумму. Проверьте курс, комиссии и итог.'],
        ['Подтвердите личность','Войдите в аккаунт. Для проверки понадобятся телефон, паспорт и селфи.'],
        ['Продолжите в заявке','Следуйте инструкциям после проверки. Детали и статус доступны в кабинете.'],
      ].map(([title,text],i)=><li key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol><a className="cx-button" href="#exchange">Начать с расчёта</a></div></section>

      <section className="tb-security-band" aria-labelledby="security-title"><div className="container tb-section"><div className="tb-heading centered"><h2 id="security-title">Внимание к тому,<br/><span>что действительно важно</span></h2><p>Проверяйте условия, реквизиты и доступ к аккаунту.</p></div><div className="tb-security-grid"><article className="security-image"><img src="/images/tochkabit/glass-security.webp" alt="" loading="lazy" width="1024" height="1024"/><div><h3>Защита начинается<br/>с деталей</h3><a href="/#/documents/terms">Правила сервиса <ChevronRight size={17}/></a></div></article>{[
        {image:'identity-document',title:'Проверка личности',text:'Телефон указывается на сайте. Паспорт и селфи загружаются через форму Sumsub.',href:'/#/documents/kyc-kyt',link:'О верификации',cls:'security-white'},
        {image:'wallet-custody',title:'Сеть и реквизиты',text:'Сверьте адрес и сеть кошелька. Комиссии отображаются отдельно в расчёте.',href:'#exchange',link:'Открыть калькулятор',cls:'security-dark'},
        {image:'account-lock',title:'Доступ к аккаунту',text:'Проверяйте активные сеансы, завершайте лишние и управляйте паролем.',href:'/#/account/security',link:'Настройки',cls:'security-blue'},
      ].map(({image,title,text,href,link,cls})=><article className={cls} key={title}><img className="security-card-art" src={`/images/tochkabit/${image}.webp`} alt="" loading="lazy" width="1000" height="1000"/><div className="security-card-copy"><h3>{title}</h3><p>{text}</p><a href={href}>{link}<ChevronRight size={16}/></a></div></article>)}</div></div></section>

      <section className="tb-fees-section" aria-labelledby="fees-title"><div className="container tb-fees-layout"><div><div className="tb-heading"><h2 id="fees-title">Условия обмена.<br/><span>Перед вами.</span></h2></div><h3>Что показывает калькулятор</h3><ul className="tb-conditions-list">{[{Icon:Wallet,text:'Валюты и сети отправления и получения'},{Icon:FileCheck2,text:'Курс выбранной пары и итоговую сумму'},{Icon:Layers,text:'Комиссию сервиса и комиссию сети'},{Icon:ShieldCheck,text:'Лимиты для выбранного направления'}].map(({Icon,text})=><li key={text}><span><Icon size={22}/></span>{text}</li>)}</ul><div className="tb-fees-footnote"><h3>Что важно учесть</h3><p>Предварительный расчёт не фиксирует курс сделки. Комиссию отправки покажет ваш кошелёк перед переводом.</p><a className="text-link" href="/#/documents/terms">Условия сервиса <ChevronRight size={17}/></a></div></div><div className="tb-fees-visual"><div className="tb-fee-stats"><div><span>Комиссия сервиса</span><strong>{SERVICE_FEE_PERCENT.toLocaleString('ru-RU')}%</strong></div><div><span>Комиссия сети</span><strong>В расчёте</strong></div></div><PhoneIllustration wallet/></div></div></section>

      <section className="container tb-business-section" aria-labelledby="business-title"><div className="tb-business-panel"><div><h2 id="business-title">У бизнеса свои задачи.<br/><span>Обсудим вашу.</span></h2><p>ВЭД и международные расчёты. Расскажите о стране, валюте и сумме — обсудите запрос с менеджером.</p><a className="cx-button" href="/ved">Перейти к ВЭД</a></div><div className="tb-business-art" aria-hidden="true"><img src="/images/tochkabit/business-globe.webp" alt="" loading="lazy" width="1200" height="1200"/></div></div></section>
      <NewsSection/>
      <section className="container tb-faq tb-section" id="faq" aria-labelledby="faq-title"><div className="tb-heading"><h2 id="faq-title">Вопросы об обмене</h2></div><div className="faq-list">{faq.map(([q,a],index)=><FaqItem key={q} question={q} answer={a} open={openQuestion===index} onToggle={button=>{questionAnchor.current={button,top:button.getBoundingClientRect().top};setOpenQuestion(current=>current===index?null:index);}}/>)}</div><a className="text-link" href="/#/contacts">Не нашли ответ? Напишите нам <ChevronRight size={17}/></a></section>
    </main>
  );
}
