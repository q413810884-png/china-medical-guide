// Exercise the packaged Worker, including build-injected legacy demo data.
// Synthetic entitlement only. No remote requests, orders or payment activity.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import handler from '../dist/server/index.js';

const source=fs.readFileSync('public/app.js','utf8');
const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
assert(hospitals.length>0);
const names=hospitals.map(h=>h.name);
let records=[];
const env={INFORMATION_PAYWALL:'enabled',ACCESS_STORE:{async forOwner(owner){return records.filter(r=>r.owner===owner);}}};
const call=(path,owner)=>handler.fetch(new Request('https://test.site'+path,{headers:owner?{'oai-authenticated-user-id':owner}:{}}),env);
const guidePaths=JSON.parse(fs.readFileSync('content/acquisition-guides.json','utf8')).guides.map(guide=>guide.path);
const paths=new Set([...fs.readdirSync('public').map(f=>'/'+f),...guidePaths,'/source-manifest.json','/conditions.html','/offer.html','/terms.html','/refunds.html','/privacy.html','/support.html']);
for(const path of paths){
 const r=await call(path),body=await r.text();
 if(r.status===200){
  if(path==='/discovery.html'||path==='/index.html'||path==='/access.html'){
   assert.doesNotMatch(body,/tel:|mailto:|69156699|pkucare\.com|CNY 900/);
   for(const h of hospitals){
    assert(!body.includes(h.source),`Public asset leaked source URL: ${path}`);
    if(h.contactInfo?.text)assert(!body.includes(h.contactInfo.text),`Public asset leaked contact text: ${path}`);
   }
  }else{
   assert(!names.some(name=>body.includes(name)),`Anonymous asset exposes hospital names: ${path}`);
  }
 }
}
const protectedPaths=['/demo.js','/demo.html'];
for(const path of protectedPaths){
 assert.equal((await call(path)).status,401,path);
 assert.equal((await call(path,'UNPAID')).status,403,path);
}
const paid={owner:'BUYER',paymentId:'SYNTHETIC_ASSET_CHECK',product:'all-information-seven-days',status:'paid',paidAt:new Date().toISOString()};
records=[paid];
const paidHome=await(await call('/','BUYER')).text();
assert.doesNotMatch(paidHome,/WORKING PREVIEW|Payments are not enabled|Sales are closed|No payment taken|CURRENT RESEARCH PREVIEW/);
assert.match(paidHome,/View account and orders/);
for(const path of protectedPaths){const r=await call(path,'BUYER');assert.equal(r.status,200,path);assert.equal(r.headers.get('cache-control'),'no-store',path);}
assert((await (await call('/demo.js','BUYER')).text()).includes(hospitals[0].name),'Check the actual build-injected data, not an empty fixture');
records=[paid,{...paid,status:'refunded'}];
for(const path of protectedPaths)assert.equal((await call(path,'BUYER')).status,403,path);
const access=await (await call('/access.html')).text();
assert.doesNotMatch(access,/Planned launch price|Refund review proposal/);
assert.doesNotMatch(access,/Sales are closed to the general public/);
assert.match(access,/Sign in to check purchase availability/);
console.log('PASS: packaged Worker public-asset scan; injected demo directory denies anonymous/unpaid/refunded access; active synthetic buyer receives no-store assets. No hosted payment verified.');
