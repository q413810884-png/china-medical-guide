import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {auditConditionTopics} from '../scripts/condition-audit.mjs';
const source=fs.readFileSync('public/app.js','utf8');
const {hospitals,topics}=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';({hospitals:data,topics:conditionTopics})');
assert.equal(auditConditionTopics(topics,hospitals,'2026-11-21').length,14);
for(const mutate of [t=>t[0].source='https://unreviewed.invalid/clinical-advice',t=>t[0].checked='2099-01-01',t=>t[0].departments=['Unverified department'],t=>t[0].aliases=['cataract']]){
 const changed=JSON.parse(JSON.stringify(topics));mutate(changed);assert.throws(()=>auditConditionTopics(changed,hospitals,'2026-11-21'));
}
const html=fs.readFileSync('public/index.html','utf8');assert.match(html,/<section id="explore" hidden>/);assert.match(html,/id="conditionInput"[^>]+maxlength="80"/);assert.doesNotMatch(html,/id="conditionInput"[^>]+name=/);
const nav=source.slice(source.indexOf('// Condition input stays'));
assert.doesNotMatch(nav,/fetch\(|localStorage|sessionStorage|location\.|URLSearchParams|console\.|\.download/);
assert.match(nav,/pagehide/);assert.match(nav,/Review overdue/);
console.log('PASS: navigation publication gates reject unreviewed sources, ambiguous aliases, future dates and nonexistent departments; condition UI has no form name or URL/storage/network code. Browser behavior verified separately.');
// Early purchase boundary: free coverage script must never carry directory rows.
const built=(await import('../dist/server/index.js?early-gate='+Date.now())).default;
const gated={INFORMATION_PAYWALL:'enabled'};
const landing=await built.fetch(new Request('https://careatlas.example/'),gated);
assert.equal(landing.status,200);
const landingText=await landing.text();assert.match(landingText,/discoveryCondition/);
for(const h of hospitals)assert.ok(!landingText.includes(h.name),'Hospital name leaked in free landing');
const publicScript=await(await built.fetch(new Request('https://careatlas.example/discovery.js'),gated)).text();
for(const h of hospitals)assert.ok(!publicScript.includes(h.name),'Hospital name leaked in public coverage');
assert.doesNotMatch(publicScript,/feeItems|checkout_url|contactInfo|localStorage|sessionStorage|fetch\(/);
assert.equal((await built.fetch(new Request('https://careatlas.example/app.js'),gated)).status,401);
assert.equal((await built.fetch(new Request('https://careatlas.example/hospitals/'+hospitals[0].id),gated)).status,401);
const searchGuide=await built.fetch(new Request('https://careatlas.example/conditions.html'),gated);
assert.equal(searchGuide.status,200);
assert.match(searchGuide.headers.get('x-robots-tag'),/index, follow/);
const guideHTML=await searchGuide.text();
assert.match(guideHTML,/rel="canonical"/);
for(const topic of topics)assert.ok(guideHTML.includes(topic.source),'Missing condition source');
for(const h of hospitals)assert.ok(!guideHTML.includes(h.name),'Paid hospital identity leaked in public guide');
assert.match(await(await built.fetch(new Request('https://careatlas.example/sitemap.xml'),{})).text(),/conditions\.html/);
