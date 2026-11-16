import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {auditContent,recordDigest} from '../scripts/content-audit.mjs';
const src=fs.readFileSync('public/app.js','utf8'),records=JSON.parse(JSON.stringify(vm.runInNewContext(src.slice(0,src.indexOf('function chinaDay'))+';data'))),now=new Date('2026-11-16T02:00:00Z');
assert.deepEqual(auditContent(records,now).errors,[]);
const mutate=(fn)=>{const copy=structuredClone(records);fn(copy);return auditContent(copy,now).errors};
assert(mutate(a=>a.push(a[0])).some(e=>e.includes('duplicate')));
assert(mutate(a=>a[0].source='javascript:alert(1)').some(e=>e.includes('HTTPS')));
assert(mutate(a=>a[0].source='https://secret:password@example.com').some(e=>e.includes('HTTPS')));
assert(mutate(a=>a[0].checked='2026-11-17').some(e=>e.includes('future')));
assert(mutate(a=>a[0].checked='2026-02-30').some(e=>e.includes('invalid date')));
assert(mutate(a=>delete a[0].scope).some(e=>e.includes('scope')));
assert(mutate(a=>a[0].retrievalStatus='unavailable').some(e=>e.includes('price needs retrieved')));
assert(mutate(a=>{delete a[0].validOn;delete a[0].priceLabel}).some(e=>e.includes('qualification')));
assert(mutate(a=>a.find(h=>h.id==='qhtk').priceLabel='Treatment price').some(e=>e.includes('deposit')));
assert(mutate(a=>a[0].contactInfo.checked='2026-11-17').some(e=>e.includes('contact review')));
const report=auditContent(records,now);assert(report.reviewQueue.find(r=>r.id==='hku').flags.includes('source_retrieval_unresolved'));assert(!report.records[0].flags.includes('dated_price_historical'));
const later=auditContent(records,new Date('2026-11-24T00:00:00Z'));assert(later.records[0].flags.includes('dated_price_historical'));assert(later.records.every(r=>r.flags.includes('review_overdue')));
const h=records[0],reordered=Object.fromEntries(Object.entries(h).reverse());assert.equal(recordDigest(h),recordDigest(reordered));assert.notEqual(recordDigest(h),recordDigest({...h,price:'changed'}));assert.notEqual(recordDigest(h),recordDigest({...h,contactInfo:{...h.contactInfo,text:'changed'}}));
console.log('PASS: 12-record publication gate, URL/credential/date/duplicate/price/deposit/contact negatives, review queues and deterministic recursive snapshot hashes.');
const {compareManifests}=await import('../scripts/content-audit.mjs');
assert.deepEqual(compareManifests(report,report),[]);
const edited=structuredClone(records);edited[0].scope+=' Example';const changed=auditContent(edited,now);assert.equal(compareManifests(report,changed)[0].change,'record_changed');
assert.equal(compareManifests(report,auditContent(records.slice(1),now))[0].change,'removed');assert.equal(compareManifests({records:[]},report).length,12);
// Prove the real build aborts before replacing deployed assets when content is invalid.
const {mkdtempSync,cpSync,mkdirSync,writeFileSync,readFileSync,rmSync}=await import('node:fs');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const {spawnSync}=await import('node:child_process');
const temp=mkdtempSync(join(tmpdir(),'source-gate-'));
try{cpSync('public',join(temp,'public'),{recursive:true});mkdirSync(join(temp,'dist/server'),{recursive:true});writeFileSync(join(temp,'dist/server/index.js'),'unchanged previous build');writeFileSync(join(temp,'public/app.js'),src.replace("price:'CNY 900'","price:'CNY 900',retrievalStatus:'unavailable'").replace("record.id==='hku'?'unavailable':'retrieved'","['hku','pumch'].includes(record.id)?'unavailable':'retrieved'"));const run=spawnSync(process.execPath,[join(process.cwd(),'scripts/build-worker.mjs')],{cwd:temp,encoding:'utf8'});assert.notEqual(run.status,0);assert.match(run.stderr,/Content publication blocked/);assert.equal(readFileSync(join(temp,'dist/server/index.js'),'utf8'),'unchanged previous build');}finally{rmSync(temp,{recursive:true,force:true})}
console.log('PASS: invalid priced/unretrieved record blocks actual build without overwriting prior output.');
