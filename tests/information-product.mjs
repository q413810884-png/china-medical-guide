import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {renderInfoPage} from '../worker/pages.mjs';
import {auditContent} from '../scripts/content-audit.mjs';
import {reviewTargets} from '../scripts/source-review-workflow.mjs';
const s=fs.readFileSync('public/app.js','utf8');
const records=JSON.parse(JSON.stringify(vm.runInNewContext(s.slice(0,s.indexOf('function chinaDay'))+';data')));
for(const h of records){
 const html=renderInfoPage(h);
 for(const id of ['time-reference','fee-evidence','booking','booking-apps','visit-materials','visit-language','practical-info'])assert(html.includes('id="'+id+'"'),h.id+': '+id);
 assert(html.includes('You contact the hospital, book and arrange any care yourself.'));
}
const pk=renderInfoPage(records.find(h=>h.id==='pkuih'));
assert(pk.includes('3–5 business days'));assert(pk.includes('not a guaranteed wait'));assert(pk.includes('not a complete passport'));
const child=renderInfoPage(records.find(h=>h.id==='shchildren'));
assert(child.includes('shchildren1'));assert(child.includes('not the mini-program itself'));assert(child.includes('Japanese'));
const noTiming=renderInfoPage(records.find(h=>!h.informationReferences));assert(noTiming.includes('no nationwide waiting period is assumed'));assert(!noTiming.includes('3–5 business days'));
const sysucc=renderInfoPage(records.find(h=>h.id==='sysucc'));assert(sysucc.includes('30 minutes'));assert(sysucc.includes('not the waiting time'));const pumch=renderInfoPage(records.find(h=>h.id==='pumch'));assert(pumch.includes('passport'));assert(pumch.includes('not a complete foreign-child'));
const refs=records.flatMap(h=>h.informationReferences||[]);
const eyeDetails={eent:['2,104','2026-06-30','foreign-passport'],zoc:['2,479','2026-10-31','30 minutes'],westchina:['1,550','2026-04-15','valid foreign passport']};
assert.equal(refs.filter(r=>r.kind==='regional-fee').length,Object.keys(eyeDetails).length);
for(const [id,[amount,effective,visitDetail]] of Object.entries(eyeDetails)){
 const h=records.find(r=>r.id===id),html=renderInfoPage(h,new Date('2026-11-26T04:00:00Z'));
 const region=html.match(/<section id="regional-fee-reference">([\s\S]*?)<\/section>/)?.[1];
 assert(region,id);for(const expected of [amount,effective,'013304000010000','per eye','not a hospital quote','2026-11-26'])assert(region.includes(expected),id+': '+expected);
 assert(html.includes(visitDetail));assert(html.includes('Treatment total: not verified'));
 assert.equal(h.price,null);assert.equal(h.feeItems?.length||0,0);
 assert(html.indexOf('id="booking"')<html.indexOf('id="time-reference"'));assert.equal(html.match(/id="booking"/g).length,1);
 const copy=structuredClone(records);copy.find(r=>r.id===id).informationReferences.find(r=>r.kind==='regional-fee').effectiveDate='2999-01-01';
 assert(auditContent(copy).errors.some(e=>e.includes('invalid regional fee effective date')));
}
assert(!renderInfoPage(records.find(h=>h.id==='pumch')).includes('id="regional-fee-reference"'));
const targets=reviewTargets(records,[]);assert.equal(targets.filter(t=>t.targetId.includes('/information/')).length,refs.length);
const pkRecord=records.find(h=>h.id==='pkuih');
for(const bad of [{source:'javascript:alert(1)'},{checked:'2999-01-01'},{kind:'personal-treatment-plan'},{scope:''}]){
 const copy=structuredClone(records);Object.assign(copy.find(h=>h.id==='pkuih').informationReferences[0],bad);assert(auditContent(copy).errors.some(e=>e.includes('information reference provenance')));
}
const changed=structuredClone(records);changed.find(h=>h.id==='pkuih').informationReferences[0].scope+=' changed';
assert.notEqual(targets.find(t=>t.targetId==='pkuih/information/0').expectedSHA256,reviewTargets(changed,[]).find(t=>t.targetId==='pkuih/information/0').expectedSHA256);
const hostile={...pkRecord,informationReferences:[{...pkRecord.informationReferences[0],text:'<img src=x onerror=alert(1)>'}]};assert(!renderInfoPage(hostile).includes('<img src=x'));assert(renderInfoPage(hostile).includes('&lt;img'));
console.log('PASS: information-only layout for 30 records, sourced timing/materials/language and official-entry examples, no nationwide duration inference, independent provenance/receipt invalidation and safe text rendering. Local only.');
