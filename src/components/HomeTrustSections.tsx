import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SUPPORT } from "../support";
import { SERVICE_FEE_PERCENT } from "../exchange";
import "./HomeTrustSections.css";

export function HomeBenefits() {
  return <section className="container section home-benefits" id="advantages" aria-labelledby="advantages-title">
    <h2 id="advantages-title">Преимущества</h2>
    <div className="benefits-layout">
      <div className="benefit-fee"><span>Комиссия сервиса</span><strong>{SERVICE_FEE_PERCENT.toLocaleString("ru-RU")}<span>%</span></strong><p>Оплачиваете только комиссию сети. Сервис не удерживает дополнительную комиссию за обмен.</p><a href="#exchange">Проверить условия <ArrowRight size={17} /></a></div>
      <div className="benefits-list">
        <article><h3>Легальный обмен</h3><p>Работаем напрямую с банками. Покупка и продажа криптовалюты за рубли через СБП.</p></article>
        <article><h3>Прозрачные условия</h3><p>Без скрытых комиссий. Комиссии сервиса и сети указаны отдельно, а итоговая сумма видна до создания заявки.</p></article>
        <article><h3>Поддержка 24/7</h3><p>На связи круглосуточно. Поможем с выбором сети, условиями обмена и вопросами по вашей заявке.</p></article>
      </div>
    </div>
  </section>;
}

export function WhyTochkabit() {
  return <section className="container section why-tochkabit" id="why-us" aria-labelledby="why-us-title">
    <div className="why-intro"><h2 id="why-us-title">Почему <br />tochkabit</h2><p>Обмен начинается с понятных условий. А после создания заявки у вас остаются её номер, детали и способ связаться с поддержкой.</p><a className="text-link" href="#/about">Подробнее о сервисе <ArrowUpRight size={17} /></a></div>
    <div className="why-principles">
      <article><h3>Проверяйте до подтверждения</h3><p>Направление, сеть и комиссии собраны в калькуляторе. Перед созданием заявки можно ещё раз посмотреть все детали.</p><a href="#/documents/terms">Правила сервиса <ArrowUpRight size={15} /></a></article>
      <article><h3>Контролируйте доступ</h3><p>В настройках безопасности видны активные сеансы. Можно завершить вход с другого устройства и сменить пароль.</p><a href="#/account/security">Настройки безопасности <ArrowUpRight size={15} /></a></article>
      <article><h3>Знайте, куда обратиться</h3><p>Контакты поддержки и официальный канал опубликованы в разделе «Контакты». Для вопроса по обмену достаточно номера заявки.</p><a href="#/contacts">Контакты и поддержка <ArrowUpRight size={15} /></a></article>
    </div>
  </section>;
}

const reviewExamples = [
  { title: "Покупка USDT", text: "Понравилось, что сеть выбирается прямо рядом с валютой. До создания заявки видно, сколько получится после комиссии, — не нужно считать отдельно." },
  { title: "Личный кабинет", text: "Закрыл страницу, потом снова вошёл — заявка осталась в кабинете. Условия и номер под рукой, а из карточки можно сразу перейти к вопросу в поддержку." },
  { title: "Заявка на ВЭД", text: "В форме указал страну, валюту и сумму, оставил Telegram. Не пришлось сначала переписываться, чтобы объяснить основные детали задачи." },
];
export function HomeReviews() {
  return <section className="container section home-reviews" id="reviews" aria-labelledby="reviews-title">
    <div className="reviews-heading"><h2 id="reviews-title">Отзывы</h2><a className="text-link" href={SUPPORT.url} target="_blank" rel="noreferrer">Поделиться впечатлениями <ArrowUpRight size={17} /></a></div>
    <p className="reviews-editorial-note">Пока здесь примеры оформления отзывов. Реальные отзывы клиентов добавим после публикации.</p>
    <div className="reviews-grid">{reviewExamples.map(review => <figure className="review-example" key={review.title}><figcaption><span>Пример отзыва</span><h3>{review.title}</h3></figcaption><blockquote><p>«{review.text}»</p></blockquote></figure>)}</div>
    <p className="reviews-invitation">Уже знакомы с сервисом? Расскажите, что было удобно и что стоит улучшить. Не указывайте в отзыве платёжные реквизиты и личные данные.</p>
  </section>;
}
