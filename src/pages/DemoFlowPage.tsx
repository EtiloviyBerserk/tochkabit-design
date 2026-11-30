import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Check,ShieldCheck,Clock3,Wallet,ScanLine,Smartphone,ArrowUpRight} from 'lucide-react';
import {getDemoFlow,advanceDemoFlow} from '../demo-flow';
import type {DemoFlowStage} from '../demo-flow';
import {AccountVerification} from '../components/AccountVerification';
import {OrderDetails} from '../components/OrderDetails';
import './ExchangePage.css';
import '../components/DemoCabinet.css';
import './DemoFlowPage.css';
export function DemoFlowPage({flowId}:{flowId:string}){
 const [flow,setFlow]=useState(()=>getDemoFlow(flowId));
 const [error,setError]=useState('');
 const title=useRef<HTMLHeadingElement>(null);
 const stage=flow?.stage;
 const move=(next:DemoFlowStage)=>{try{setFlow(advanceDemoFlow(flowId,next));setError('');}catch(e){setError(e instanceof Error?e.message:'Не удалось продолжить сценарий.');}};
 useEffect(()=>{title.current?.focus({preventScroll:true});title.current?.scrollIntoView({block:'start'});if(stage!=='processing')return;const timer=setTimeout(()=>{try{setFlow(advanceDemoFlow(flowId,'done'));}catch(e){setError(e instanceof Error?e.message:'Не удалось завершить тест.');}},2400);return()=>clearTimeout(timer);},[stage,flowId]);
 if(!flow)return <main className="container exchange-page"><h1>Начните тестовый обмен</h1><p>Эта демо-заявка не найдена в текущем браузере. Снова выберите сумму в калькуляторе.</p><a className="button button-primary" href="#exchange">К калькулятору<ArrowRight size={17}/></a></main>;
 const q=flow.order.quote,sbp=q.inputAsset==='RUB';
 const active=stage==='verification'?1:stage==='done'?4:2;
 return <main className="container exchange-page flow-page">
  <a className="exchange-back" href="#/account/exchanges"><ArrowLeft size={16}/>Мои обмены</a>
  <div className="exchange-page-heading"><div><span className="demo-label">Весь путь клиента · демо</span><h1>{stage==='verification'?'Проверка перед обменом':stage==='done'?'Средства зачислены · демо':stage==='processing'?'Зачисляем средства':sbp?'Оплата через СБП':'Отправление криптовалюты'}</h1><p>Заявка {flowId.slice(0,13).toUpperCase()} · Тест без реальных переводов</p></div></div>
  <ol className="exchange-progress" aria-label="Этапы тестового обмена">{['Расчёт','Верификация',sbp?'Оплата СБП':'Перевод','Зачисление'].map((label,i)=><li key={label} className={i<active?'done':i===active?'active':''} aria-current={i===active?'step':undefined}><span>{i<active?<Check size={15}/>:i+1}</span>{label}</li>)}</ol>
  <div className="exchange-layout">
   <div className="flow-main">
    {stage==='verification'?<AccountVerification flowMode demoFlowId={flowId} onComplete={()=>move('payment')}/>:stage==='payment'?<section className="flow-panel">
     <span className="flow-icon"><Smartphone size={31}/></span><h2 ref={title} tabIndex={-1}>{sbp?'Оплатите через СБП':'Отправьте криптовалюту · демо'}</h2><p>{sbp?'Откройте банковское приложение и подтвердите перевод. Здесь можно пройти этот этап в демонстрационном банке.':'В этом направлении вместо СБП отправляется криптовалюта. Ни адрес, ни настоящая транзакция в прототипе не создаются.'}</p>
     <div className="flow-payment-total"><span>К оплате · тест</span><strong>{q.sent} {q.inputAsset}</strong></div>
     <div className="flow-qr-placeholder"><ScanLine size={43} strokeWidth={1.1}/><div><strong>{sbp?'Место для QR-кода СБП':'Место для адреса кошелька'}</strong><span>Макет без платёжных данных. Сканировать и переводить деньги не нужно.</span></div></div>
     <ol className="flow-instructions"><li>Откройте демо-{sbp?'банк':'кошелёк'} кнопкой ниже.</li><li>Проверьте сумму и подтвердите тестовый перевод.</li><li>Вернитесь к заявке — покажем зачисление.</li></ol>
     <button className="button button-primary" onClick={()=>move('bank')}>Открыть демо-{sbp?'банк':'кошелёк'}<ArrowUpRight size={18}/></button><p className="demo-kyc-note">Внешние приложения не открываются. Это часть прототипа.</p>
    </section>:stage==='bank'?<section className="flow-panel flow-bank">
     <div className="flow-bank-header"><span><ShieldCheck size={19}/>{sbp?'Демо-банк':'Демо-кошелёк'}</span><span className="demo-label">Имитация</span></div>
     <h2 ref={title} tabIndex={-1}>Подтверждение {sbp?'оплаты':'перевода'}</h2><p>Так может выглядеть переход к оплате. Денежная операция не выполняется.</p>
     <div className="flow-bank-amount"><span>Сумма</span><strong>{q.sent} {q.inputAsset}</strong><small>{sbp?'Система быстрых платежей':'Сеть '+q.inputNetwork} · демо</small></div>
     <dl className="flow-bank-details"><div><dt>Получатель</dt><dd>TochkaBit · демо</dd></div><div><dt>Назначение</dt><dd>Тестовый обмен</dd></div><div><dt>Списание средств</dt><dd>Не выполняется</dd></div></dl>
     <button className="button button-primary" onClick={()=>move('processing')}>Подтвердить тестовую оплату<Check size={18}/></button><button className="demo-kyc-text-button" onClick={()=>move('payment')}>Отменить и вернуться к заявке</button>
    </section>:stage==='processing'?<section className="flow-panel flow-result" role="status">
     <span className="flow-icon"><Clock3 size={34}/></span><h2 ref={title} tabIndex={-1}>Тестовая оплата подтверждена</h2><p>Имитируем обмен и зачисление {q.outputAsset}. Через несколько секунд появится результат.</p><div className="flow-processing" aria-hidden="true"><i/></div><p className="demo-kyc-note">Это имитация обработки, а не банковская или блокчейн-транзакция.</p>
    </section>:<section className="flow-panel flow-result">
     <span className="flow-icon flow-icon-success"><Check size={36}/></span><h2 ref={title} tabIndex={-1}>Зачисление выполнено · демо</h2><p>Вы прошли полный путь клиента. Тестовая заявка сохранена в истории этого браузера.</p>
     <div className="flow-wallet-credit"><Wallet size={27}/><div><span>{q.outputAsset==='RUB'?'Демо-счёт СБП':'Демо-кошелёк'}</span><strong>+{q.received} {q.outputAsset}</strong><small>{q.outputNetwork||'СБП'} · Имитированное зачисление</small></div><Check size={19}/></div>
     <p className="flow-receipt-note">Реальный баланс не менялся. Деньги не списывались, транзакция в сети не создавалась.</p>
     <a className="button button-primary" href="#/account/history">Открыть историю обменов<ArrowRight size={17}/></a><a className="demo-kyc-text-button" href="#exchange">Новый тестовый обмен</a>
    </section>}
    {error&&<p className="form-error" role="alert">{error}</p>}
   </div>
   <aside className="exchange-summary flow-summary"><h2>Ваш обмен</h2><span>Отправляете</span><strong>{q.sent} {q.inputAsset}</strong><small>{q.inputNetwork||'СБП'}</small><div className="exchange-summary-line"/><span>Получаете после комиссий</span><strong>{q.received} {q.outputAsset}</strong><small>{q.outputNetwork||'СБП'}</small><dl><div><dt>Курс · демо</dt><dd>{q.rate}</dd></div><div><dt>Комиссия сервиса</dt><dd>{q.serviceFee}</dd></div><div><dt>Комиссия сети</dt><dd>{q.networkFee}</dd></div></dl><p>Расчёт сохранён при создании демо-заявки и одинаков на всех этапах. Настоящие реквизиты не используются.</p></aside>
  </div>
  {stage==='done'&&<OrderDetails order={flow.order}/>}
 </main>;
}
