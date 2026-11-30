import {ASSETS,calculatePair} from './market.ts';
import {formatUnits} from './exchange.ts';
import type {MarketSnapshot} from './market-rates.ts';
import type {ConfirmedExchangeInput} from './types.ts';
import type {ExchangeOrder} from './exchange-flow.ts';
export type DemoFlowStage='verification'|'payment'|'bank'|'processing'|'done';
export type DemoFlow={id:string;requestId:string;stage:DemoFlowStage;bank:string;order:ExchangeOrder};
const key='tochkabit:demo-flows:v1';
let memory:DemoFlow[]|null=null;
function flows():DemoFlow[]{
 if(memory)return memory;
 try{const stored=JSON.parse(sessionStorage.getItem(key)||'[]');memory=Array.isArray(stored)?stored.filter((f:DemoFlow)=>f&&typeof f.id==='string'&&/^FLOW-[a-z0-9-]+$/i.test(f.id)&&typeof f.requestId==='string'&&['verification','payment','bank','processing','done'].includes(f.stage)&&f.order?.id===f.id&&typeof f.order.quote?.sent==='string'&&typeof f.order.quote?.received==='string'&&Array.isArray(f.order.events)).slice(0,10):[];}catch{memory=[];}
 return memory!;
}
function persist(){try{sessionStorage.setItem(key,JSON.stringify(flows()));}catch{/* Memory keeps this walkthrough usable without storage. */}}
export function getDemoFlows(){return structuredClone(flows());}
export function getDemoFlow(id:string){return getDemoFlows().find(flow=>flow.id===id)||null;}
export function createDemoFlow(input:ConfirmedExchangeInput,market:MarketSnapshot):DemoFlow{
 const quote=calculatePair(input,market);
 if(input.expectedReceived!==undefined&&input.expectedReceived!==quote.output.toString())throw Error('Расчёт обновился. Проверьте сумму получения.');
 if(typeof input.requestId!=='string'||!input.requestId||input.requestId.length>100)throw Error('Начните обмен заново из калькулятора.');
 const existing=flows().find(flow=>flow.requestId===input.requestId);
 if(existing)return structuredClone(existing);
 if(flows().length>=10)throw Error('В этой вкладке уже 10 тестовых заявок. Для нового сценария откройте сайт в отдельной вкладке.');
 const id=`FLOW-${crypto.randomUUID()}`,createdAt=new Date().toISOString();
 const flow:DemoFlow={id,requestId:input.requestId,stage:'verification',bank:'Демо-банк',order:{id,createdAt,status:'verification_required',verificationAvailable:false,testPreviewAvailable:false,verification:null,
  quote:{sent:formatUnits(quote.amount,ASSETS[input.inputAsset].decimals),received:formatUnits(quote.output,ASSETS[input.outputAsset].decimals),inputAsset:input.inputAsset,outputAsset:input.outputAsset,inputNetwork:input.inputNetwork,outputNetwork:input.outputNetwork,method:input.method,serviceFee:quote.serviceFeeText,networkFee:quote.networkFeeText,rate:quote.rate},
  events:[{id:`${id}-0`,createdAt,status:'created'}]}};
 memory=[flow,...flows()];persist();return structuredClone(flow);
}
const next:Record<DemoFlowStage,DemoFlowStage[]>={verification:['payment'],payment:['bank'],bank:['payment','processing'],processing:['done'],done:[]};
export function advanceDemoFlow(id:string,stage:DemoFlowStage):DemoFlow{
 const flow=flows().find(f=>f.id===id);if(!flow)throw Error('Тестовая заявка не найдена. Начните с калькулятора.');
 if(flow.stage===stage)return structuredClone(flow);
 if(!next[flow.stage].includes(stage))throw Error('Сначала завершите текущий этап.');
 flow.stage=stage;
 flow.order.status=stage==='verification'?'verification_required':stage==='processing'?'processing':stage==='done'?'completed':'awaiting_payment';
 flow.order.events!.push({id:`${id}-${flow.order.events!.length}`,createdAt:new Date().toISOString(),status:flow.order.status});
 persist();return structuredClone(flow);
}
