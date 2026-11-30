/** Read-only in-browser fixtures. No fetch, cookies, credentials or server writes. */
import { getDemoFlows } from './demo-flow.ts';
import { demoOrders } from './demo-orders.ts';
import { getDemoVerification } from './demo-verification.ts';
import { news } from './news.ts';
import { MAINTENANCE_SECTIONS } from './maintenance-policy.ts';
export class ApiError extends Error {
  status:number;
  code?:string;
  constructor(status:number,message:string,code?:string){super(message);this.status=status;this.code=code;}
}
export async function api<T>(path:string,method='GET',_body?:unknown):Promise<T>{
  if(method!=='GET') throw new ApiError(403,'Это дизайн-превью. Регистрация, отправка заявок и платежи отключены.','DESIGN_PREVIEW');
  let value:unknown;
  if(path==='/maintenance') value={sections:Object.fromEntries(Object.keys(MAINTENANCE_SECTIONS).map(key=>[key,false])),message:'',version:1,updatedAt:null};
  else if(path==='/auth/me') value={user:{id:'demo-design-user',name:'Демо-профиль',email:'design@example.test',createdAt:'2026-11-01T09:00:00.000Z'}};
  else if(path==='/quotes') value={quotes:[]};
  else if(path==='/exchanges') value={orders:[...getDemoFlows().map(flow=>flow.order),...demoOrders]};
  else if(path.startsWith('/exchanges/')) {
    const order=[...getDemoFlows().map(flow=>flow.order),...demoOrders].find(item=>path===`/exchanges/${item.id}`);
    if(!order) throw new ApiError(404,'Демонстрационный обмен не найден.');
    value={order};
  }
  else if(path==='/account/verification') value=getDemoVerification();
  else if(path==='/account/mfa') value={enabled:false,available:false,recoveryCodesRemaining:0};
  else if(path==='/account/security') value={sessions:[],events:[]};
  else if(path==='/account/referrals') value={pendingMinor:'0',activeInvitedCount:0,exchangeCount:0,completedExchangeCount:0,code:'design-demo',alias:null,invitedCount:0,earnedMinor:'0',availableMinor:'0',withdrawalsEnabled:false,withdrawalRequestsEnabled:false,withdrawalRequests:[],currency:'RUB',referralPercent:0,referralBasis:'service_fee'};
  else if(/^\/account\/referrals\/accruals\?page=[1-9]\d*$/.test(path)) value={items:[],total:0,page:1,pageSize:20};
  else if(path==='/directions') value={items:[]};
  else if(path==='/articles') value={items:news};
  else if(path.startsWith('/articles/')) {
    const article=news.find(item=>item.slug===decodeURIComponent(path.slice('/articles/'.length)));
    if(!article) throw new ApiError(404,'Публикация не найдена.');
    value={article};
  }
  else if(path==='/ved/options') value={rates:{date:null,minimums:{USD:'500000',EUR:'500000',CNY:'3500000',AED:'1800000'}}};
  else if(path==='/market/rates') value={
    source:'Demo',updatedAt:new Date().toISOString(),expiresAt:new Date(Date.now()+3600000).toISOString(),
    pairs:[{symbol:'USDT/RUB',bid:'86',ask:'87'},{symbol:'BTC/USDT',bid:'65000',ask:'65100'},{symbol:'ETH/USDT',bid:'3000',ask:'3010'},{symbol:'TON/USDT',bid:'5',ask:'5.05'}],
  };
  else throw new ApiError(403,'Этот раздел требует рабочего сервера и недоступен в дизайн-превью.','DESIGN_PREVIEW');
  return structuredClone(value) as T;
}
export const errorMessage=(error:unknown)=>error instanceof Error?error.message:'Не удалось выполнить действие.';
