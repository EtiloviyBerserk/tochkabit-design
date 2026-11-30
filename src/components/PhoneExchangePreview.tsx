import { useMarketRates } from "../hooks/useMarketRates";
import { ArrowDownUp, ArrowRight, ChevronDown } from "lucide-react";
import { AssetIcon } from "./AssetIcon";
import { previewPair } from "../market";
import { formatUnits, SERVICE_FEE_PERCENT, SETTINGS } from "../exchange";

// Read-only miniature; shared quote arithmetic keeps it consistent with the calculator.
export function PhoneExchangePreview() {
  const { market } = useMarketRates();
  const quote = market ? previewPair({ inputAsset: "USDT", outputAsset: "RUB", inputNetwork: "TRC20", outputNetwork: null, amount: "1", method: "СБП" }, market) : null;
  return <div className="phone-calculator" aria-hidden="true">
    <h4>Обменять криптовалюту</h4>
    <div className="phone-fields">
      <div className="phone-field"><span>Отправляете</span><div><strong>1</strong><span className="phone-currency"><AssetIcon asset="USDT" /><span><b>USDT</b><small>TRC-20</small></span><ChevronDown size={9} /></span></div></div>
      <span className="phone-swap"><ArrowDownUp size={13} /></span>
      <div className="phone-field"><span>Получаете</span><div><strong>{quote ? formatUnits(quote.output, 2) : "—"}</strong><span className="phone-currency"><AssetIcon asset="RUB" /><span><b>RUB</b><small>СБП</small></span><ChevronDown size={9} /></span></div></div>
    </div>
    <p className="phone-fee-note">Комиссия отправки зависит от токена и сети. Точную сумму покажет кошелёк перед переводом.</p>
    <div className="phone-rate"><b>{quote?.rate || "Загружаем курс…"}</b><span>Rapira</span></div>
    <dl className="phone-fees"><div><dt>Комиссия сервиса</dt><dd>{SERVICE_FEE_PERCENT.toLocaleString("ru-RU")}% · {quote?.serviceFeeText || "0 RUB"}</dd></div><div><dt>Комиссия сети<br />отправления</dt><dd>Зависит от токена<br />и сети</dd></div></dl>
    <p className="phone-limits">От {formatUnits(SETTINGS.sellMin, 6)} до {formatUnits(SETTINGS.sellMax, 6)} USDT<span>Лимиты обмена</span></p>
    <span className="phone-exchange-action">Обменять <ArrowRight size={12} /></span>
    <p className="phone-next">Далее — создание заявки и проверка личности. Статус обмена появится в кабинете.</p>
  </div>;
}
