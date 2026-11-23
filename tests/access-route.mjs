import assert from 'node:assert/strict';
import {createHandler} from '../worker/handler.mjs';
import {evaluateAccess} from '../worker/access.mjs';
const hospitals=[{id:'test',name:'Synthetic information'}];
const handler=createHandler({'/index.html':{body:'<main id="condition-start">CONDITION-NAVIGATION-FIXTURE</main>',type:'text/html;charset=utf-8'}},hospitals,null,evaluateAccess);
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
for(const path of ['/app.js','/demo.js','/demo.html','/methodology.html','/journey.html','/preparation.html','/hainan.html','/records-outline.txt','/journey.js','/budget.html','/budget.js','/hainan.js','/source-manifest.json','/hospitals/test','/api/demo/orders']){
 const denied=await handler.fetch(new Request('https://test.site'+path),gatedEnv);assert.equal(denied.status,401,path);
 const wrong=await handler.fetch(new Request('https://test.site'+path,{headers:{'oai-authenticated-user-id':'b'}}),gatedEnv);assert.equal(wrong.status,403,path);
}
// Active buyers must receive the real entry page; all inactive states keep the teaser.
for(const path of ['/','/index.html']){
 const root=owner=>handler.fetch(new Request('https://test.site'+path,{headers:owner?{'oai-authenticated-user-id':owner}:{}}),gatedEnv);
 records=[paid];const active=await root('a');assert.equal(active.status,200);assert.match(await active.text(),/CONDITION-NAVIGATION-FIXTURE/);assert.equal(active.headers.get('Cache-Control'),'no-store');assert.equal(active.headers.get('X-Robots-Tag'),'noindex, nofollow');
 for(const owner of [null,'b']){const denied=await root(owner);assert.equal(denied.status,200);assert.doesNotMatch(await denied.text(),/CONDITION-NAVIGATION-FIXTURE/);}
 for(const inactive of [[paid,{...paid,status:'refunded'}],[{...paid,paidAt:new Date(Date.now()-8*86400000).toISOString()}]]){records=inactive;assert.doesNotMatch(await (await root('a')).text(),/CONDITION-NAVIGATION-FIXTURE/);}
 records=[paid];
}
// Status checks return no hospital payload and retain all server entitlement checks.
const statusCall=(owner,method='GET')=>handler.fetch(new Request('https://test.site/api/access/status',{method,headers:owner?{'oai-authenticated-user-id':owner}:{}}),gatedEnv);
records=[paid];const status=await statusCall('a');assert.equal(status.status,200);assert.equal(status.headers.get('Cache-Control'),'no-store');const statusBody=await status.json();assert.equal(statusBody.entitlement.active,true);assert.equal(statusBody.hospitals,undefined);assert(Number.isFinite(Date.parse(statusBody.serverNow)));
assert.equal((await statusCall(null)).status,401);assert.equal((await statusCall('b')).status,403);assert.equal((await statusCall('a','POST')).status,405);
records=[paid,{...paid,status:'refunded'}];assert.equal((await statusCall('a')).status,403);records=[paid];
const activeRoot=await handler.fetch(new Request('https://test.site/',{headers:{'oai-authenticated-user-id':'a'}}),gatedEnv);assert.match(await activeRoot.text(),/access-guard.js/);
const publicRoot=await handler.fetch(new Request('https://test.site/'),{});assert.doesNotMatch(await publicRoot.text(),/access-guard.js/);
env.ACCESS_STORE.forOwner=async()=>{throw Error('store unavailable')};assert.equal((await call()).status,503);
assert.equal((await handler.fetch(new Request('https://test.site/',{headers:{'oai-authenticated-user-id':'a'}}),gatedEnv)).status,503);
console.log('PASS: actual handler access route with synthetic store: authentication, account isolation, expiry, refund, no-store, method and store failure. No hosted payment integration.');
