import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createInformationLiveRoutes} from '../worker/information-live-routes.mjs';
const offer=JSON.parse(fs.readFileSync('content/service-offer.json','utf8'));
let reads=0,network=0;
const DB=new Proxy({},{get(){reads++;throw Error('Must not touch DB while closed');}});
const routes=createInformationLiveRoutes([{id:'DO_NOT_LEAK'}],offer,{fetcher:async()=>{network++;throw Error('No external call permitted');}});
for(const flag of [undefined,'false','true']){
 const response=await routes.fetch(new Request('https://careatlas-china-liyue.exquisitegem1.chatgpt.site/api/information/access',{headers:{'oai-authenticated-user-id':'SYNTHETIC'}}),{DB,DODO_INFORMATION_LIVE_ENABLED:flag});
 assert.equal(response.status,503);assert.equal(response.headers.get('cache-control'),'no-store');assert(!(await response.text()).includes('DO_NOT_LEAK'));
}
assert.equal(reads,0);assert.equal(network,0);
// Built artifact uses actual approved offer, preserving the closed gate.
const code=fs.readFileSync('dist/server/index.js','utf8');
assert.doesNotMatch(code,/__fixture|SYNTHETIC_BROWSER/);
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
const response=await worker.fetch(new Request('https://careatlas-china-liyue.exquisitegem1.chatgpt.site/api/information/checkouts',{method:'POST',body:'{}'}),{DB,DODO_INFORMATION_LIVE_ENABLED:'true'});
assert.equal(response.status,503);assert.equal(reads,0);assert.equal(network,0);
console.log(JSON.stringify({result:'PASS',scope:'LOCAL source + built Worker closed gates',verified:['disabled gate touches no DB/provider','current approved offer cannot activate even with one flag true','no hospital payload while closed'],notProven:['deployment','hosted identity boundary','real live access']}));
