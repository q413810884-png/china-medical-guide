// Test packaged public acquisition pages with real directory names as leak sentinels.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import handler from '../dist/server/index.js';
import {createHandler} from '../worker/handler.mjs';
import {submitIndexNow} from '../scripts/submit-indexnow.mjs';
import {renderAcquisitionPages,withSocialMetadata} from '../scripts/acquisition-pages.mjs';
const content=JSON.parse(fs.readFileSync('content/acquisition-guides.json','utf8'));
const offer=JSON.parse(fs.readFileSync('content/service-offer.json','utf8'));
const source=fs.readFileSync('public/app.js','utf8');
const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const base='https://careatlas-china-liyue.exquisitegem1.chatgpt.site';
const env={INFORMATION_PAYWALL:'enabled'};
const call=path=>handler.fetch(new Request(base+path),env);
const sitemap=await(await call('/sitemap.xml')).text();
const paths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.deepEqual(paths,['/','/conditions.html','/language.html',...content.guides.map(guide=>guide.path),...hospitals.map(h=>'/hospitals/'+h.id)]);
assert.equal(new Set(paths).size,paths.length);
const datedPaths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map(([,url,date])=>[new URL(url).pathname,date]);
assert.equal(content.homeLastModified,'2026-12-10');
assert.deepEqual(datedPaths,[['/',content.homeLastModified],...content.guides.map(guide=>[guide.path,guide.lastModified])]);
const datedPaidPath='/hospitals/pkuih';
const sampleMap='<urlset><url><loc>'+base+'/</loc></url><url><loc>'+base+datedPaidPath+'</loc><lastmod>2026-12-03</lastmod></url></urlset>';
const sampleHandler=createHandler({'/sitemap.xml':{body:sampleMap,type:'application/xml'}},[]);
const guardedMap=await (await sampleHandler.fetch(new Request(base+'/sitemap.xml'),env)).text();
assert(!guardedMap.includes(datedPaidPath));
assert(guardedMap.includes('<loc>'+base+'/</loc>'));
const titles=new Set();
for(const guide of content.guides){
 assert(paths.includes(guide.path));
 const r=await call(guide.path);assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'index, follow');
 const body=await r.text();assert.equal((body.match(/<h1\b/g)||[]).length,1);
 assert(body.includes('rel="canonical" href="'+base+guide.path+'"'));
 assert.match(body,/<header class="guide-header"><a class="guide-brand" href="\/" data-campaign-navigation>.*<span lang="zh-Hans">中国医疗指南<\/span>.*<a href="\/language\.html">Language \/ 语言<\/a><\/header>/);
 assert(body.includes('property="og:url" content="'+base+guide.path+'"'));
 assert.match(body,/itemtype="https:\/\/schema.org\/Article"/);
 assert.match(body,/<a class="primary" href="\/#check-coverage" data-campaign-coverage>Check directory coverage<\/a>/);
 assert.match(body,/Check your condition and adult\/child coverage/);
 assert.equal((body.match(/href="\/#check-coverage" data-campaign-coverage/g)||[]).length,2);
 assert.equal((body.match(/src="\/operations\.js\?v=/g)||[]).length,1);
 assert.match(body,/USD 5 plus applicable taxes/);
 for(const hospital of hospitals)assert(!body.includes(hospital.name),'Free guide leaked named hospital results');
 for(const id of guide.sources){
  const {url,checked}=content.sources[id];
  const due=new Date(`${checked}T00:00:00Z`);
  due.setUTCDate(due.getUTCDate()+content.reviewWindowDays);
  assert(body.includes(url.replaceAll('&','&amp;')));
  assert(body.includes(`Webpage checked ${checked} (UTC); recheck by ${due.toISOString().slice(0,10)}.`));
 }
 if(guide.deskQuestion){assert(body.includes('<details class="desk-question">'));assert(body.includes(guide.deskQuestion.zh));}
 if(guide.path==='/china-hospital-appointments.html'){
  assert.match(body,/outpatient hall for in-person registration/);
  assert.match(body,/Beijing 114/);
  assert.doesNotMatch(body,/supported Alipay and WeChat health services/);
 }
 if(guide.path==='/beijing-hospital-appointment-foreign-passport.html'){
  assert.match(body,/Beijing 114 outpatient appointment service/);
  assert.match(body,/participating hospitals/);
  assert.match(body,/首次登记应该去哪里/);
  assert.match(body,/data-campaign-coverage/);
 }
 if(guide.path==='/shanghai-hospital-appointment-foreign-passport.html'){
  assert.match(body,/Suishenban/);
  assert.match(body,/appointment link or patient-services phone number/);
  assert.match(body,/网上收不到验证码/);
  assert.match(body,/Bring the original passport/);
 }
 titles.add(body.match(/<title>([^<]+)<\/title>/)[1]);
 for(const other of content.guides.filter(candidate=>candidate!==guide))assert(body.includes('href="'+other.path+'" data-campaign-navigation'));
}
assert.equal(titles.size,content.guides.length);
assert(paths.includes('/english-speaking-hospital-services-china.html'));
const beijingPath='/beijing-hospital-appointment-foreign-passport.html';
assert(paths.includes(beijingPath));
for(const path of ['/','/conditions.html','/language.html']){
 const body=await(await call(path)).text();for(const guide of content.guides)assert(body.includes('href="'+guide.path+'"'));
 if(path==='/'){
  assert.equal((body.match(/class="discovery-guide-card"/g)||[]).length,content.guides.length);
  assert.match(body,/<details class="header-guide-menu"><summary>Free guides<\/summary><ul>/);
  assert.match(body,/href="\/english-speaking-hospital-services-china.html" data-campaign-navigation>Language<\/a>/);
 }
 assert.match(body,/property="og:title"/);assert.match(body,/name="twitter:card"/);
}
for(const path of ['/app.js','/demo.js','/api/access/information'])assert.equal((await call(path)).status,401);
assert.equal((await call('/hospitals/nonexistent-check')).status,404);
const freeSampleResp=await call('/hospitals/pumch');
assert.equal(freeSampleResp.status,200);
assert.equal(freeSampleResp.headers.get('X-Robots-Tag'),'index, follow');
const freeSampleBody=await freeSampleResp.text();
assert(freeSampleBody.includes('FREE FULL SAMPLE RECORD'));
assert(freeSampleBody.includes('69156699'));
for(const hospital of hospitals.filter(h=>h.id!=='pumch')){
 const previewResp=await call('/hospitals/'+hospital.id);
 assert.equal(previewResp.status,200,`Expected 200 preview for ${hospital.id}`);
 assert.equal(previewResp.headers.get('X-Robots-Tag'),'index, follow');
 const previewBody=await previewResp.text();
 assert(previewBody.includes('rel="canonical" href="'+base+'/hospitals/'+hospital.id+'"'));
 assert(previewBody.includes('/access.html'));
 assert(previewBody.includes('/hospitals/pumch'));
 assert(!previewBody.includes('tel:'),`Preview leaked tel: for ${hospital.id}`);
 assert(!previewBody.includes('mailto:'),`Preview leaked mailto: for ${hospital.id}`);
 assert(!previewBody.includes(hospital.source),`Preview leaked source URL for ${hospital.id}`);
 if(hospital.extraSource)assert(!previewBody.includes(hospital.extraSource),`Preview leaked extraSource for ${hospital.id}`);
 if(hospital.price)assert(!previewBody.includes(hospital.price),`Preview leaked price for ${hospital.id}`);
 if(hospital.note)assert(!previewBody.includes(hospital.note),`Preview leaked note for ${hospital.id}`);
 if(hospital.scope)assert(!previewBody.includes(hospital.scope),`Preview leaked scope for ${hospital.id}`);
 for(const ch of hospital.contactInfo?.channels||[])assert(!previewBody.includes(ch.value),`Preview leaked contact value for ${hospital.id}`);
 if(hospital.contactInfo?.text)assert(!previewBody.includes(hospital.contactInfo.text),`Preview leaked contact text for ${hospital.id}`);
 if(hospital.bookingInfo?.instructions)assert(!previewBody.includes(hospital.bookingInfo.instructions),`Preview leaked booking instructions for ${hospital.id}`);
 if(hospital.bookingInfo?.source)assert(!previewBody.includes(hospital.bookingInfo.source),`Preview leaked booking source for ${hospital.id}`);
 for(const fee of hospital.feeItems||[])assert(!previewBody.includes(fee.value),`Preview leaked fee value for ${hospital.id}`);
 for(const ref of hospital.informationReferences||[])assert(!previewBody.includes(ref.text),`Preview leaked ref text for ${hospital.id}`);
}
const activeBuyerResp=await handler.fetch(new Request(base+'/hospitals/pkuih',{headers:{'oai-authenticated-user-id':'paid-buyer'}}),{...env,ACCESS_STORE:{forOwner:async()=>[{owner:'paid-buyer',paymentId:'SYNTHETIC_BUYER_CHECK',product:'all-information-seven-days',status:'paid',paidAt:new Date().toISOString()}]}});
assert.equal(activeBuyerResp.status,200);
assert.equal(activeBuyerResp.headers.get('X-Robots-Tag'),'noindex, nofollow');
const activeBuyerBody=await activeBuyerResp.text();
assert(activeBuyerBody.includes('pub-gjyygjylzx-gw@pkucare.com'));
const newestDate=[content.homeLastModified,content.reviewed,...content.guides.map(g=>g.lastModified),...Object.values(content.sources).map(s=>s.checked)].filter(Boolean).sort().at(-1);
const args={offer,hospitals,now:new Date(`${newestDate}T12:00:00Z`)};
const future=new Date(args.now);future.setUTCDate(future.getUTCDate()+1);
for(const mutate of [c=>c.sources.beijing.url='javascript:alert(1)',c=>c.sources.beijing.url='https://english.beijing.gov.cn.evil.invalid/',c=>c.sources.beijing.checked=future.toISOString().slice(0,10),c=>c.guides[1].path=c.guides[0].path,c=>c.guides[0].lastModified=future.toISOString().slice(0,10),c=>c.homeLastModified=future.toISOString().slice(0,10)]){
 const invalid=structuredClone(content);mutate(invalid);assert.throws(()=>renderAcquisitionPages(invalid,args));
}
const escaped=structuredClone(content);escaped.guides[0].sections[0].paragraphs=['<script>synthetic attack</script>'];
assert.match(renderAcquisitionPages(escaped,args)[escaped.guides[0].path].body,/&lt;script&gt;/);
assert.doesNotMatch(withSocialMetadata('<head><title>A &amp; B</title><meta name="description" content="&quot;x&quot;"></head>','/'),/content=""x""/);
console.log('PASS: anonymous indexable discovery pages; unique metadata, sources, links and purchase handoff; paid records stay protected; invalid/unsafe sources rejected. No search ranking or social publication proven.');

// Ownership token is exposed only at the dedicated public verification route.
assert.equal((await call('/indexnow-key.txt')).status,404);
const verification=await handler.fetch(new Request(base+'/indexnow-key.txt'),{...env,INDEXNOW_VERIFICATION_KEY:'1'.repeat(32)});
assert.equal(verification.status,200);assert.equal(await verification.text(),'1'.repeat(32));assert.match(verification.headers.get('x-robots-tag'),/noindex/);
let posts=0;const transport=async url=>url.endsWith('/indexnow-key.txt')?new Response('1'.repeat(32)):handler.fetch(new Request(url),env);
const poster=async(url,options)=>{posts++;assert.equal(url,'https://api.indexnow.org/indexnow');const body=JSON.parse(options.body);assert.equal(body.urlList.length,paths.length);assert.equal(body.host,new URL(base).host);assert.equal(body.key,'1'.repeat(32));assert(body.urlList.every(url=>paths.includes(new URL(url).pathname)));return new Response('',{status:202});};
assert.equal((await submitIndexNow({fetcher:transport,poster})).submitted,false);assert.equal(posts,0);
const accepted=await submitIndexNow({submit:true,fetcher:transport,poster});assert.equal(accepted.pendingVerification,true);assert.equal(accepted.received,true);assert.equal(accepted.indexingProven,false);assert.equal(posts,1);
await assert.rejects(()=>submitIndexNow({submit:true,fetcher:async url=>url.endsWith('sitemap.xml')?new Response('<loc>'+base+'/hospitals/pkuih</loc>'):transport(url),poster}),/Sitemap/);
await assert.rejects(()=>submitIndexNow({submit:true,fetcher:transport,poster:async()=>new Response('',{status:429})}),/HTTP 429/);
console.log('PASS: IndexNow defaults to no submission, validates the public URL set and live page visibility; verification-file isolation and 202/429 semantics. Synthetic transport only.');
