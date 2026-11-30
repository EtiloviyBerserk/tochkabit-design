import {useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,Check,Clock3,ShieldCheck,ScanLine,ArrowLeftRight,CircleCheck,CircleAlert} from 'lucide-react';
import {api,errorMessage} from '../api';
import {demoOrders} from '../demo-orders';
import {exchangeStatus} from '../exchange-flow';
import type {ExchangeOrder} from '../exchange-flow';
import {OrderDetails} from '../components/OrderDetails';
import './ExchangePage.css';
import '../components/DemoCabinet.css';
const content={
 verification_required:{icon:ShieldCheck,title:'Подтвердите личность',copy:'Перед первым обменом нужно пройти проверку. Мы проведём вас по трём коротким этапам: телефон, документ и селфи.',action:'Пройти верификацию'},
 verification_in_progress:{icon:ScanLine,title:'Продолжите проверку',copy:'Вы уже начали верификацию. Продолжите с текущего этапа — вводить всё заново не нужно.',action:'Продолжить проверку'},
 under_review:{icon:Clock3,title:'Документы на проверке',copy:'Документы получены. Дождитесь результата проверки. Вы можете вернуться в кабинет — заявка останется в списке.',action:'Мои обмены'},
 verification_rejected:{icon:ScanLine,title:'Нужно новое фото',copy:'На фото не виден нижний край документа. Переснимите разворот целиком. Телефон и селфи повторять не нужно.',action:'Исправить фото'},
 verification_declined:{icon:CircleAlert,title:'Проверка не пройдена',copy:'Продолжить обмен пока нельзя. Уточните причину и дальнейшие шаги у поддержки — номер заявки поможет найти ваш обмен.',action:'Связаться с поддержкой'},
 awaiting_payment:{icon:Clock3,title:'Ожидаем ваш перевод',copy:'В рабочем сервисе на этом этапе появятся реквизиты и инструкция по оплате. В демонстрации переводить деньги не нужно.',action:'Мои обмены'},
 processing:{icon:ArrowLeftRight,title:'Выполняем обмен',copy:'В этом примере перевод уже получен, обмен обрабатывается. Ничего дополнительно отправлять не нужно.',action:'Мои обмены'},
 completed:{icon:CircleCheck,title:'Обмен завершён',copy:'Так выглядит успешно выполненная заявка. Суммы, комиссии и история этапов остаются в её деталях.',action:'Новый обмен'},
};
export function ExchangePage({orderId}:{orderId:string}) {
 const [order,setOrder]=useState<ExchangeOrder|null>(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;void api<{order:ExchangeOrder}>(`/exchanges/${orderId}`).then(result=>{if(active){setOrder(result.order);setError('');}}).catch(failure=>{if(active)setError(errorMessage(failure));});return()=>{active=false;};},[orderId]);
 if(!order)return <main className="container exchange-page"><h1>{error?'Заявка не найдена':'Открываем обмен…'}</h1>{error&&<><p role="alert">{error}</p><a className="button button-primary" href="#/account/exchanges">К списку обменов</a></>}</main>;
 const q=order.quote,c=content[order.status],Icon=c.icon;
 const verification=['verification_required','verification_in_progress','verification_rejected'].includes(order.status);
 const target=verification?`#/account/verification?demo=${order.status==='verification_rejected'?'retry':order.status==='verification_in_progress'?'document':'intro'}`:order.status==='verification_declined'?'#/account/support':order.status==='completed'?'#exchange':'#/account/exchanges';
 const active=order.status==='completed'?4:['processing','awaiting_payment'].includes(order.status)?2:1;
 return <main className="container exchange-page demo-order-page">
  <a className="exchange-back" href="#/account/exchanges"><ArrowLeft size={16}/>Мои обмены</a>
  <div className="exchange-page-heading"><div><span className="demo-label">Демонстрационная заявка</span><h1>Обмен № {order.id}</h1><p>{q.inputAsset} → {q.outputAsset} · {q.inputNetwork||'СБП'} / {q.outputNetwork||'СБП'}</p></div><span className={`exchange-status status-${order.status}`}>{exchangeStatus[order.status]}</span></div>
  <ol className="exchange-progress" aria-label="Этапы обмена">{['Заявка','Проверка','Перевод','Готово'].map((label,index)=><li key={label} className={index<active?'done':index===active?'active':''} aria-current={index===active?'step':undefined}><span>{index<active?<Check size={15}/>:index+1}</span>{label}</li>)}</ol>
  <div className="exchange-layout">
   <section className={`demo-order-state state-${order.status}`}>
    <span className="demo-order-state-icon"><Icon size={34} strokeWidth={1.5}/></span>
    <h2>{c.title}</h2><p>{c.copy}</p>
    {order.status==='completed'&&<div className="demo-order-delivered"><span>Получено в примере</span><strong>{q.received} {q.outputAsset}</strong><small>{q.outputNetwork||'Через СБП'}</small></div>}
    {order.status==='under_review'&&<div className="demo-kyc-collected">{['Телефон','Документ','Селфи'].map(label=><span key={label}><Check size={16}/>{label}</span>)}</div>}
    <a className="button button-primary" href={target}>{c.action}<ArrowRight size={17}/></a>
    <small className="demo-order-disclaimer">Тестовые данные · Платежи и проверка документов отключены</small>
   </section>
   <aside className="exchange-summary"><h2>Условия обмена</h2><span>Отправляете</span><strong>{q.sent} {q.inputAsset}</strong><small>{q.inputNetwork||'Через СБП'}</small><div className="exchange-summary-line"/><span>Получаете</span><strong>{q.received} {q.outputAsset}</strong><small>{q.outputNetwork||'Через СБП'}</small><dl><div><dt>Курс</dt><dd>{q.rate}</dd></div><div><dt>Комиссия сервиса</dt><dd>{q.serviceFee}</dd></div><div><dt>Комиссия сети</dt><dd>{q.networkFee}</dd></div></dl><p>Суммы приведены для просмотра дизайна. Настоящие реквизиты и переводы не используются.</p></aside>
  </div>
  <OrderDetails order={order}/>
  <details className="demo-order-examples"><summary>Посмотреть другие статусы заявки</summary><nav aria-label="Демонстрационные заявки">{demoOrders.map(item=><a href={`#/exchange/${item.id}`} key={item.id} aria-current={item.id===order.id?'page':undefined}>{exchangeStatus[item.status]}<ArrowRight size={14}/></a>)}</nav></details>
 </main>;
}
