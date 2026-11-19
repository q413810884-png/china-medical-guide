import assert from 'node:assert/strict';
import {createHandler} from '../worker/handler.mjs';
import {evaluateAccess} from '../worker/access.mjs';
const hospitals=[{id:'test',name:'Synthetic information'}];
const handler=createHandler({},hospitals,null,evaluateAccess);
let records=[];
const env={ACCESS_STORE:{async forOwner(owner){return records.filter(r=>r.owner===owner)}}};
async function call(owner='a',environment=env,method='GET'){
 const headers=owner?{'oai-authenticated-user-id':owner}:{};
 return handler.fetch(new Request('https://test.site/api/access/information',{headers,method}),environment);
}
assert.equal((await call(null)).status,401);
assert.equal((await call('a',{})).status,503);
assert.equal((await call()).status,403);
const paid={paymentId:'p1',owner:'a',product:'all-information-seven-days',status:'paid',paidAt:new Date().toISOString()};
records=[paid];
const allowed=await call();assert.equal(allowed.status,200);assert.deepEqual((await allowed.json()).hospitals,hospitals);
assert.equal(allowed.headers.get('Cache-Control'),'no-store');
assert.equal((await call('b')).status,403);
records.push({...paid,status:'refunded'});assert.equal((await call()).status,403);
records=[{...paid,paidAt:new Date(Date.now()-8*86400000).toISOString()}];assert.equal((await call()).status,403);
assert.equal((await call('a',env,'POST')).status,405);
records=[paid];
const gatedEnv={...env,INFORMATION_PAYWALL:'enabled'};
for(const path of ['/app.js','/methodology.html','/journey.html','/preparation.html','/hainan.html','/records-outline.txt','/journey.js','/budget.html','/budget.js','/hainan.js','/source-manifest.json','/hospitals/test','/api/demo/orders']){
 const denied=await handler.fetch(new Request('https://test.site'+path),gatedEnv);assert.equal(denied.status,401,path);
 const wrong=await handler.fetch(new Request('https://test.site'+path,{headers:{'oai-authenticated-user-id':'b'}}),gatedEnv);assert.equal(wrong.status,403,path);
}
env.ACCESS_STORE.forOwner=async()=>{throw Error('store unavailable')};assert.equal((await call()).status,503);
console.log('PASS: actual handler access route with synthetic store: authentication, account isolation, expiry, refund, no-store, method and store failure. No hosted payment integration.');
