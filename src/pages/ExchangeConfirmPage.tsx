import {useMarketRates} from '../hooks/useMarketRates';
import {useState} from 'react';
import {ArrowLeft,ArrowRight,ShieldCheck,Wallet} from 'lucide-react';
import type {QuoteInput,ConfirmedExchangeInput} from '../types';
import {ASSETS,calculatePair} from '../market';
import {formatUnits} from '../exchange';
import {errorMessage} from '../api';
import './ExchangePage.css';
import './ExchangeConfirmPage.css';
export function ExchangeConfirmPage({draft,onConfirm}:{draft:QuoteInput|null;onConfirm:(input:ConfirmedExchangeInput)=>Promise<void>}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const {market,error:marketError}=useMarketRates();
 if(!draft)return <main className="container exchange-page"><h1>Начнём с расчёта</h1><p>Выберите сумму и валюты для тестового обмена.</p><a className="button button-primary" href="#exchange">К калькулятору<ArrowRight size={17}/></a></main>;
 if(!market)return <main className="container exchange-page"><h1>Подтвердите обмен</h1><p role="status">{marketError||'Загружаем демонстрационный курс…'}</p></main>;
 let q;try{q=calculatePair(draft,market);}catch(e){return <main className="container exchange-page"><h1>Проверьте расчёт</h1><p role="alert">{errorMessage(e)}</p><a href="#exchange">К калькулятору</a></main>;}
 return <main className="container exchange-page"><a className="exchange-back" href="#exchange"><ArrowLeft size={16}/>Изменить сумму или направление</a><div className="exchange-page-heading"><div><span className="demo-label">Полный тестовый сценарий</span><h1>Всё верно?</h1><p>Сохраним расчёт и проведём вас по всем этапам обмена.</p></div></div>
 <div className="exchange-confirm-layout"><form className="exchange-confirm-form" onSubmit={async e=>{e.preventDefault();if(busy)return;setBusy(true);setError('');try{await onConfirm({...draft,expectedReceived:q.output.toString()});}catch(failure){setError(errorMessage(failure));}finally{setBusy(false);}}}>
 <h2>Куда зачислить {draft.outputAsset}</h2><p>В прототипе используем готовый тестовый {draft.outputAsset==='RUB'?'счёт':'кошелёк'}. Вводить настоящие реквизиты не нужно.</p>
 <div className="flow-destination"><Wallet size={23}/><div><strong>{draft.outputAsset==='RUB'?'Демо-счёт СБП':'Демо-кошелёк'}</strong><span>{draft.outputNetwork||'СБП'} · Только для просмотра дизайна</span><code>DEMO · НЕ ПЛАТЁЖНЫЙ АДРЕС</code></div></div>
 <div className="demo-kyc-privacy"><ShieldCheck size={20}/><p>Следом — верификация на образцах, имитация оплаты и экран зачисления. Реальных переводов и запросов к банкам не будет.</p></div>
 {error&&<p className="form-error" role="alert">{error}</p>}<button className="button button-primary" disabled={busy}>{busy?'Создаём демо-заявку…':'Начать тестовый обмен'}<ArrowRight size={18}/></button>
 </form><aside className="exchange-confirm-summary"><h2>Ваш обмен</h2><span>Отправляете</span><strong>{formatUnits(q.amount,ASSETS[draft.inputAsset].decimals)} {draft.inputAsset}</strong><small>{draft.inputNetwork||'СБП'}</small><span>Получаете после комиссий</span><strong>{formatUnits(q.output,ASSETS[draft.outputAsset].decimals)} {draft.outputAsset}</strong><small>{draft.outputNetwork||'СБП'}</small><dl><div><dt>Курс · демо</dt><dd>{q.rate}</dd></div><div><dt>Комиссия сервиса</dt><dd>{q.serviceFeeText}</dd></div><div><dt>Комиссия сети</dt><dd>{q.networkFeeText}</dd></div></dl></aside></div></main>;
}
