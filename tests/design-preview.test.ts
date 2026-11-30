import test from 'node:test';
import assert from 'node:assert/strict';
import {api,ApiError} from '../src/api.ts';
import {calculatePair} from '../src/market.ts';
import type {MarketSnapshot} from '../src/market-rates.ts';

test('preview never sends data to any backend',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw Error('Unexpected network access');};
 try {
  for(const path of ['/auth/register','/auth/login','/quotes','/exchanges','/inquiries','/ved/requests','/account/verification']){
   await assert.rejects(api(path,'POST',{private:'must stay local'}),e=>e instanceof ApiError&&e.status===403&&e.code==='DESIGN_PREVIEW');
  }
  assert.deepEqual(await api('/auth/me'),{user:null});
  const articles=await api<{items:unknown[]}>('/articles');assert.ok(articles.items.length);
  await assert.rejects(api('/account/verification'),e=>e instanceof ApiError&&e.status===403);
 }finally{globalThis.fetch=original;}
});
test('demo quote remains calculable and explicitly labelled as Demo',async()=>{
 const market=await api<MarketSnapshot>('/market/rates');assert.equal(market.source,'Demo');
 const quote=calculatePair({inputAsset:'RUB',outputAsset:'USDT',inputNetwork:null,outputNetwork:'TRC20',amount:'5000',method:'СБП'},market);
 assert.ok(quote.output>0n);
});
