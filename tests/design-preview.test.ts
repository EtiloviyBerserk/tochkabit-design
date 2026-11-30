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
  const {user}=await api<{user:{id:string;email:string}}>('/auth/me');assert.equal(user.id,'demo-design-user');assert.equal(user.email,'design@example.test');
  assert.deepEqual(await api('/quotes'),{quotes:[]});
  assert.deepEqual(await api('/exchanges'),{orders:[]});
  const articles=await api<{items:unknown[]}>('/articles');assert.ok(articles.items.length);
  const verification=await api<{status:string;verificationAvailable:boolean;testPreviewAvailable:boolean}>('/account/verification');assert.equal(verification.status,'required');assert.equal(verification.verificationAvailable,false);assert.equal(verification.testPreviewAvailable,false);
  for(const method of ['POST','PATCH','PUT','DELETE']) await assert.rejects(api('/account/profile',method,{name:'Private'}),e=>e instanceof ApiError&&e.status===403);
  await assert.rejects(api('/admin/users'),e=>e instanceof ApiError&&e.status===403);
 }finally{globalThis.fetch=original;}
});
test('demo quote remains calculable and explicitly labelled as Demo',async()=>{
 const market=await api<MarketSnapshot>('/market/rates');assert.equal(market.source,'Demo');
 const quote=calculatePair({inputAsset:'RUB',outputAsset:'USDT',inputNetwork:null,outputNetwork:'TRC20',amount:'5000',method:'СБП'},market);
 assert.ok(quote.output>0n);
});
