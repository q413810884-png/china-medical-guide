import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {renderSampleReport} from '../worker/handler.mjs';
const src=fs.readFileSync('public/app.js','utf8');
const data=vm.runInNewContext(src.slice(0,src.indexOf('function chinaDay'))+';data');
assert.equal(data.length,30);
const insured=data.find(h=>h.id==='gzufh');
const insuranceSnapshot=JSON.stringify(insured);
const insuranceReport=renderSampleReport(insured,new Date('2026-11-30T00:00:00Z'));
assert(insuranceReport.includes(insured.insuranceInfo.source));assert(insuranceReport.includes(insured.insuranceInfo.text));
assert.match(insuranceReport,/Insurance review overdue/);assert.equal(JSON.stringify(insured),insuranceSnapshot);
assert.doesNotThrow(()=>renderSampleReport({...insured,insuranceInfo:undefined}));
for(const h of data){const snapshot=JSON.stringify(h);const r=renderSampleReport(h,new Date('2026-11-16T02:00:00Z'));assert(r.includes(h.source));assert(r.includes(h.scope));assert(r.includes(h.note));assert(r.includes(h.price||(h.feeItems?.length?'Selected fee items below; no total quote':'No verified price available')));assert.match(r,/NOT A PURCHASED REPORT/);assert.match(r,/not refreshed by downloading/);assert.match(r,/Price effective date:/);assert.equal(JSON.stringify(h),snapshot);if(h.extraSource)assert(r.includes(h.extraSource));}
const pumch=data.find(h=>h.id==='pumch');
const before=renderSampleReport(pumch,new Date('2026-11-17T15:59:59Z'));
const after=renderSampleReport(pumch,new Date('2026-11-17T16:00:00Z'));
assert.doesNotMatch(before,/Historical example:/);assert.match(after,/Historical example:/);assert.match(after,/not a current quote/);
assert(after.includes(pumch.contactInfo.source));assert.match(after,/separate review does not refresh/);
const seven={...pumch,checked:'2026-11-16'};
assert.doesNotMatch(renderSampleReport(seven,new Date('2026-11-23T23:59:59Z')),/Review overdue/);
assert.match(renderSampleReport(seven,new Date('2026-11-24T00:00:00Z')),/Review overdue/);
assert.match(renderSampleReport({...seven,checked:undefined}),/Review date unavailable/);
const deposit=renderSampleReport(data.find(h=>h.id==='qhtk'));
assert.match(deposit,/deposit only · NOT treatment cost/);assert.match(deposit,/not a daily ward fee/);
console.log('PASS: all 30 snapshot reports retain price/scope/sources, deposit distinction, China-midnight expiry, 7-day age boundary, separate contact dates and no snapshot mutation.');

const legacy={...data[0],specialties:[{rank:99,label:'Legacy fixture',year:2099,region:'Synthetic'}]};
const preserved=JSON.stringify(legacy),legacyReport=renderSampleReport(legacy);
assert.doesNotMatch(legacyReport,/reputation #|Legacy fixture|2099/);
assert.match(legacyReport,/official publisher: https:\/\/fdygs.q-health.cn\//);
assert.equal(JSON.stringify(legacy),preserved);
assert(!data.some(h=>Object.hasOwn(h,'specialties')));
console.log('PASS: legacy snapshot ranking fields omitted from new reports without mutating stored snapshots.');

const feeHospital=data.find(h=>h.id==='shchildren');const feeReport=renderSampleReport(feeHospital,new Date(Math.max(...feeHospital.feeItems.map(f=>Date.parse(f.checked+'T00:00:00Z')))+8*86400000));
for(const f of feeHospital.feeItems){assert(feeReport.includes(f.value));assert(feeReport.includes(f.source));assert(feeReport.includes(f.scope));assert(feeReport.includes(f.code));}
assert.match(feeReport,/Fee item review overdue/);
console.log('PASS: every selected outpatient/inpatient fee item survives simulated report generation with source, code, scope and overdue state.');
