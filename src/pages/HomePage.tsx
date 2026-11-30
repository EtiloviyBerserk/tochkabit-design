import { useState } from "react";
import { ArrowUpRight, Check, ChevronRight, Coins, Fingerprint, ShieldCheck, FileCheck2, Wallet } from "lucide-react";
import { ExchangeCalculator } from "../components/ExchangeCalculator";
import { useAccountVerification } from "../hooks/useAccountVerification";
import { NewsSection } from "../components/NewsSection";
import { SERVICE_FEE_PERCENT } from "../exchange";
import type { QuoteInput } from "../types";
import "./PlataHome.css";
const faq = [
  ["Как проходит обмен без P2P?", "Вы оформляете заявку в сервисе без поиска контрагента и размещения P2P-ордеров. Направление, комиссии и сумму к получению проверяете перед продолжением."],
  ["Как пройти быструю верификацию?", "Укажите телефон, загрузите паспорт и сделайте селфи в защищённой форме. Время проверки зависит от качества документов и результата проверки; иногда нужны дополнительные сведения."],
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


const networks = [
  { name:"TRC-20", coin:"usdt", description:"USDT в сети TRON. Выбирайте этот вариант, если в кошельке получения указана сеть TRC-20." },
  { name:"ERC-20", coin:"usdt", description:"USDT в сети Ethereum. Адрес должен поддерживать именно токен USDT ERC-20." },
  { name:"Bitcoin", coin:"btc", description:"BTC в сети Bitcoin. Для получения нужен адрес Bitcoin-кошелька." },
  { name:"Ethereum", coin:"eth", description:"ETH в сети Ethereum. Проверьте адрес, валюту и сеть перед переводом." },
  { name:"TON", coin:"ton", description:"Toncoin в сети TON. Проверьте, нужен ли кошельку комментарий к переводу." },
];

function AssetIcon({code}:{code:string}) {
  return <span className={`pl-currency-icon pl-currency-icon-${code}`} aria-hidden="true"><img src={code === "usdt" ? "/assets/currencies/usdt-round.png" : `/assets/currencies/${code}.svg`} alt="" width="48" height="48" loading="lazy"/></span>;
}

export function HomePage({onSaveQuote,authenticated}:{onSaveQuote:(quote:QuoteInput)=>Promise<void>;authenticated:boolean}) {
  const verification=useAccountVerification(authenticated);
  const [network,setNetwork]=useState(networks[0]);
  const [scenario,setScenario]=useState<'buy'|'sell'|'crypto'>('buy');
  const scenarioText={buy:['Рубли — в криптовалюту','Выберите сумму в рублях, валюту и сеть вашего кошелька. Итог увидите до оформления заявки.','/buy-usdt'],sell:['Криптовалюта — в рубли','Выберите валюту отправления и получите расчёт в рублях через СБП.','/sell-usdt'],crypto:['Новая валюта. Другая сеть.','Обменивайте криптовалюту или выбирайте другую поддерживаемую сеть в калькуляторе.','#exchange']}[scenario];
  const fee=SERVICE_FEE_PERCENT.toLocaleString('ru-RU');
  return <main className="plata-home">
    <section className="pl-hero" aria-labelledby="home-title">
      <img className="pl-hero-image" src="/images/tochkabit/plata-hero-blue.webp" alt="" fetchPriority="high" width="1672" height="941"/>
      <div className="pl-wrap pl-hero-inner pl-hero-with-exchange">
        <div className="pl-hero-intro">
          <h1 id="home-title">Безопасный<br/>обмен криптовалюты</h1>
          <p>Без P2P</p>
          <div className="pl-hero-commission"><strong>{fee}%</strong><span>Без комиссии сервиса<small>Обмен по курсу</small><small>Комиссия сети — отдельно</small></span></div>
          <span className="pl-hero-note">USDT · BTC · ETH · TON</span>
        </div>
        <div className="pl-hero-calculator"><ExchangeCalculator initialDirection="buy" onSaveQuote={onSaveQuote} authenticated={authenticated} verified={authenticated && (verification.data?.status === "approved" || Boolean(verification.data?.testVerified && verification.data?.testPreviewAvailable)) && !verification.error}/></div>
      </div>
    </section>

    <section className="pl-wrap pl-benefits" aria-label="Возможности обмена">
      {[
        {Icon:ShieldCheck,title:'Обмен без P2P',text:'Без поиска контрагента и P2P-ордеров'},
        {Icon:Fingerprint,title:'Быстрая верификация',text:'Паспорт и селфи онлайн — в одной форме'},
        {Icon:FileCheck2,title:'Официальный обмен',text:'Условия сервиса и оформление заявки до перевода'},
        {Icon:Coins,title:`${fee}% комиссия сервиса`,text:'Комиссия сети учитывается отдельно'},
      ].map(({Icon,title,text})=><article key={title}><span className="pl-metal-icon"><Icon size={43} strokeWidth={1.35}/></span><h2>{title}</h2><p>{text}</p></article>)}
    </section>

    <section className="pl-fee" aria-labelledby="fee-title">
      <img src="/images/tochkabit/plata-fee-sbp-centered.webp" alt="" loading="lazy" width="1672" height="941"/>
      <div className="pl-wrap pl-fee-copy"><h2 id="fee-title">Безопасный обмен<br/><span>Без лишних комиссий</span><br/>Простая верификация</h2><p>Комиссия сервиса — {fee}%. Сетевую комиссию<br className="pl-desktop-break"/> и сумму к получению показываем в расчёте.</p><a className="pl-button" href="#exchange">Рассчитать обмен</a></div>
    </section>

    <section className="pl-wrap pl-exchange-section pl-process-explainer" id="how" aria-labelledby="exchange-section-title">
      <div className="pl-exchange-copy"><span className="pl-eyebrow">КАК ЭТО РАБОТАЕТ</span><h2 id="exchange-section-title">От рублей <br/>до крипты.<br/><span>И обратно.</span></h2><p>Три понятных шага.<br/>Все условия — перед вами.</p><small>Предварительный расчёт не фиксирует курс сделки.</small></div>
      <ol className="pl-steps"><li><span>1</span><div><h3>Рассчитайте</h3><p>Курс, сети, комиссии и итог — в калькуляторе.</p></div></li><li><span>2</span><div><h3>Подтвердите личность</h3><p>Войдите в аккаунт и пройдите проверку.</p></div></li><li><span>3</span><div><h3>Оформите обмен</h3><p>Следуйте инструкциям в заявке.</p></div></li></ol>
    </section>

    <section className="pl-wrap pl-directions" id="directions" aria-labelledby="directions-title">
      <div className="pl-center-heading"><h2 id="directions-title">Один сервис.<br/>Разные возможности.</h2><p>Криптовалюта и рубли. В нужном вам направлении.</p></div>
      <div className="pl-bank-trust-grid">
        <article className="pl-bank-card">
          <div className="pl-bank-brand"><img src="/assets/brands/sbp-official.svg" alt="Система быстрых платежей — СБП" width="145" height="70" loading="lazy"/><span>Рубли через СБП</span></div>
          <h3>Зачисление по СБП</h3>
          <div className="pl-bank-speed"><strong>10</strong><span>секунд<small>Целевой срок зачисления</small></span></div>
          <div className="pl-bank-phone-scene" aria-label="Иллюстрация демонстрационного зачисления через СБП">
            <div className="pl-bank-phone"><div className="pl-bank-phone-island"/><div className="pl-bank-phone-status"><span>9:41</span><span>••• ▰</span></div>
              <div className="pl-bank-phone-brand"><img src="/brand/mark.svg" alt=""/>tochkabit.</div>
              <div className="pl-bank-phone-check"><Check size={29}/></div><strong>Рубли зачислены</strong><p>На ваш счёт через СБП</p>
              <div className="pl-bank-phone-receipt"><img src="/assets/brands/sbp-official-mark.svg" alt=""/><span>Зачисление<small>Демонстрация интерфейса</small></span><Check size={17}/></div>
              <span className="pl-bank-phone-home"/>
            </div>
          </div>
          <p className="pl-bank-description">Получайте рубли на свой счёт — без поиска контрагента и P2P-ордеров.</p>
          <a className="pl-button pl-bank-action" href="/sell-usdt">Получить рубли через СБП <ArrowUpRight size={19}/></a>
          <p className="pl-bank-disclosure">10 секунд — целевой срок после подтверждения выплаты. Фактический срок зависит от банка. В демоверсии переводы не выполняются.</p>
        </article>
        <article className="pl-trust-card">
          <span className="pl-trust-eyebrow"><ShieldCheck size={17}/> Принципы безопасности</span>
          <h3>Обмен с вниманием<br/>к безопасности</h3>
          <p className="pl-trust-intro">Персональные данные, проверка личности и происхождение средств.</p>
          <div className="pl-trust-items">{[
            {Icon:FileCheck2,title:'152-ФЗ',label:'Персональные данные',copy:'Политика обработки, цели и условия использования данных.',href:'/#/documents/privacy'},
            {Icon:Fingerprint,title:'KYC/AML',label:'Личность и операции',copy:'Проверка клиента и правила противодействия незаконным операциям.',href:'/#/documents/aml'},
            {Icon:ShieldCheck,title:'Чистая криптовалюта',label:'Происхождение средств',copy:'Концепция KYT-проверки адресов и оценки рисков перед обменом.',href:'/#/documents/kyc-kyt'},
          ].map(({Icon,title,label,copy,href})=><a href={href} className="pl-trust-item" key={title}><span className="pl-trust-item-icon"><Icon size={24} strokeWidth={1.5}/></span><div><span>{label}</span><h4>{title}</h4><p>{copy}</p></div><ArrowUpRight size={17}/></a>)}</div>
          <a className="pl-text-link pl-trust-action" href="/#/documents/kyc-kyt">Как устроены проверки <ArrowUpRight size={19}/></a>
          <p className="pl-bank-disclosure">Концепция рабочей версии. Документы — проекты; реальные KYC/AML/KYT-проверки в демо не выполняются.</p>
        </article>
      </div>
    </section>

    <section className="pl-wrap pl-scenarios" aria-labelledby="scenario-title">
      <div className="pl-center-heading"><h2 id="scenario-title">Просто удобный<br/><span>криптообмен.</span></h2><p>Выберите, что хотите сделать.</p></div>
      <div className="pl-scenario-tabs" role="group" aria-label="Сценарий обмена">{([['buy','Купить'],['sell','Продать'],['crypto','Обменять']] as const).map(([value,label])=><button type="button" key={value} aria-pressed={scenario===value} aria-controls="scenario-content" onClick={()=>setScenario(value)}>{label}</button>)}</div>
      <div className="pl-scenario-stage" id="scenario-content"><div className="pl-scenario-copy" aria-live="polite"><h3>{scenarioText[0]}</h3><p>{scenarioText[1]}</p><a className="pl-button" href={scenarioText[2]}>Перейти к расчёту</a></div><div className="pl-device-scene" aria-label="Иллюстрация интерфейса обмена"><div className="pl-device"><div className="pl-device-island"/><div className="pl-device-brand"><img src="/brand/mark.svg" alt=""/>tochkabit.</div><span className="pl-device-label">ВАШЕ НАПРАВЛЕНИЕ</span><div className="pl-device-currencies"><AssetIcon code={scenario==='sell'?'usdt':'btc'}/><span>{scenario==='sell'?'USDT':'BTC'}</span><span>↔</span><span>{scenario==='crypto'?'USDT':'RUB'}</span></div><div className="pl-device-rows"><div><span>Комиссия сервиса</span><b>{fee}%</b></div><div><span>Условия обмена</span><b>До заявки</b></div><div><span>Сеть</span><b>Выбираете вы</b></div></div><div className="pl-device-action">Рассчитать обмен</div><small>Иллюстрация интерфейса</small></div></div></div>
    </section>

    <section className="pl-wrap pl-network-section" id="networks" aria-labelledby="network-title"><div><span className="pl-eyebrow">ВАЖНЫЕ ДЕТАЛИ</span><h2 id="network-title">Одна валюта.<br/><span>Разные сети.</span></h2><p>Для каждой стороны обмена выбирайте сеть соответствующего кошелька. Проверьте её до перевода.</p></div><div className="pl-network-guide"><div className="pl-network-tabs" role="group" aria-label="Выбор сети">{networks.map(item=><button type="button" key={item.name} aria-pressed={network.name===item.name} aria-controls="network-guide" onClick={()=>setNetwork(item)}>{item.name}</button>)}</div><div id="network-guide" role="region" aria-live="polite" aria-label="Справочник сетей"><AssetIcon code={network.coin}/><h3>{network.name}</h3><p>{network.description}</p><span className="pl-guide-note"><Check size={17}/>Сверьте сеть в вашем кошельке</span></div></div></section>

    <section className="pl-wrap pl-transparency" aria-labelledby="transparency-title"><div className="pl-center-heading"><h2 id="transparency-title">Понятно<br/><span>на каждом этапе.</span></h2></div><div className="pl-document-grid">{[
      {Icon:Coins,title:'Курс и комиссии',text:'Смотрите итоговую сумму, сетевую комиссию и лимиты до продолжения.',href:'#exchange'},
      {Icon:Fingerprint,title:'Проверка личности',text:'Узнайте, какие данные нужны для оформления первой заявки.',href:'/#/documents/kyc-kyt'},
      {Icon:ShieldCheck,title:'Правила сервиса',text:'Условия обмена, права сторон и важная информация.',href:'/#/documents/terms'},
      {Icon:Wallet,title:'Есть вопрос?',text:'Уточните условия обмена или обратитесь по своей заявке.',href:'/#/contacts'},
    ].map(({Icon,title,text,href})=><a href={href} key={title}><Icon size={30} strokeWidth={1.3}/><h3>{title}</h3><p>{text}</p><ChevronRight size={23}/></a>)}</div></section>

    <section className="pl-support-band" aria-labelledby="support-title"><div className="pl-wrap pl-support-inner"><div className="pl-support-symbol" aria-hidden="true"><img src="/brand/mark.svg" alt=""/></div><div><h2 id="support-title">Мы рядом.<br/>В каждой точке.</h2><p>От первого вопроса до деталей вашей заявки.</p><a className="pl-button pl-button-white" href="/#/contacts">Связаться с поддержкой</a></div></div></section>
    <section className="pl-wrap pl-business"><span className="pl-eyebrow">ДЛЯ БИЗНЕСА</span><h2>Международные расчёты.<br/><span>С человеческим подходом.</span></h2><p>Расскажите о стране, валюте и сумме платежа.<br/>Обсудите условия с менеджером.</p><a className="pl-text-link" href="/ved">Подробнее о ВЭД <ArrowUpRight size={20}/></a></section>
    <NewsSection/>
    <section className="pl-wrap pl-faq" id="faq" aria-labelledby="faq-title"><h2 id="faq-title">Остались вопросы?</h2><div>{faq.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div><a className="pl-text-link" href="/#/contacts">Напишите нам <ArrowUpRight size={20}/></a></section>
  </main>;
}
