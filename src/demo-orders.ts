import type { ExchangeOrder } from './exchange-flow';

/** Fictional fixtures for the public design preview. No payment addresses or client data. */
const samples = [
  ['DEMO2408','verification_required','5000','56.47','RUB','USDT',null,'TRC20','2026-11-30T08:35:00Z'],
  ['DEMO2407','awaiting_payment','12500','142.68','RUB','USDT',null,'TRC20','2026-11-30T08:10:00Z'],
  ['DEMO2406','processing','100','8600','USDT','RUB','TRC20',null,'2026-11-30T07:45:00Z'],
  ['DEMO2405','under_review','30000','343.83','RUB','USDT',null,'TRC20','2026-11-30T07:20:00Z'],
  ['DEMO2404','verification_rejected','10000','113.94','RUB','USDT',null,'TRC20','2026-11-29T15:10:00Z'],
  ['DEMO2403','completed','0.002','129','BTC','USDT','Bitcoin','TRC20','2026-11-28T12:00:00Z'],
  ['DEMO2402','verification_declined','200','17200','USDT','RUB','TRC20',null,'2026-11-27T09:30:00Z'],
  ['DEMO2401','verification_in_progress','8700','99','RUB','USDT',null,'TRC20','2026-11-26T10:00:00Z'],
] as const;

const paths: Record<ExchangeOrder['status'],string[]> = {
  verification_required:[],verification_in_progress:['verification_in_progress'],
  under_review:['verification_in_progress','under_review'],
  verification_rejected:['verification_in_progress','under_review','verification_rejected'],
  verification_declined:['verification_in_progress','under_review','verification_declined'],
  awaiting_payment:['verification_in_progress','under_review','awaiting_payment'],
  processing:['verification_in_progress','under_review','awaiting_payment','processing'],
  completed:['verification_in_progress','under_review','awaiting_payment','processing','completed'],
};
export const demoOrders: ExchangeOrder[] = samples.map(([id,status,sent,received,inputAsset,outputAsset,inputNetwork,outputNetwork,createdAt])=>({
  id,status,createdAt,verificationAvailable:false,testPreviewAvailable:false,
  quote:{sent,received,inputAsset,outputAsset,inputNetwork,outputNetwork,method:inputAsset==='RUB'||outputAsset==='RUB'?'СБП':'Криптовалюта',serviceFee:'0%',networkFee:outputAsset==='USDT'?'1 USDT':'0 RUB',rate:inputAsset==='BTC'?'1 BTC = 65 000 USDT':inputAsset==='RUB'?'1 USDT = 87 RUB':'1 USDT = 86 RUB'},
  verification:status==='verification_required'?null:{status:status==='verification_rejected'?'retry':status==='verification_declined'?'declined':status==='under_review'?'pending':['processing','completed','awaiting_payment'].includes(status)?'approved':'in_progress',reason:status==='verification_rejected'?'На фото не виден нижний край документа. Переснимите разворот целиком — остальные шаги повторять не нужно.':status==='verification_declined'?'В демонстрационном примере проверка не пройдена. Для уточнения причин клиент может обратиться в поддержку.':'',createdAt},
  events:['created',...paths[status]].map((event,index)=>({id:`${id}-${index}`,status:event,createdAt:new Date(Date.parse(createdAt)+index*120000).toISOString()})),
}));
