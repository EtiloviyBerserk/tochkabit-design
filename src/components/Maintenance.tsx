import {createContext,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {api} from '../api';
import type {MaintenanceState,MaintenanceSection} from '../maintenance-policy';
import './Maintenance.css';
const Context=createContext<{state:MaintenanceState|null;failed:boolean}>({state:null,failed:false});
export function MaintenanceProvider({children}:{children:ReactNode}){
 const [state,setState]=useState<MaintenanceState|null>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{let active=true,pending=false;const refresh=()=>{if(pending)return;pending=true;void api<MaintenanceState>('/maintenance').then(s=>{if(active){setState(s);setFailed(false);}}).catch(()=>{if(active)setFailed(true);}).finally(()=>{pending=false;});};refresh();const timer=window.setInterval(refresh,15000);window.addEventListener('focus',refresh);window.addEventListener('tochkabit:maintenance',refresh);return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('tochkabit:maintenance',refresh);};},[]);
 return <Context.Provider value={{state,failed}}>{children}</Context.Provider>;
}
export function MaintenanceBoundary({sections,children}:{sections:MaintenanceSection[];children:ReactNode}){
 const {state,failed}=useContext(Context);
 if(!sections.length)return <>{children}</>;
 if(state&&!sections.some(key=>state.sections[key]))return <>{children}</>;
 return <section className="maintenance-notice" role="status" aria-live="polite"><span className="maintenance-mark" aria-hidden="true">💙</span><h2>{state?'Обновляем раздел':failed?'Не удалось открыть раздел':'Открываем раздел…'}</h2><p>{state?state.message:failed?'Проверяем соединение. Попробуйте обновить страницу чуть позже.':'Это займёт всего пару секунд.'}</p>{state&&<small>Раздел откроется автоматически после окончания работ.</small>}<a href="https://t.me/tochkabit_support" target="_blank" rel="noreferrer">Мы рядом в Telegram ↗</a></section>;
}
