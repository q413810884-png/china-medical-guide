import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {auditContent,recordDigest} from '../scripts/content-audit.mjs';
const src=fs.readFileSync('public/app.js','utf8'),liveRecords=JSON.parse(JSON.stringify(vm.runInNewContext(src.slice(0,src.indexOf('function chinaDay'))+';data'))),now=new Date('2026-11-16T02:00:00Z');
// Audit maintained content against the real clock. Historical boundary tests use
// a separate copy with review timestamps capped to their fixed fixture date.
assert.deepEqual(auditContent(liveRecords,new Date()).errors,[]);
function historicalFixture(value){
 if(Array.isArray(value))return value.map(historicalFixture);
 if(!value||typeof value!=='object')return value;
 return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,key==='checked'&&typeof item==='string'&&item>'2026-11-16'?'2026-11-16':historicalFixture(item)]));
}
const records=historicalFixture(liveRecords);
assert(mutateInsurance('source','javascript:bad').some(e=>e.includes('insurance provenance')));
assert(mutateInsurance('checked','2999-01-01').some(e=>e.includes('insurance provenance')));
function mutateInsurance(key,value){const copy=structuredClone(records);copy.find(h=>h.id==='gzufh').insuranceInfo[key]=value;return auditContent(copy,now).errors;}
const insuranceReview=auditContent(records,new Date('2026-11-30T00:00:00Z')).records.find(h=>h.id==='gzufh');
assert(insuranceReview.flags.includes('insurance_review_overdue'));assert(insuranceReview.insuranceSource.source.startsWith('https://guangzhou.ufh.com.cn/'));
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
const report=auditContent(records,now);assert(auditContent(records.map(h=>h.id==='chfu'?{...h,retrievalStatus:'unavailable'}:h),now).reviewQueue.find(r=>r.id==='chfu').flags.includes('source_retrieval_unresolved'));assert(!report.records[0].flags.includes('dated_price_historical'));
const later=auditContent(records,new Date('2026-11-24T00:00:00Z'));assert(later.records[0].flags.includes('dated_price_historical'));assert(later.records.every(r=>r.flags.includes('review_overdue')));
const h=records[0],reordered=Object.fromEntries(Object.entries(h).reverse());assert.equal(recordDigest(h),recordDigest(reordered));assert.notEqual(recordDigest(h),recordDigest({...h,price:'changed'}));assert.notEqual(recordDigest(h),recordDigest({...h,contactInfo:{...h.contactInfo,text:'changed'}}));
console.log('PASS: 30-record publication gate, URL/credential/date/duplicate/price/deposit/contact negatives, review queues and deterministic recursive snapshot hashes.');
const {compareManifests}=await import('../scripts/content-audit.mjs');
assert.deepEqual(compareManifests(report,report),[]);
const edited=structuredClone(records);edited[0].scope+=' Example';const changed=auditContent(edited,now);assert.equal(compareManifests(report,changed)[0].change,'record_changed');
assert.equal(compareManifests(report,auditContent(records.slice(1),now))[0].change,'removed');assert.equal(compareManifests({records:[]},report).length,30);
const liveGuides = JSON.parse(fs.readFileSync('content/guides.json', 'utf8'));
assert.deepEqual(auditContent(liveRecords,new Date(),liveGuides).errors,[]);
const guides=historicalFixture(liveGuides);
const guideAudit = auditContent(records, now, guides);
assert.deepEqual(guideAudit.errors, []);
assert.equal(guideAudit.schemaVersion, 2);
assert.equal(guideAudit.guides.length, guides.length);
assert.deepEqual(guideAudit.guides[1].flags, ['applicability_unconfirmed']);
assert(guideAudit.reviewQueue.some(entry => entry.id === 'visa-confirmation'));
assert(auditContent(records, new Date('2026-11-24T00:00:00Z'), guides).guides.every(entry => entry.flags.includes('review_overdue')));
assert(auditContent(records, now, [{...guides[0], source:'javascript:alert(1)'}]).errors.some(error => error.includes('guide source')));
assert(auditContent(records, now, [{...guides[0], checked:'2026-11-17'}]).errors.some(error => error.includes('guide review date')));
assert.equal(compareManifests(report, guideAudit).filter(change => change.change === 'added').length, guides.length);
// Prove the real build aborts before replacing deployed assets when content is invalid.
const {mkdtempSync,cpSync,mkdirSync,writeFileSync,readFileSync,rmSync}=await import('node:fs');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const {spawnSync}=await import('node:child_process');
const temp=mkdtempSync(join(tmpdir(),'source-gate-'));
try{cpSync('public',join(temp,'public'),{recursive:true});mkdirSync(join(temp,'dist/server'),{recursive:true});writeFileSync(join(temp,'dist/server/index.js'),'unchanged previous build');writeFileSync(join(temp,'public/app.js'),src.replace("price:'CNY 900'","price:'CNY 900',retrievalStatus:'unavailable'").replace("record.id==='hku'?'unavailable':'retrieved'","['hku','pumch'].includes(record.id)?'unavailable':'retrieved'"));const run=spawnSync(process.execPath,[join(process.cwd(),'scripts/build-worker.mjs')],{cwd:temp,encoding:'utf8'});assert.notEqual(run.status,0);assert.match(run.stderr,/Content publication blocked/);assert.equal(readFileSync(join(temp,'dist/server/index.js'),'utf8'),'unchanged previous build');}finally{rmSync(temp,{recursive:true,force:true})}
console.log('PASS: invalid priced/unretrieved record blocks actual build without overwriting prior output.');

// A fresh price review must not hide an expired appointment-source review.
const separateContact = structuredClone(records);
separateContact[0].checked = '2026-11-16';
separateContact[0].contactInfo.checked = '2026-11-01';
const contactAudit = auditContent(separateContact, now);
assert(contactAudit.reviewQueue.find(entry => entry.id === 'pumch').flags.includes('contact_review_overdue'));
assert(!contactAudit.records[0].flags.includes('review_overdue'));

const failedReviewFixture=structuredClone(records);failedReviewFixture.find(h=>h.id==='shufh').lastReviewAttempt={date:'2026-11-16',outcome:'unavailable'};
const retained = auditContent(failedReviewFixture, now).records.find(entry => entry.id === 'shufh');
assert.equal(retained.lastReviewAttempt.outcome, 'unavailable');
assert(retained.flags.includes('latest_review_unresolved'));
const futureAttempt=structuredClone(failedReviewFixture);futureAttempt.find(h=>h.id==='shufh').lastReviewAttempt.date='2026-11-17';assert(auditContent(futureAttempt,now).errors.some(error=>error.includes('review attempt')));

assert(mutate(a=>a[0].specialties[0].source='javascript:bad').some(e=>e.includes('specialty HTTPS')));
assert(mutate(a=>a[0].specialties[0].checked='2027-01-01').some(e=>e.includes('specialty review')));
assert(mutate(a=>a[0].specialties[0].region='Global').some(e=>e.includes('region/rank')));
assert(mutate(a=>a[0].specialties.push(a[0].specialties[0])).some(e=>e.includes('duplicate specialty')));
assert(mutate(a=>delete a[0].specialties[0].scope).some(e=>e.includes('specialty evidence fields')));
assert(later.records.find(h=>h.id==='pumch').flags.includes('specialty_review_overdue'));
assert(report.records.find(h=>h.id==='tiantan').flags.includes('secondary_source_unresolved'));
assert.equal(report.records.find(h=>h.id==='szthird').specialtySources[0].region,'South China');
const altered=structuredClone(records[0]);altered.specialties[0].rank=5;assert.notEqual(recordDigest(altered),recordDigest(records[0]));
console.log('PASS: independent specialty provenance, regional bounds, overdue queue, unresolved secondary source and snapshot hashing.');

assert(mutate(a=>a.find(h=>h.id==='bch').bookingInfo.source='javascript:alert(1)').some(e=>e.includes('booking provenance')));
assert(mutate(a=>a.find(h=>h.id==='bch').bookingInfo.checked='2027-01-01').some(e=>e.includes('booking provenance')));
assert(mutate(a=>a.find(h=>h.id==='pumch').feeItems[0].checked='2027-01-01').some(e=>e.includes('fee provenance')));
assert(mutate(a=>{const h=a.find(h=>h.id==='chfu');h.retrievalStatus='unavailable';h.feeItems=[records[0].feeItems[0]]}).some(e=>e.includes('retrieved source')));
assert(!report.records.find(h=>h.id==='hku').flags.includes('booking_source_unresolved'));
assert.equal(records.find(h=>h.id==='hku').bookingInfo.status,'retrieved');
assert(later.records.find(h=>h.id==='bch').flags.includes('booking_review_overdue'));
console.log('PASS: booking/fee provenance safety, retrieval gating and independent review queues.');

assert(mutate(a=>a.find(h=>h.id==='shchildren').feeItems[0].publishedDate='2027-01-01').some(e=>e.includes('fee publication')));
assert.equal(records.find(h=>h.id==='shchildren').feeItems.filter(f=>f.kind==='ward').length,3);
console.log('PASS: selected inpatient fee categories and future publication-date rejection.');

for(const channel of [{type:'phone',value:'javascript:bad',label:'bad'},{type:'email',value:'test@example.com?subject=unsafe',label:'bad'},{type:'phone',value:'+861012345678',label:'not in source'},{type:'phone',value:['+861069006999'],label:'wrong type'}])assert(mutate(a=>a.find(h=>h.id==='pkuih').contactInfo.channels=[channel]).some(e=>e.includes('contact action')));
