import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync,spawnSync} from 'node:child_process';
import {reviewTargets,createWorksheet,validateWorksheet,rebaseWorksheet} from '../scripts/source-review-workflow.mjs';
const records=[{id:'test',name:'Public fixture',source:'https://example.com/official',scope:'Fixture only',note:'No clinical claim',checked:'2026-11-19',retrievalStatus:'retrieved',contactInfo:{source:'https://example.com/contact',checked:'2026-11-19',published:null,text:'Fixture contact'},feeItems:[{source:'https://example.com/fee',checked:'2026-11-19',value:'Fixture amount',scope:'Fixture only'}]}];
const targets=reviewTargets(records,[]),created=new Date('2026-11-20T00:00:00Z'),now=new Date('2026-11-20T01:00:00Z');
const original=JSON.stringify(records),sheet=createWorksheet(targets,created);
assert.equal(targets.length,3);assert.equal(validateWorksheet(sheet,targets,now).counts.pending,3);
const done=structuredClone(sheet);done.items[0].review={outcome:'matches_claim',reviewedAtUTC:'2026-11-20T00:10:00Z',method:'webpage_only',finalURL:'https://example.com/official',evidence:'Synthetic test fixture, not a real review',notes:'Claim unchanged in fixture',secondsSpent:42};
assert.equal(validateWorksheet(done,targets,now).valid,true);assert.equal(validateWorksheet(done,targets,now).totalSeconds,42);
for(const mutation of [
 s=>delete s.items[0].claim,s=>s.items.push(s.items[0]),s=>s.items.pop(),s=>s.items[0].source='https://example.org',s=>s.items[0].claim.scope='altered',s=>s.items[0].review.reviewedAtUTC='2026-11-21T00:00:00Z',s=>s.items[0].review.reviewedAtUTC='2026-11-19T00:00:00Z',s=>s.items[0].review.evidence='',s=>s.items[0].review.finalURL='javascript:bad',s=>s.items[0].review.method='telephone_confirmed',s=>s.items[0].review.secondsSpent=0,s=>s.generatedAtUTC='bad',s=>s.generatedAtUTC='2026-11-21T00:00:00Z'
]){const invalid=structuredClone(done);mutation(invalid);assert.equal(validateWorksheet(invalid,targets,now).valid,false);}
const changed=structuredClone(records);changed[0].note='Changed maintained claim';assert.equal(validateWorksheet(done,reviewTargets(changed,[]),now).valid,false);
for(const outcome of ['change_needed','unavailable']){const copy=structuredClone(done);copy.items[0].review.outcome=outcome;if(outcome==='unavailable')copy.items[0].review.finalURL=null;assert.equal(validateWorksheet(copy,targets,now).valid,true);}
const revised=structuredClone(records);revised[0].note='New main claim';revised[0].feeItems.push({...revised[0].feeItems[0],value:'New fee'});
const rebased=rebaseWorksheet(done,reviewTargets(revised,[]),now);assert.equal(rebased.summary.reset,1);assert.equal(rebased.summary.added,1);assert.equal(rebased.worksheet.items[0].review.outcome,'pending');assert.equal(rebased.worksheet.generatedAtUTC,done.generatedAtUTC);assert.equal(validateWorksheet(rebased.worksheet,reviewTargets(revised,[]),now).valid,true);
const unchanged=rebaseWorksheet(done,targets,now);assert.deepEqual(unchanged.worksheet.items[0].review,done.items[0].review);assert.equal(unchanged.summary.counts.matches_claim,1);assert.equal(unchanged.summary.totalSeconds,42);assert.equal(unchanged.worksheet.items[0].review.reviewedAtUTC,'2026-11-20T00:10:00Z');
const removed=rebaseWorksheet(done,targets.slice(1),now);assert.equal(removed.summary.removed,1);assert.equal(removed.summary.counts.matches_claim,0);
const tampered=structuredClone(done);tampered.items[0].claim.note='tampered';assert.throws(()=>rebaseWorksheet(tampered,targets,now));assert.throws(()=>rebaseWorksheet(done,targets,created));assert.deepEqual(done.items[0].review,unchanged.worksheet.items[0].review);
assert.equal(JSON.stringify(records),original);
// Topic mapping, aliases and scope share the same immutable editorial receipt.
const topics=[{id:'fixture-topic',source:'https://www.nei.nih.gov/health-information/eye-health',aliases:['fixture diagnosis'],departments:['Ophthalmology'],scope:'Broad navigation only',checked:'2026-11-19'}];
const combined=reviewTargets(records,[],topics),topicSheet=createWorksheet(combined,created);assert.equal(combined.length,4);assert.equal(combined.at(-1).targetId,'condition/fixture-topic');
const topicDone=structuredClone(topicSheet);topicDone.items.at(-1).review=structuredClone(done.items[0].review);assert.equal(validateWorksheet(topicDone,combined,now).valid,true);
const changedTopics=structuredClone(topics);changedTopics[0].aliases.push('new phrase');assert.equal(validateWorksheet(topicDone,reviewTargets(records,[],changedTopics),now).valid,false);
const topicRebase=rebaseWorksheet(topicDone,reviewTargets(records,[],changedTopics),now);assert.equal(topicRebase.summary.reset,1);assert.equal(topicRebase.worksheet.items.at(-1).review.outcome,'pending');
// Exercise the real CLI against maintained public content; no external fetch or source update.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'careatlas-review-'));
try{
 const output=path.join(dir,'pending.json'),before=fs.readFileSync('public/app.js','utf8');
 execFileSync(process.execPath,['scripts/review-sources.mjs','--worksheet',output]);
 const receipt=JSON.parse(fs.readFileSync(output,'utf8'));assert(receipt.items.length>50);assert.equal(receipt.items.filter(i=>i.targetId.startsWith('condition/')).length,14);assert(receipt.items.every(i=>i.review.outcome==='pending'));
 const result=JSON.parse(execFileSync(process.execPath,['scripts/review-sources.mjs','--validate-review',output],{encoding:'utf8'}));assert.equal(result.valid,true);assert.equal(result.counts.pending,receipt.items.length);assert.equal(result.totalSeconds,0);
 const compact=JSON.parse(execFileSync(process.execPath,['scripts/review-sources.mjs','--validate-review',output,'--summary'],{encoding:'utf8'}));assert.deepEqual(compact.counts,result.counts);assert.equal(compact.actions.review_required,receipt.items.length);assert.equal(compact.totalSeconds,0);assert(!('results' in compact));
 const rebasedPath=path.join(dir,'rebased.json');execFileSync(process.execPath,['scripts/review-sources.mjs','--rebase-review',output,rebasedPath]);const fromCLI=JSON.parse(fs.readFileSync(rebasedPath,'utf8'));assert.equal(fromCLI.items.length,receipt.items.length);assert(fromCLI.items.every(i=>i.review.outcome==='pending'));assert.equal(fromCLI.generatedAtUTC,receipt.generatedAtUTC);assert.notEqual(spawnSync(process.execPath,['scripts/review-sources.mjs','--rebase-review',output,rebasedPath]).status,0);assert.deepEqual(JSON.parse(fs.readFileSync(output,'utf8')),receipt);
 const grouped=JSON.parse(execFileSync(process.execPath,['scripts/review-sources.mjs','--source-groups'],{encoding:'utf8'}));const all=grouped.groups.flatMap(g=>g.targetIds);assert.equal(grouped.totalTargets,receipt.items.length);assert.equal(new Set(all).size,receipt.items.length);assert.deepEqual([...all].sort(),receipt.items.map(i=>i.targetId).sort());assert.equal(grouped.uniqueSources,grouped.groups.length);for(const g of grouped.groups)for(const id of g.targetIds)assert.equal(receipt.items.find(i=>i.targetId===id).source,g.source);
 const invalid=structuredClone(receipt);invalid.items.pop();const invalidPath=path.join(dir,'invalid.json');fs.writeFileSync(invalidPath,JSON.stringify(invalid));const rejected=spawnSync(process.execPath,['scripts/review-sources.mjs','--validate-review',invalidPath,'--summary'],{encoding:'utf8'});assert.equal(rejected.status,1);assert.equal(JSON.parse(rejected.stdout).valid,false);
 assert.notEqual(spawnSync(process.execPath,['scripts/review-sources.mjs','--worksheet',output]).status,0);assert.equal(fs.readFileSync('public/app.js','utf8'),before);
 console.log('PASS: offline receipts, stale/tampered/duplicate/missing target rejection, evidence/time validation, no overwrite or source-date updates. Synthetic completed reviews only.');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
