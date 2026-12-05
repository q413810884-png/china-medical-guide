import assert from 'node:assert/strict';import handler from '../dist/server/index.js';import {renderInfoPage} from '../worker/pages.mjs';
const origin='https://careatlas-china-liyue.exquisitegem1.chatgpt.site';
const home=await handler.fetch(new Request(origin+'/'),{}),html=await home.text();assert.match(home.headers.get('Content-Security-Policy'),/object-src 'none'/);assert.equal(home.headers.get('X-Robots-Tag'),'index, follow');assert.match(html,/Skip to main content/);assert.match(html,/aria-labelledby="dialogTitle"/);const links=[...html.matchAll(/href="(\/hospitals\/[^\"]+)"/g)];assert.equal(links.length,30);
for(const [,link] of links){const r=await handler.fetch(new Request(origin+link),{}),body=await r.text();assert.equal(r.status,200);assert.match(body,/<h1>/);assert.match(body,/<link rel="canonical"/);assert.match(body,/index,follow/);assert.match(body,/Reviewed 2026-11-/);assert.match(body,/not a price effective date/);}
const bad=await handler.fetch(new Request(origin+'/hospitals/nonexistent'),{});assert.equal(bad.status,404);const robots=await handler.fetch(new Request(origin+'/robots.txt'),{});assert.match(await robots.text(),/Disallow: \//);
const fake={id:'dated',name:'Test',city:'City',service:'Service',validOn:'2026-11-17',price:'CNY 900',checked:'2026-11-15',note:'Example',scope:'Single visit',source:'https://example.com',sourceName:'Official example'};assert.match(renderInfoPage(fake,new Date('2026-11-17T16:00:00Z')),/Historical example/);assert.doesNotMatch(renderInfoPage(fake,new Date('2026-11-17T15:00:00Z')),/Historical example/);assert.match(renderInfoPage(fake,new Date('2026-11-23T01:00:00Z')),/Review overdue/);
console.log('PASS: 30 server-rendered source pages, canonical and unique headings, source dates, public indexing headers, robots API exclusion, CSP, missing record 404, dated-price/freshness boundaries.');
const ruijinSourceReview=await (await handler.fetch(new Request(origin+'/hospitals/ruijin'),{})).text();
for(const text of ['French, Japanese, Korean and Nepali','disagree on inpatient floors','confirm the assigned ward directly','Passport/guardian requirements','November 2027','2026-11-24','french.shanghai.gov.cn/fr-Healthcare/20250815/a77394075c10491982a88d11bad4d81f.html'])assert(ruijinSourceReview.includes(text),text);
const bchLanguageReview=await (await handler.fetch(new Request(origin+'/hospitals/bch'),{})).text();
for(const text of ['directory separately lists English','hospital-wide listing does not confirm','interpreter charges','publication/update date was not captured','2026-11-21 UTC','english.beijing.gov.cn/quickguideservices/medicalguide/othermedicalinstitutions/202312/t20231220_3505780.html'])assert(bchLanguageReview.includes(text),text);

const pkuih=await (await handler.fetch(new Request(origin+'/hospitals/pkuih'),{})).text();assert.match(pkuih,/Appointment Confirmation Letter/);assert.match(pkuih,/not other Peking University hospitals/);assert.match(pkuih,/never to this preview/);
const guide=await (await handler.fetch(new Request(origin+'/methodology.html'),{})).text();
for(const term of ['id="shanghai-appointments"','mobile SMS verification code','basic Chinese','does not establish overseas-number support','foreign-passport app eligibility','not tested registration','May 26, 2026','November 16, 2026','does not refresh any hospital price record'])assert(guide.includes(term),term);
assert.match(guide,/20260805\/d57788398d424f318a5d18610ee035db.html/);
for(const [,link] of links){const body=await (await handler.fetch(new Request(origin+link),{})).text();assert.equal(body.includes('methodology.html#shanghai-appointments'),body.includes('Shanghai</span>'));}
assert(html.includes('methodology.html#shanghai-appointments'));
console.log('PASS: Shanghai guide official citation/date, SMS/language/eligibility caveats and Shanghai-only detail links.');
const manifestResponse=await handler.fetch(new Request(origin+'/source-manifest.json'),{});assert.equal(manifestResponse.status,200);assert.equal(manifestResponse.headers.get('X-Robots-Tag'),'noindex, nofollow');const manifest=await manifestResponse.json();assert.equal(manifest.records.length,30);assert.deepEqual(manifest.errors,[]);assert(manifest.records.every(r=>/^[a-f0-9]{64}$/.test(r.sha256)));assert(guide.includes('/source-manifest.json'));assert(manifest.records.find(r=>r.id==='qhtk').secondarySource.includes('/176587/'));
console.log('PASS: private source-manifest route, 30 fingerprints and source-review queue.');

assert.match(html, /methodology.html#visa-confirmation/);
assert.match(guide, /id="visa-confirmation"/);
assert.match(guide, /Visa or visa-free eligibility for an individual trip remains unconfirmed/);
assert.match(guide, /Recheck by November 23, 2026/);
assert.doesNotMatch(guide, /<!--GUIDE:/);
for (const entry of manifest.guides) {
 const rendered=(entry.id.startsWith('hospital-')||entry.id==='transit-country-list'||entry.id.startsWith('visa-care-'))?await (await handler.fetch(new Request(origin+'/journey.html'),{})).text():entry.id.startsWith('hainan-')?await (await handler.fetch(new Request(origin+'/hainan.html'),{})).text():entry.id==='records-preparation'?await (await handler.fetch(new Request(origin+'/preparation.html'),{})).text():guide;
 assert(rendered.includes('id="' + entry.id + '"'));
 assert(rendered.includes('href="' + entry.source + '"'));
 assert(rendered.includes(entry.scope));
}
assert.equal(manifest.guides.length, 21);
const sitemap=await (await handler.fetch(new Request(origin+'/sitemap.xml'),{})).text();
for(const path of ['/preparation.html','/hainan.html']){
 const response=await handler.fetch(new Request(origin+path),{}),body=await response.text();
 assert.equal(response.headers.get('X-Robots-Tag'),'index, follow');assert.match(body,/content="index,follow"/);
 assert(body.includes('rel="canonical" href="'+origin+path+'"'));assert(sitemap.includes('<loc>'+origin+path+'</loc>'));
}
assert(!sitemap.includes('/access.html'));assert(!sitemap.includes('/demo.html'));
for(const path of ['/preparation.html','/hainan.html','/records-outline.txt','/budget-outline.txt'])assert(html.includes('href="'+path+'"'),path+' must be reachable from the homepage');
const insurancePage=await (await handler.fetch(new Request(origin+'/hospitals/gzufh'),{})).text();
assert.match(insurancePage,/id="insurance"/);assert.match(insurancePage,/insurance-direct-billing/);assert.match(insurancePage,/individual policy/);
const overdueInsurance=renderInfoPage({id:'fixture',name:'Fixture',insuranceInfo:{text:'Unconfirmed policy',checked:'2026-11-01',published:null,source:'https://example.com/insurance'}},new Date('2026-11-20T00:00:00Z'));
assert.match(overdueInsurance,/Insurance review overdue/);
console.log('PASS: both editorial guides share manifest provenance, render confirmation limits and review dates, and are reachable from the directory.');

const demoPage = await (await handler.fetch(new Request(origin+'/demo.html'),{})).text();
assert.match(demoPage, /href="\/signin-with-chatgpt\?return_to=%2Fdemo.html" target="_top"/);
assert.match(demoPage, /id="signInPrompt" hidden/);

const regional=await (await handler.fetch(new Request(origin+'/hospitals/szthird'),{})).text();
assert.doesNotMatch(regional,/reputation #|news2023/);assert.match(regional,/does not prove the outpatient service/);assert.match(regional,/https:\/\/fdygs.q-health.cn\//);
const eyes=await (await handler.fetch(new Request(origin+'/hospitals/zoc'),{})).text();assert.doesNotMatch(eyes,/reputation #/);assert.match(eyes,/Ranking data is not reproduced/);assert.match(eyes,/premiercare@gzzoc.com/);
assert.match(html,/id="specialty"/);assert.match(html,/Filters use independently sourced service categories/);
console.log('PASS: specialty evidence and practical access limits appear in actual generated Worker responses.');

for (const id of ['bch','chfu','gzwch','szch']) {
 const body=await (await handler.fetch(new Request(origin+'/hospitals/'+id),{})).text();
 assert.match(body,/id="booking"/);assert.match(body,/Consultation and treatment fee breakdown/);assert.match(body,/chief-physician clinic tariffs have not been individually verified/);assert.match(body,/completed booking have NOT been tested/);assert.match(body,/rel="noopener noreferrer"/);
 if(id==='chfu'){assert.match(body,/mailto:appointment_chfu@fudan.edu.cn/);assert.match(body,/mailto:texu64931121@163.com/);assert.match(body,/No email sent/);assert.doesNotMatch(body,/Direct retrieval returned HTTP 420|retrieval unresolved/);assert.match(body,/Official contact information — separately reviewed/);}
}
const gz=await (await handler.fetch(new Request(origin+'/hospitals/gzwch'),{})).text();assert.match(gz,/href="https:\/\/ihis.gzfezx.com\/fyfwh-web\/public\/category_7.html"/);assert.match(gz,/dates inconsistent/);
const deposit=await (await handler.fetch(new Request(origin+'/hospitals/qhtk'),{})).text();assert.match(deposit,/Inpatient deposit, not consultation or treatment price/);
console.log('PASS: official exit links, source failures, unavailable fees, deposit separation and no untested booking claim.');

const childTariff=await (await handler.fetch(new Request(origin+'/hospitals/shchildren'),{})).text();
for(const term of ['CNY 15 additional / visit','CNY 25 additional / visit','CNY 68 / bed-day','CNY 1,200 / day','CNY 700 / day','2026-11-20','not Children’s Hospital of Fudan University','Add-ons are not complete fees','effective date: not established'])assert(childTariff.includes(term),term);
const otherChild=await (await handler.fetch(new Request(origin+'/hospitals/chfu'),{})).text();assert(!otherChild.includes('CNY 68 / bed-day'));
assert.match(await (await handler.fetch(new Request(origin+'/hospitals/pkuph'),{})).text(),/International-patient ward reference/);
console.log('PASS: ordinary add-ons, special tiers, bed/care separation, publication-vs-effective dates, and no tariff attribution to another children’s hospital.');

const cancer=await (await handler.fetch(new Request(origin+'/hospitals/sysucc'),{})).text();assert.match(cancer,/CNY 200 \/ visit/);assert.match(cancer,/CNY 300 \/ visit/);assert.match(cancer,/CNY 1,030 \/ bed-day/);assert.match(cancer,/Selected fee items above; no total quote/);

const westchina=await (await handler.fetch(new Request(origin+'/hospitals/westchina'),{})).text();
for(const term of ['Chengdu','四川大学华西医院','+86 28 85422788','visa-support inquiries','not a verified direct specialty booking line','Official booking channels','+86 28 85422408','email verification','valid foreign passport','Google Play availability as forthcoming','Conflicting App availability guidance','not evidence of a comprehensive children','No verified price available'])assert(westchina.includes(term),term);

const {readFileSync:readJourneyFile}=await import('node:fs');
const {runInNewContext:runJourney}=await import('node:vm');
const journeySource=readJourneyFile('public/journey.js','utf8');
const transit=runJourney(journeySource.slice(0,journeySource.indexOf('const transitCountrySelect'))+';({countries:transitCountries,check:transitListResult})');
assert.equal(transit.countries.length,57);assert.equal(new Set(transit.countries).size,57);
for(const country of ['United States','Vietnam','Kyrgyzstan'])assert.match(transit.check(country,'ordinary','onward'),/appears in the sourced/);
assert.match(transit.check('Other / not listed','ordinary','onward'),/not matched/);
assert.match(transit.check('Canada','ordinary','return'),/does not meet/);
assert.match(transit.check('Canada','other','onward'),/requires an ordinary passport/);
assert.match(transit.check('Canada','ordinary','unknown'),/actual onward route first/);
assert.match(transit.check('','ordinary','onward'),/Choose a passport/);
assert.match(transit.check('Canada','ordinary','onward'),/Medical care and companion eligibility are not established/);
console.log('PASS: sourced transit-country lookup boundaries; no immigration approval or external submission.');

const portData=runJourney(journeySource.slice(0,journeySource.indexOf('const transitCountrySelect'))+';({ports:transitPorts,check:transitPortResult})');
assert.equal(portData.ports.length,65);assert.equal(new Set(portData.ports.map(p=>p.region)).size,24);assert.equal(new Set(portData.ports.map(p=>p.id)).size,65);
assert.match(portData.check('62'),/Chengdu Tianfu/);assert.match(portData.check('62'),/11 cities/);assert.match(portData.check('62'),/not permission to visit anywhere/);
assert.match(portData.check('54'),/Taiyuan City and Datong City/);assert.doesNotMatch(portData.check('54'),/area for this row: Shanxi Province/);
assert.match(portData.check('48'),/West Kowloon/);assert.match(portData.check('65'),/Mohan Railway/);assert.match(portData.check('other'),/not matched/);

const medicalEntry=await (await handler.fetch(new Request(origin+'/journey.html'),{})).text();
for(const phrase of ['mission-specific','not a universal minimum budget','not automatic S2 conversion','more than six months','companion needs a separate determination','published in 2019'])assert(medicalEntry.includes(phrase),phrase);

for(const phrase of ['Our checkout is not enabled','A linked card does not prove','Direct billing does not establish a lower treatment price','A promised refund is not money received','hospital-payment'])assert(medicalEntry.includes(phrase),phrase);

const szchPage=await (await handler.fetch(new Request(origin+'/hospitals/szch'),{})).text();for(const phrase of ['+86 755 83936101','not a dedicated international-patient','TLS certificate verification','Published route','foreign-passport requirements','No verified price available'])assert(szchPage.includes(phrase),phrase);

const jiahuiPage=await (await handler.fetch(new Request(origin+'/hospitals/jiahui'),{})).text();for(const phrase of ['2024 outpatient','CNY 500–1,500','CNY 1,800 / scan','brain-stem MRI','confirm the intended body region','CNY 4,000 / day','not a current-price guarantee','not all CT examinations','not itemized','no insured/self-pay price difference verified'])assert(jiahuiPage.toLowerCase().includes(phrase.toLowerCase()),phrase);

const tongjiPage=await (await handler.fetch(new Request(origin+'/hospitals/whtongji'),{})).text();for(const phrase of ['ims@tjh.tjmu.edu.cn','ggims@tjh.tjmu.edu.cn','1095 Jiefang Avenue','501 Gaoxin Avenue','not Shanghai Tongji','footer number is fax','No verified price available'])assert(tongjiPage.includes(phrase),phrase);

assert.match(await (await handler.fetch(new Request(origin+'/hospitals/pkuih'),{})).text(),/href="tel:\+861069006999"/);
assert.match(tongjiPage,/href="mailto:ims@tjh.tjmu.edu.cn"/);assert.doesNotMatch(tongjiPage,/href="tel:.*83662640/);

const tianjinPage=await (await handler.fetch(new Request(origin+'/hospitals/tjmuch'),{})).text();for(const phrase of ['18 August 2025','Building D','Building C','extension 6699','extension 3240','overseas-card payment by mobile POS','does not verify acceptance of every foreign card','No verified price available'])assert(tianjinPage.includes(phrase),phrase);assert.match(tianjinPage,/href="tel:\+862223359010"/);

const lecheng=await (await handler.fetch(new Request(origin+'/hainan.html'),{})).text();for(const phrase of ['entry permission does not approve','not general retail access','not a patient checkout','have not verified an individual product','not establish permission to export','old fixed photo/video-upload schedule','issued 25 March 2023'])assert(lecheng.includes(phrase),phrase);
assert.doesNotMatch(lecheng,/P020250708424197526730/);

for(const [id,number] of [['huashan','+862162483986'],['ruijin','+862164678970'],['eent','+862164377134'],['shchildren','+862152976370']]){const page=await (await handler.fetch(new Request(origin+'/hospitals/'+id),{})).text();assert(page.includes('href="tel:'+number+'"'));if(id==='shchildren'){for(const term of ['tel:+862152976386','tel:+862162793211','mailto:tezhenbu@shchildren.com.cn','inpatient inquiries','English, Japanese, Mandarin and Shanghainese'])assert(page.includes(term),term);}else assert(page.includes('not a verified direct line or schedule for every specialty')||id==='ruijin');if(id==='ruijin'){for(const term of ['Read 2026-11-24','href="mailto:vip@rjh.com.cn"','It lists English service','Passport/guardian requirements','c1033495f786489db7adbad3a62c3ecf.html'])assert(page.includes(term),term);}else assert(page.includes('Reviewed '+(id==='shchildren'?'2026-11-23':'2026-11-16'))||id==='eent');}

const currentZhongshan=await (await handler.fetch(new Request(origin+'/hospitals/zhongshan'),{})).text();
for(const phrase of ['href="tel:4006260121"','href="mailto:customer.service@zs-hospital.sh.cn"','123 Yixueyuan Road','differs from the older government directory','including passport','guardian documents','Reviewed 2026-11-20','No verified price available'])assert(currentZhongshan.includes(phrase),phrase);
const huashanBooking=await (await handler.fetch(new Request(origin+'/hospitals/huashan'),{})).text();assert(huashanBooking.includes('not a zero consultation, registration or treatment price'));assert(huashanBooking.includes('does not establish foreign-passport acceptance'));
const thirdBooking=await (await handler.fetch(new Request(origin+'/hospitals/szthird'),{})).text();for(const phrase of ['published 2021','does not prove that the international/special outpatient service','no verified admission-deposit amount','must not be presented as foreign-patient admission rules'])assert(thirdBooking.includes(phrase),phrase);

for(const [id,phone,scope] of [['friendship','+861080838436','not China–Japan Friendship Hospital'],['bch','+861059616263','overseas phone registration, languages and charges directly'],['tiantan','+861059976611','not proof of an international-clinic']]){const body=await (await handler.fetch(new Request(origin+'/hospitals/'+id),{})).text();assert(body.includes('href="tel:'+phone+'"'));assert(body.includes(scope));}

// Public search entry pages must have one unambiguous self-canonical and description.
const titles=new Set();
for(const [,url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)){
 const response=await handler.fetch(new Request(url),{}),body=await response.text();
 assert.equal(response.status,200,url);
 const canonical=[...body.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)];
 assert.equal(canonical.length,1,url+' canonical count');
 assert(canonical[0][0].includes('href="'+url+'"'),url+' self canonical');
 assert.equal([...body.matchAll(/<meta\b[^>]*name="description"[^>]*>/g)].length,1,url+' description count');
 assert.equal([...body.matchAll(/<h1\b/g)].length,1,url+' heading count');
 const title=body.match(/<title>([^<]+)<\/title>/)?.[1];
 assert(title&&!titles.has(title),url+' distinct title');titles.add(title);
}
console.log('PASS: every sitemap page returns 200 with one self-canonical, description, h1 and distinct title. Local Worker only, not search-engine indexing.');

for(const [,link] of links){
 const body=await (await handler.fetch(new Request(origin+link),{})).text();
 assert(body.indexOf('id="practical-info"')<body.indexOf('id="booking"'),link+' practical information first');
 for(const term of ['id="foreign-prep"','id="fee-evidence"','overseas phone and SMS','foreign passport','not a claim that every document is required','Published channels do not confirm current service or a successful booking','Campus, hours and contact notes'])assert(body.includes(term),link+' '+term);
 const practical=body.slice(body.indexOf('id="practical-info"'),body.indexOf('<h2>Service categories and external ranking inquiry'));
 assert.match(practical,/(tel:|mailto:)/,link+' actionable contact');
}
console.log('PASS: every hospital has contact-first practical information, official booking/fee anchors and a clearly unconfirmed foreign-patient question list. Local rendering, not hospital confirmation.');

for(const term of ['id="beijing-general-fees"','50 + 10','50 + 30','50 + 50','AAAA0005JSX01','AAAA0011','not a bed/room price','gross reference ceilings','27 June 2026','11 July 2026'])assert(guide.includes(term),term);
for(const id of ['bch','pumch']){const body=await(await handler.fetch(new Request(origin+'/hospitals/'+id),{})).text();assert(body.includes('/methodology.html#beijing-general-fees'));}
const bchRegional=manifest.records.find(r=>r.id==='bch');assert.equal(bchRegional.feeItems.length,0);assert.equal(manifest.records.reduce((n,r)=>n+r.feeItems.length,0),58);
