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
assert.doesNotMatch(landingText,/69156699|pkucare\.com|tel:|mailto:|CNY 900|feeItems/);
assert.match(landingText,/\/hospitals\/pumch/);
const publicScript=await(await built.fetch(new Request('https://careatlas.example/discovery.js'),gated)).text();
for(const h of hospitals)assert.ok(!publicScript.includes(h.name),'Hospital name leaked in public coverage');
assert.doesNotMatch(publicScript,/feeItems|checkout_url|contactInfo|localStorage|sessionStorage/);
assert.equal((await built.fetch(new Request('https://careatlas.example/app.js'),gated)).status,401);
assert.equal((await built.fetch(new Request('https://careatlas.example/methodology.html'),gated)).status,401);
assert.equal((await built.fetch(new Request('https://careatlas.example/hospitals/pumch'),gated)).status,200);
const huashanPreview=await built.fetch(new Request('https://careatlas.example/hospitals/huashan'),gated);
assert.equal(huashanPreview.status,200);
assert.doesNotMatch(await huashanPreview.text(),/Middle Wulumuqi Road/);
const searchGuide=await built.fetch(new Request('https://careatlas.example/conditions.html'),gated);
assert.equal(searchGuide.status,200);
assert.match(searchGuide.headers.get('x-robots-tag'),/index, follow/);
const guideHTML=await searchGuide.text();
assert.match(guideHTML,/rel="canonical"/);
for(const topic of topics)assert.ok(guideHTML.includes(topic.source),'Missing condition source');
for(const h of hospitals)assert.ok(!guideHTML.includes(h.name),'Paid hospital identity leaked in public guide');
assert.match(await(await built.fetch(new Request('https://careatlas.example/sitemap.xml'),{})).text(),/conditions\.html/);
const actionSource=fs.readFileSync('public/discovery.js','utf8');
const purchaseAction=vm.runInNewContext(actionSource.slice(0,actionSource.indexOf('const discoveryTopics'))+';discoveryPurchaseAction');
const accessHref=vm.runInNewContext(actionSource.slice(0,actionSource.indexOf('const discoveryTopics'))+';discoveryAccessHref',{URL,URLSearchParams});
const discoveryPage='https://careatlas.example/';
assert.equal(accessHref(discoveryPage,{},'?utm_source=google'),'/access.html?utm_source=google');
assert.equal(accessHref(discoveryPage+'?utm_source=youtube',{},'?utm_source=google'),'/access.html?utm_source=youtube');
assert.equal(accessHref(discoveryPage,{globalPrivacyControl:true},'?utm_source=google'),'/access.html');
assert.equal(accessHref(discoveryPage+'?utm_source=private',{},'?utm_source=google'),'/access.html');

const approvedStatus={purchaseAvailable:true,canCreateCheckout:true,entitlement:{active:false},offer:{product:'all-information-seven-days',currency:'USD',amountMinor:500,durationHours:168,autoRenew:false}};
assert.match(purchaseAction(200,approvedStatus).label,/Continue/);
assert.match(purchaseAction(200,{...approvedStatus,entitlement:{active:true}}).message,/Do not purchase again/);
assert.match(purchaseAction(200,{...approvedStatus,canCreateCheckout:false}).message,/Do not create a second/);
assert.equal(purchaseAction(401,null).href,'/signin-with-chatgpt?return_to=%2Faccess.html');
assert.doesNotMatch(purchaseAction(401,null).href,/condition|department|adult|child/);
for(const data of [null,{}, {...approvedStatus,offer:{...approvedStatus.offer,amountMinor:300}}])assert.doesNotMatch(purchaseAction(200,data).label,/Continue/);
assert.doesNotMatch(purchaseAction(503,null).label,/Continue/);
assert.match(actionSource,/fetch\('\/api\/information\/status'/);
assert.doesNotMatch(actionSource,/JSON\.stringify|fetch\([^\n]*condition|checkouts/);
assert.match(purchaseAction(503,{code:'sales_closed'}).message,/Sales are not open yet/);

// A paid deployment must not submit inaccessible content to crawlers.
const paidMap=await(await built.fetch(new Request('https://careatlas.example/sitemap.xml'),gated)).text();
const paidPaths=[...paidMap.matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(paidPaths,['/','/conditions.html','/language.html','/china-hospital-appointments.html','/china-medical-costs.html','/planning-medical-care-china.html','/english-speaking-hospital-services-china.html','/beijing-hospital-appointment-foreign-passport.html','/shanghai-hospital-appointment-foreign-passport.html','/thyroid-surgery-cost-hefei-china.html','/cataract-surgery-cost-china.html','/beijing-hospital-foreign-passport-registration-guide.html','/shanghai-hospital-international-department-cost-guide.html','/china-emergency-translation-and-interpreter-guide.html',...hospitals.map(h=>'/hospitals/'+h.id)]);
for(const path of paidPaths){const r=await built.fetch(new Request('https://careatlas.example'+path),gated);assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'index, follow');}
assert(!paidMap.includes('/budget.html'));assert(!paidMap.includes('/methodology.html'));
