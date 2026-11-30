import test from 'node:test';
import assert from 'node:assert/strict';
import {api,ApiError} from '../src/api.ts';
import {createDemoFlow,advanceDemoFlow,getDemoFlow} from '../src/demo-flow.ts';
import {calculatePair} from '../src/market.ts';
import {formatUnits} from '../src/exchange.ts';
import type {MarketSnapshot} from '../src/market-rates.ts';
import type {ConfirmedExchangeInput} from '../src/types.ts';
import type {ExchangeOrder} from '../src/exchange-flow.ts';

test('full client flow freezes calculator values, blocks skips and writes, persists one history entry',async()=>{
 const old=globalThis.fetch;globalThis.fetch=async()=>{throw Error('Network forbidden in demo');};
 try{
  const market=await api<MarketSnapshot>('/market/rates');
  const input:ConfirmedExchangeInput={inputAsset:'RUB',outputAsset:'USDT',inputNetwork:null,outputNetwork:'TRC20',method:'СБП',amount:'7500',requestId:'test-full-flow',sbp:{phone:'+79999999999',bankId:'sber'}};
  const quote=calculatePair(input,market);input.expectedReceived=quote.output.toString();
  const f=createDemoFlow(input,market);assert.equal(f.order.quote.sent.replace(/\s/g,''),'7500');assert.equal(f.order.quote.received,formatUnits(quote.output,6));assert.equal(f.stage,'verification');assert.equal(f.order.sbp,undefined);
  assert.equal(createDemoFlow(input,market).id,f.id);
  assert.throws(()=>advanceDemoFlow(f.id,'done'));assert.throws(()=>advanceDemoFlow(f.id,'processing'));
  advanceDemoFlow(f.id,'payment');advanceDemoFlow(f.id,'bank');advanceDemoFlow(f.id,'payment');assert.equal(getDemoFlow(f.id)?.stage,'payment');
  advanceDemoFlow(f.id,'bank');advanceDemoFlow(f.id,'processing');const done=advanceDemoFlow(f.id,'done');
  assert.deepEqual(done.order.quote,f.order.quote);assert.equal(done.order.status,'completed');assert.deepEqual(advanceDemoFlow(f.id,'done'),done);
  const {orders}=await api<{orders:ExchangeOrder[]}>('/exchanges');assert.equal(orders.filter(o=>o.id===f.id).length,1);
  assert.deepEqual((await api<{order:ExchangeOrder}>(`/exchanges/${f.id}`)).order,done.order);
  const copy=getDemoFlow(f.id)!;copy.order.quote.sent='bad';assert.notEqual(getDemoFlow(f.id)?.order.quote.sent,'bad');
  assert.throws(()=>advanceDemoFlow(f.id,'payment'));assert.throws(()=>createDemoFlow({...input,requestId:'wrong-quote',expectedReceived:'1'},market));
  assert.equal(JSON.stringify(done).includes('79999999999'),false);
  await assert.rejects(api(`/exchanges/${f.id}/payment`,'POST',{}),e=>e instanceof ApiError&&e.status===403);
  for(let i=0;i<9;i++)createDemoFlow({...input,requestId:`limit-${i}`},market);
  assert.throws(()=>createDemoFlow({...input,requestId:'limit-exceeded'},market));
  assert.equal(getDemoFlow(f.id)?.stage,'done');
 }finally{globalThis.fetch=old;}
});
