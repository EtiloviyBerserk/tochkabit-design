import {MaintenanceBoundary} from './Maintenance';
import { useMarketRates } from "../hooks/useMarketRates";
import { useEffect,useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { ArrowDownUp, ArrowRight, RefreshCw, Info, ShieldCheck, ChevronDown } from "lucide-react";
import { formatUnits, SERVICE_FEE_PERCENT, isAmountInput } from "../exchange";
import { ASSETS, calculatePair, previewPair, limits, pairRate } from "../market";
import type { Asset, PairInput } from "../market";
import type { QuoteInput } from "../types";
import { api,errorMessage } from "../api";
import "./ExchangeCalculator.css";
import { CurrencyPicker } from "./CurrencyPicker";
import { ALL_CURRENCY_CHOICES as CURRENCY_CHOICES } from "../market";
import type { CurrencyChoice } from "../market";

const feeLabel = (value: string) => value.replace(" · демо", "");

function ExchangeCalculatorContent({
  onSaveQuote,
  authenticated,
  verified = false,
  initialDirection,
}: {
  onSaveQuote: (quote: QuoteInput) => Promise<void>;
  authenticated: boolean;
  verified?: boolean;
  initialDirection?: "buy" | "sell" | "crypto";
}) {
  const { market, error: marketError, loading: marketLoading } = useMarketRates();
  const [inputAsset, setInputAsset] = useState<Asset>(initialDirection === "buy" ? "RUB" : "USDT");
  const [outputAsset, setOutputAsset] = useState<Asset>(initialDirection === "buy" ? "USDT" : initialDirection === "crypto" ? "BTC" : "RUB");
  const [inputNetwork, setInputNetwork] = useState<string | null>(initialDirection === "buy" ? null : "TRC20");
  const [outputNetwork, setOutputNetwork] = useState<string | null>(initialDirection === "buy" ? "TRC20" : initialDirection === "crypto" ? "Bitcoin" : null);
  const [amount, setAmount] = useState(initialDirection === "buy" ? "500" : initialDirection === "sell" || initialDirection === "crypto" ? "10" : "1");
  const method = "СБП";
  const fiat = inputAsset === "RUB" || outputAsset === "RUB";
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const requestId = useRef("");
  const [rules,setRules]=useState<{id:string;enabled:number;min_minor:string;max_minor:string}[]>([]);
  useEffect(()=>{let active=true;const refresh=()=>{void api<{items:typeof rules}>("/directions").then(data=>{if(active)setRules(data.items);}).catch(()=>{});};refresh();window.addEventListener("focus",refresh);return()=>{active=false;window.removeEventListener("focus",refresh);};},[]);
  const rule=rules.find(row=>row.id===`${inputAsset}:${inputNetwork||'SBP'}>${outputAsset}:${outputNetwork||'SBP'}`);

  const input: PairInput = {
    inputAsset,
    outputAsset,
    inputNetwork,
    outputNetwork,
    amount,
    method: fiat ? method : "Криптоперевод",
  };
  let quote: ReturnType<typeof calculatePair> | null = null;
  let error = "";
  try {
    if (!market) throw Error(marketError || "Загружаем курс Rapira…");
    quote = calculatePair(input, market);
  } catch (err) {
    error = amount.trim() ? errorMessage(err) : "Укажите сумму обмена.";
  }
  let preview = quote;
  if (!preview) {
    try { if (market) preview = previewPair(input, market); } catch { /* Invalid amounts have no preview. */ }
  }
  let rateText = "—";
  if (market) { try { rateText = pairRate(inputAsset,outputAsset,market); } catch { /* Unsupported pair stays unavailable. */ } }
  const result = preview
    ? formatUnits(preview.output, ASSETS[outputAsset].decimals, outputAsset === "USDT" ? 2 : ASSETS[outputAsset].decimals)
    : "—";
  const range = rule?{min:BigInt(rule.min_minor),max:BigInt(rule.max_minor)}:limits(inputAsset);
  const unavailable=rule?.enabled===0;
  if(unavailable)error="Направление временно недоступно. Выберите другую пару.";
  if(rule&&quote&&(quote.amount<range.min||quote.amount>range.max))error=`Действующий диапазон: от ${formatUnits(range.min,ASSETS[inputAsset].decimals)} до ${formatUnits(range.max,ASSETS[inputAsset].decimals)} ${inputAsset}.`;

  const inputChoice = CURRENCY_CHOICES.find(
    (c) => c.asset === inputAsset && c.network === inputNetwork,
  )!;
  const outputChoice = CURRENCY_CHOICES.find(
    (c) => c.asset === outputAsset && c.network === outputNetwork,
  )!;
  const chooseInput = (choice: CurrencyChoice) => {
    if (choice.asset !== inputAsset) setAmount(ASSETS[choice.asset].example);
    setInputAsset(choice.asset);
    setInputNetwork(choice.network);
    setTouched(false);
  };
  const chooseOutput = (choice: CurrencyChoice) => {
    setOutputAsset(choice.asset);
    setOutputNetwork(choice.network);
    setTouched(false);
  };
  const swap = () => {
    setInputAsset(outputAsset);
    setOutputAsset(inputAsset);
    setInputNetwork(outputNetwork);
    setOutputNetwork(inputNetwork);
    setAmount(ASSETS[outputAsset].example);
    setTouched(false);
  };
  const mode = inputAsset === "RUB" ? "buy" : outputAsset === "RUB" ? "sell" : "crypto";
  const selectMode = (next: "buy" | "sell" | "crypto") => {
    if (next === mode) return;
    setInputAsset(next === "buy" ? "RUB" : "USDT");
    setInputNetwork(next === "buy" ? null : "TRC20");
    setOutputAsset(next === "buy" ? "USDT" : next === "sell" ? "RUB" : "BTC");
    setOutputNetwork(next === "buy" ? "TRC20" : next === "sell" ? null : "Bitcoin");
    setAmount(next === "buy" ? "500" : "10");
    setTouched(false);
    setSaveError("");
  };
  const retryRates = () => window.dispatchEvent(new Event("tochkabit:refresh-rates"));
  const validationError = touched && market ? error : "";
  const rangeText = `${formatUnits(range.min, ASSETS[inputAsset].decimals)}–${formatUnits(range.max, ASSETS[inputAsset].decimals)} ${inputAsset}`;
  const networkFeeText = outputAsset === "RUB"
    ? "В кошельке отправителя"
    : (quote ? feeLabel(quote.networkFeeText) : null) || `${formatUnits(ASSETS[outputAsset].networks[outputNetwork!], ASSETS[outputAsset].decimals)} ${outputAsset}`;
  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving) return;
    setTouched(true);
    if (error || !quote) {
      document.getElementById("exchange-amount")?.focus();
      return;
    }
    requestId.current = crypto.randomUUID();
    setSaveError("");
    void save();
  };
  const save = async () => {
    if (!quote || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      await onSaveQuote({ ...input, requestId: requestId.current });
    } catch (err) {
      setSaveError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="exchange-card clean-exchange" id="exchange" aria-labelledby="exchange-title">
      <div className="exchange-card-heading"><div><span className="exchange-brand"><img src="/brand/mark.svg" alt="" width="24" height="24"/>tochkabit<span>.</span></span><h2 id="exchange-title">Обмен криптовалюты</h2><span className="design-demo-badge">ДЕМО-РАСЧЁТ</span></div></div>
      <div className="exchange-mode-tabs" role="group" aria-label="Тип обмена">{([
        ["buy", "Купить"], ["sell", "Продать"], ["crypto", "Крипта ↔ крипта"],
      ] as const).map(([value,label])=><button type="button" key={value} aria-pressed={mode===value} onClick={()=>selectMode(value)}>{label}</button>)}</div>
      <form onSubmit={submit} noValidate>
        <div className="exchange-amounts">
          <div className="exchange-field exchange-send">
            <div className="exchange-field-top"><label htmlFor="exchange-amount">Отправляете</label><CurrencyPicker label="Валюта отправления" value={inputChoice} excluded={outputChoice} onChange={chooseInput}/></div>
            <div className="exchange-value"><input id="exchange-amount" value={amount} onChange={e=>{const value=e.target.value;if(!isAmountInput(value)||(inputAsset==="USDT"&&(value.split(/[.,]/)[1]?.length||0)>2))return;setAmount(value);setTouched(true);}} onBlur={()=>setTouched(true)} inputMode="decimal" maxLength={24} autoComplete="off" aria-invalid={Boolean(validationError)} aria-describedby="exchange-error exchange-limits"/></div>
            <p className="exchange-limits" id="exchange-limits">Лимиты: {rangeText}</p>
          </div>
          <div className="exchange-switch"><button type="button" aria-label="Поменять направление обмена" onClick={swap}><ArrowDownUp size={19}/></button></div>
          <div className="exchange-field exchange-receive">
            <div className="exchange-field-top"><span className="field-label" id="exchange-result-label">Получаете</span><CurrencyPicker label="Валюта получения" value={outputChoice} excluded={inputChoice} onChange={chooseOutput}/></div>
            <div className="exchange-value"><output htmlFor="exchange-amount" aria-labelledby="exchange-result-label" className={result.replace(/\s/g, "").length>9?"long-result":""}>{result}</output></div>
            <p className="exchange-result-hint">{outputAsset!=="RUB"?"После комиссии сети получения":"Рубли через СБП"}</p>
          </div>
        </div>
        <div className="exchange-error" id="exchange-error" aria-live="polite">{validationError||saveError}{validationError&&preview&&preview.amount<range.min&&<button type="button" className="exchange-use-minimum" onClick={()=>setAmount(formatUnits(range.min,ASSETS[inputAsset].decimals).replace(/\s/g,""))}>Указать минимум</button>}</div>
        {!market&&<div className={`exchange-market-status${marketError?" has-error":""}`} role="status"><Info size={16}/><div><strong>{marketError&&!marketLoading?"Курс временно недоступен":"Получаем актуальный курс…"}</strong><span>{marketError&&!marketLoading?"Повторите расчёт, чтобы увидеть сумму к получению.":"Сумма появится после загрузки котировки."}</span></div>{marketError&&<button type="button" onClick={retryRates} disabled={marketLoading} aria-label={marketLoading?"Обновляем курс":"Обновить курс"}><RefreshCw size={16}/></button>}</div>}
        {unavailable&&<p className="exchange-unavailable" role="status">Направление временно недоступно. Выберите другую пару.</p>}
        <dl className="exchange-fees"><div className="exchange-summary-rate"><dt>Курс</dt><dd>{rateText}</dd></div><div><dt>Комиссия сервиса</dt><dd>{SERVICE_FEE_PERCENT.toLocaleString("ru-RU")}%{preview?` · ${preview.serviceFeeText}`:""}</dd></div><div><dt>{outputAsset==="RUB"?"Комиссия отправки":"Комиссия сети получения"}</dt><dd>{networkFeeText}</dd></div></dl>
        <details className="exchange-calculation-details"><summary>О расчёте и комиссиях <ChevronDown size={14}/></summary><div><p className="exchange-network-note">{inputAsset==="RUB"?"Комиссия сети получения учтена в итоге.":outputAsset==="RUB"?"Комиссия отправки зависит от токена и сети. Точную сумму покажет кошелёк перед переводом.":"Комиссия отправки оплачивается в кошельке. Комиссия получения учтена в итоге."}</p><p>Демонстрационные курсы для проверки дизайна. Предварительный расчёт не фиксирует курс сделки.</p></div></details>
        <button type="submit" className="button button-primary exchange-submit" disabled={saving||unavailable||!market}>{saving?"Продолжаем…":"Продолжить"}<ArrowRight size={18}/></button>
        <p className="exchange-next-step"><ShieldCheck size={13}/><span>{authenticated?verified?"Далее — подтверждение обмена. Аккаунт верифицирован.":"Далее — подтверждение обмена и проверка личности.":"Далее — вход и проверка личности. Сумма и валюты сохранятся."}</span></p>
      </form>
    </section>
  );
}

export function ExchangeCalculator(props:Parameters<typeof ExchangeCalculatorContent>[0]){return <MaintenanceBoundary sections={["exchange"]}><ExchangeCalculatorContent {...props}/></MaintenanceBoundary>;}
