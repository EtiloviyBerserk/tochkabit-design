import { ArrowRight, Menu, Wifi } from "lucide-react";
import { PhoneExchangePreview } from "./PhoneExchangePreview";
import { AssetIcon } from "./AssetIcon";
import { BrandLogo } from "./Brand";
import "./MobileShowcase.css";

export function MobileShowcase() {
  return (
    <section className="container section mobile-showcase" id="mobile" aria-labelledby="mobile-title">
      <div className="section-heading">
        <div>
          <h2 id="mobile-title">Обмен со смартфона</h2>
        </div>

      </div>
      <div className="mobile-bento">
        <div className="mobile-assets bento-tile">
          <h3>Доступные валюты</h3>
          <p>USDT — TRC-20 и ERC-20. BTC, ETH и TON — в своих сетях. Рубли — через СБП.</p>
          <div className="mobile-coins" aria-hidden="true">
            {(["USDT", "BTC", "ETH", "TON"] as const).map((asset) => (
              <AssetIcon key={asset} asset={asset} large className="mobile-coin" />
            ))}
          </div>
          <a className="mobile-card-link" href="#exchange">Выбрать направление <ArrowRight size={17} /></a>
        </div>
        <div className="mobile-device-tile bento-tile">
          <div className="phone-mockup" role="img" aria-label="Стилизованный мокап iPhone 18 Pro с мобильной версией калькулятора tochkabit">
            <span className="phone-side phone-side-left" />
            <span className="phone-side phone-side-right" />
            <div className="phone-screen">
              <div className="phone-status" aria-hidden="true"><span>9:41</span><span><span className="phone-signal"><i /><i /><i /><i /></span><Wifi size={12} strokeWidth={2.5} /><span className="phone-battery" /></span></div>
              <span className="phone-island" aria-hidden="true" />
              <div className="phone-brand" aria-hidden="true"><span className="brand"><BrandLogo /></span><Menu size={16} /></div>
              <div className="phone-page"><PhoneExchangePreview /></div>
              <span className="phone-home" aria-hidden="true" />
            </div>
          </div>
        </div>
        <a className="mobile-sbp bento-tile" href="#exchange">
          <h3>Рубли через СБП</h3>
          <span className="mobile-sbp-label"><img src="/assets/payments/sbp.svg" alt="Логотип СБП" width="72" height="72" loading="lazy" /><span>СБП</span></span>
          <p>Выбирайте рубли для покупки или продажи криптовалюты.</p>
        </a>
        <div className="mobile-profile bento-tile">
          <h3>Перед отправкой</h3>
          <p>Сверьте адрес и сеть с данными заявки. Для TON проверьте, нужен ли получателю комментарий (memo).</p>
          <a className="mobile-card-link" href="#security">О безопасности переводов <ArrowRight size={17} /></a>
        </div>
      </div>
    </section>
  );
}
