import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Check,ShieldCheck,Smartphone,ScanFace,ScanLine,Clock3,RotateCcw,LockKeyhole,UserRound} from 'lucide-react';
import {getDemoVerification,setDemoVerification} from '../demo-verification';
import type {useAccountVerification} from '../hooks/useAccountVerification';
import './DemoCabinet.css';

type VerificationState=ReturnType<typeof useAccountVerification>;
type Step='intro'|'phone'|'document'|'selfie'|'review'|'success'|'retry';
const steps=['Телефон','Документ','Селфи'];
export function VerificationCard({verification}:{verification:VerificationState}) {
 const status=verification.data?.status;
 const done=status==='approved';
 return <section className="account-verification-card" aria-labelledby="account-verification-title">
  <span className="account-verification-icon"><ShieldCheck size={27}/></span>
  <div><h2 id="account-verification-title">{done?'Всё готово к обмену':status==='pending'?'Проверяем документы':'Один раз — перед первым обменом'}</h2><p>{done?'Вы прошли демонстрационный сценарий. Реальная проверка личности не выполнялась.':status==='pending'?'Демонстрационный статус. Можно посмотреть результат в разделе верификации.':'Телефон, документ и селфи. Подскажем, что делать на каждом шаге.'}</p><span className="demo-label">{done?'Демо · пройдена':status==='retry'?'Демо · нужно новое фото':'Демонстрационная проверка'}</span></div>
  <a className="button button-primary" href="#/account/verification">{done?'Открыть результат':status==='retry'?'Исправить фото':status==='pending'?'Открыть статус':'Начать проверку'}<ArrowRight size={17}/></a>
 </section>;
}
export function AccountVerification({onComplete,flowMode=false,demoFlowId}:{verification?:VerificationState;onComplete?:()=>void;flowMode?:boolean;demoFlowId?:string}) {
 const initial=getDemoVerification().status;
 let restored:{step?:Step;documentReady?:boolean;selfieReady?:boolean;replaceOnly?:boolean}={};
 try{if(demoFlowId){const saved=JSON.parse(sessionStorage.getItem(`tochkabit:flow-kyc:${demoFlowId}`)||'null');if(saved&&['intro','phone','document','selfie','review','success','retry'].includes(saved.step))restored=saved;}}catch{/* Demo state only. */}
 const requested=new URLSearchParams(window.location.hash.split('?')[1]||'').get('demo');
 const startingStep:Step=flowMode?(restored.step||'intro'):requested==='retry'?'retry':requested==='document'?'document':requested==='intro'?'intro':initial==='approved'?'success':initial==='pending'?'review':initial==='retry'?'retry':'intro';
 const [step,setStep]=useState<Step>(startingStep);
 const [documentReady,setDocumentReady]=useState(restored.documentReady===true);
 const [selfieReady,setSelfieReady]=useState(restored.selfieReady===true);
 const [replaceOnly,setReplaceOnly]=useState(restored.replaceOnly===true||startingStep==='retry');
 useEffect(()=>{if(!demoFlowId)return;try{sessionStorage.setItem(`tochkabit:flow-kyc:${demoFlowId}`,JSON.stringify({step,documentReady,selfieReady,replaceOnly}));}catch{/* Optional local-only state. */}},[demoFlowId,step,documentReady,selfieReady,replaceOnly]);
 const title=useRef<HTMLHeadingElement>(null);
 const first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return;}title.current?.focus();},[step]);
 const index=step==='phone'?0:step==='document'||step==='retry'?1:step==='selfie'?2:3;
 const transition=(next:Step)=>{setStep(next);if(next==='review')setDemoVerification('pending');if(next==='success')setDemoVerification('approved');if(next==='retry'){setReplaceOnly(true);setDemoVerification('retry');}};
 const reset=()=>{setDemoVerification('required');setDocumentReady(false);setSelfieReady(false);setReplaceOnly(false);setStep('intro');};
 const back=()=>setStep(step==='phone'?'intro':step==='document'?(replaceOnly?'retry':'phone'):'document');
 const heading=({intro:'Подтвердите личность',phone:'Ваш номер телефона',document:'Фото документа',selfie:'Теперь — селфи',review:'Документы на проверке',success:'Вы готовы к обмену',retry:'Переснимите фото документа'} as const)[step];
 return <section className="demo-kyc" aria-labelledby="demo-kyc-title">
  <div className="demo-kyc-topline"><span><ShieldCheck size={16}/> Проверка личности</span><span className="demo-label">Демо</span></div>
  {step!=='intro'&&<ol className="demo-kyc-progress" aria-label="Этапы верификации">{steps.map((label,i)=><li key={label} className={i<index?'done':i===index?'active':''} aria-current={i===index?'step':undefined}><span>{i<index?<Check size={14}/>:i+1}</span>{label}</li>)}</ol>}
  <div className="demo-kyc-content">
   {['review','success','retry'].includes(step)&&<span className={`demo-kyc-result-icon ${step}`}>{step==='success'?<Check size={36}/>:step==='review'?<Clock3 size={36}/>:<ScanLine size={36}/>}</span>}
   <h2 id="demo-kyc-title" ref={title} tabIndex={-1}>{heading}</h2>
   {step==='intro'?<>
    <p className="demo-kyc-lead">Нужна перед первым обменом. Подготовьте документ — дальше проведём вас по шагам.</p>
    <div className="demo-kyc-checklist">{[[Smartphone,'Телефон','Номер для обмена через СБП'],[ScanLine,'Документ','Фото разворота без бликов'],[ScanFace,'Селфи','Лицо в кадре при хорошем свете']].map(([Icon,label,copy])=>{const I=Icon as typeof Smartphone;return <div key={String(label)}><span><I size={23}/></span><div><strong>{String(label)}</strong><p>{String(copy)}</p></div><Check size={17}/></div>;})}</div>
    <div className="demo-kyc-privacy"><LockKeyhole size={19}/><p>В этом прототипе используем готовые образцы. Телефон, документы и доступ к камере не нужны.</p></div>
    <button className="button button-primary" onClick={()=>transition('phone')}>Начать проверку<ArrowRight size={18}/></button>
   </>:step==='phone'?<>
    <p className="demo-kyc-lead">Для обмена нужен номер, который принадлежит вам. На нём должны быть подключены переводы через СБП.</p>
    <label className="demo-phone-field">Номер телефона<input readOnly value="+7 (000) 000-00-00" aria-describedby="demo-phone-note"/></label>
    <p id="demo-phone-note" className="demo-kyc-note">Тестовый номер уже подставлен. Вводить настоящий не нужно.</p>
    <button className="button button-primary" onClick={()=>transition('document')}>Продолжить<ArrowRight size={18}/></button>
   </>:step==='document'?<>
    <p className="demo-kyc-lead">Поместите разворот с фотографией целиком в кадр. Убедитесь, что текст читается и нет бликов.</p>
    <div className={`demo-document ${documentReady?'ready':''}`} aria-label="Иллюстрация тестового документа"><span className="demo-document-caption">ТЕСТОВЫЙ ОБРАЗЕЦ</span><div className="demo-document-body"><span><UserRound size={40}/></span><div><i/><i/><i/><i/></div></div>{documentReady&&<b><Check size={16}/>Образец выбран</b>}</div>
    <div className="demo-kyc-photo-hints"><span><Check size={14}/>Все края видны</span><span><Check size={14}/>Нет бликов</span><span><Check size={14}/>Текст читается</span></div>
    {documentReady?<button className="button button-primary" onClick={()=>transition(replaceOnly?'review':'selfie')}>{replaceOnly?'Повторить демо-проверку':'Продолжить к селфи'}<ArrowRight size={18}/></button>:<button className="button button-primary" onClick={()=>setDocumentReady(true)}>Использовать тестовое фото<ScanLine size={18}/></button>}
    <p className="demo-kyc-note">Настоящие файлы не загружаются.</p>
   </>:step==='selfie'?<>
    <p className="demo-kyc-lead">Расположите лицо внутри рамки. Снимите тёмные очки и найдите место с ровным освещением.</p>
    <div className={`demo-face-frame ${selfieReady?'ready':''}`} aria-label="Иллюстрация тестового селфи"><div><UserRound size={88} strokeWidth={1}/></div>{selfieReady&&<span><Check size={17}/>Образец готов</span>}</div>
    {selfieReady?<button className="button button-primary" onClick={()=>transition('review')}>Отправить на демо-проверку<ArrowRight size={18}/></button>:<button className="button button-primary" onClick={()=>setSelfieReady(true)}>Использовать тестовое селфи<ScanFace size={18}/></button>}
    <p className="demo-kyc-note">Камера не включается. Используется иллюстрация.</p>
   </>:step==='review'?<>
    <p className="demo-kyc-lead">Все этапы пройдены. В рабочем сервисе здесь появится результат проверки — повторно загружать данные не нужно.</p>
    <div className="demo-kyc-collected">{steps.map(label=><span key={label}><Check size={16}/>{label}</span>)}</div>
    <p className="demo-kyc-note">Сейчас это демонстрация: выберите результат, который хотите посмотреть.</p>
    <button className="button button-primary" onClick={()=>transition('success')}>Посмотреть успешный результат<ArrowRight size={18}/></button>
    <button className="demo-kyc-text-button" onClick={()=>transition('retry')}>Посмотреть запрос нового фото</button>
   </>:step==='retry'?<>
    <p className="demo-kyc-lead">На фотографии не виден нижний край документа. Снимите разворот целиком при хорошем свете.</p>
    <div className="demo-kyc-privacy"><Check size={20}/><p>Телефон и селфи уже готовы. Нужно заменить только одно фото.</p></div>
    <button className="button button-primary" onClick={()=>{setDocumentReady(false);setStep('document');}}>Заменить фото<ArrowRight size={18}/></button>
   </>:<>
    <p className="demo-kyc-lead">Демонстрационный сценарий завершён. Можно вернуться к выбранному обмену.</p>
    <div className="demo-kyc-privacy"><ShieldCheck size={21}/><p>Это результат просмотра дизайна. Реальная проверка личности не выполнялась.</p></div>
    {onComplete?<button className="button button-primary" onClick={onComplete}>Перейти к оплате<ArrowRight size={18}/></button>:<a className="button button-primary" href="#/account/exchanges">К моим обменам<ArrowRight size={18}/></a>}
   </>}
   {['phone','document','selfie'].includes(step)&&<button className="demo-kyc-text-button" onClick={back}><ArrowLeft size={15}/>Назад</button>}
  </div>
  {!flowMode&&<details className="demo-kyc-preview-controls"><summary>Другие состояния интерфейса</summary><div>{[['intro','Сначала'],['review','На проверке'],['retry','Новое фото'],['success','Успешно']].map(([value,label])=><button key={value} type="button" onClick={()=>value==='intro'?reset():transition(value as Step)}>{value==='intro'&&<RotateCcw size={13}/>} {label}</button>)}</div></details>}
 </section>;
}
