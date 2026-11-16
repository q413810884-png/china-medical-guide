import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {renderSampleReport} from '../worker/handler.mjs';
const src=fs.readFileSync('public/app.js','utf8');
const data=vm.runInNewContext(src.slice(0,src.indexOf('function chinaDay'))+';data');
assert.equal(data.length,16);
for(const h of data){const snapshot=JSON.stringify(h);const r=renderSampleReport(h,new Date('2026-11-16T02:00:00Z'));assert(r.includes(h.source));assert(r.includes(h.scope));assert(r.includes(h.note));assert(r.includes(h.price||'No verified price available'));assert.match(r,/NOT A PURCHASED REPORT/);assert.match(r,/not refreshed by downloading/);assert.match(r,/Price effective date:/);assert.equal(JSON.stringify(h),snapshot);if(h.extraSource)assert(r.includes(h.extraSource));}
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
console.log('PASS: all 16 snapshot reports retain price/scope/sources, deposit distinction, China-midnight expiry, 7-day age boundary, separate contact dates and no snapshot mutation.');

for(const h of data.filter(h=>h.specialties?.length))for(const s of h.specialties){const report=renderSampleReport(h,new Date('2026-11-24'));assert(report.includes(s.source));assert(report.includes(s.region+' reputation #'+s.rank));assert(report.includes('Specialty review overdue.'));}
// Historical snapshots without the new optional evidence still render.
const old={...data[0]};delete old.specialties;assert.match(renderSampleReport(old),/TEST SAMPLE/);
console.log('PASS: specialty evidence retained in simulated deliveries and older order snapshots remain compatible.');
