/** Read-only in-browser fixtures. No fetch, cookies, credentials or server writes. */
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
  else if(path==='/auth/me') value={user:null};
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
