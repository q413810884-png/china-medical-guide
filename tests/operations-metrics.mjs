import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import vm from 'node:vm';
import {createOperationsMetrics,metricDay} from '../worker/operations-metrics.mjs';
const db=new DatabaseSync(':memory:');
try{
 for(const file of fs.readdirSync('drizzle').filter(x=>/^000[0-6]_.*\.sql$/.test(x)).sort())db.exec(fs.readFileSync('drizzle/'+file,'utf8'));
 db.prepare('INSERT INTO deleted_test_requests VALUES(?,?,?)').run('synthetic-existing','2026-11-01','2027-01-01');
 const before=db.prepare("SELECT name,sql FROM sqlite_master ORDER BY name").all();
 const old=db.prepare('SELECT * FROM deleted_test_requests').all();
 const proposal=fs.readFileSync('drizzle/0007_first_sharon_ventura.sql','utf8');
 assert.doesNotMatch(proposal,/\b(?:DROP|ALTER|DELETE|UPDATE|INSERT|REPLACE)\s+(?:TABLE|FROM|INTO)?\s*(?:information_|demo_|deleted_)/i);
 db.exec('BEGIN');assert.throws(()=>db.exec(proposal+'; BAD SQL'));db.exec('ROLLBACK');assert.deepEqual(db.prepare("SELECT name,sql FROM sqlite_master ORDER BY name").all(),before);
 db.exec(proposal);assert.deepEqual(db.prepare('SELECT * FROM deleted_test_requests').all(),old);
 for(const row of before)assert.deepEqual(db.prepare('SELECT name,sql FROM sqlite_master WHERE name=?').get(row.name),row);
 const DB={
  prepare(sql){
   return {bind(...args){
    const stmt=db.prepare(sql);
    return {
     run:()=>stmt.run(...args),
     all:()=>({results:stmt.all(...args)})
    };
   }};
  },
  async batch(statements){
   db.exec('BEGIN');
   try{
    const results=statements.map(statement=>statement.run());
    db.exec('COMMIT');
    return results;
   }catch(error){
    db.exec('ROLLBACK');
    throw error;
   }
  }
 };
 const env={DB,OPERATIONS_METRICS_ENABLED:'true',OPERATIONS_OWNER_EMAIL:'owner@example.invalid'};
 const route=createOperationsMetrics({now:()=>new Date('2026-11-24T16:00:00Z')});
 const payload={event:'coverage_check',page:'discovery',channel:'youtube'};
 const request=(body=payload,headers={})=>new Request('https://example.invalid/api/operations/metrics',{method:'POST',headers:{Origin:'https://example.invalid','Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 const send=async(body,headers,e=env)=>route.fetch(request(body,headers),e);
 assert.equal(metricDay(new Date('2026-11-24T15:59:59Z')),'2026-11-24');assert.equal(metricDay(new Date('2026-11-24T16:00:00Z')),'2026-11-25');
 assert.equal((await send(payload,{},{})).status,503);
 const config=await route.fetch(new Request('https://example.invalid/api/operations/config'),{});assert.deepEqual(await config.json(),{enabled:false});
 for(const headers of [{Origin:'https://other.invalid'},{'Content-Type':'text/plain'}])assert.equal((await send(payload,headers)).status,403);
 for(const body of [null,[],{...payload,condition:'private-input'},{...payload,owner:'ACCOUNT'},{...payload,event:'diagnosis'},{...payload,page:'access'},{...payload,channel:'https://private.invalid/path'}])assert.equal((await send(body,{})).status,400);
 assert.equal((await send({x:'x'.repeat(300)},{})).status,413);
 for(const headers of [{'Sec-GPC':'1'},{DNT:'1'}])assert.equal((await (await send(payload,headers)).json()).accepted,false);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_daily_metrics').get().n,0);
 await Promise.all(Array.from({length:12},()=>send(payload,{})));
 assert.deepEqual({...db.prepare('SELECT * FROM information_daily_metrics').get()},{day:'2026-11-25',...payload,count:12});
 db.exec('UPDATE information_daily_metrics SET count=100000');await send(payload,{});assert.equal(db.prepare('SELECT count FROM information_daily_metrics').get().count,100000);
 const report=headers=>new Request('https://example.invalid/api/operations/report',{headers});
 assert.equal((await route.fetch(report({}),env)).status,401);
 assert.equal((await route.fetch(report({'oai-authenticated-user-id':'OTHER','oai-authenticated-user-email':'other@example.invalid'}),env)).status,403);
 const ownerHeaders={'oai-authenticated-user-id':'OWNER','oai-authenticated-user-email':'owner@example.invalid'};
 const response=await route.fetch(report(ownerHeaders),env);const output=await response.json();assert.equal(response.status,200);assert.equal(output.rows.length,1);assert.equal(output.from,'2026-10-27');assert.equal(output.through,'2026-11-25');assert.equal(response.headers.get('Cache-Control'),'no-store');
 assert.equal((await route.fetch(new Request('https://example.invalid/api/operations/report?owner=OTHER',{headers:ownerHeaders}),env)).status,400);
 const broken={...env,DB:{prepare(){throw Error('missing table');}}};assert.equal((await send(payload,{},broken)).status,503);assert.equal((await route.fetch(report(ownerHeaders),broken)).status,503);
 for(const count of [0,100001,1.5])assert.throws(()=>db.prepare('INSERT INTO information_daily_metrics VALUES(?,?,?,?,?)').run('2026-11-24','access_open','access','direct',count));
 assert.deepEqual(db.prepare('SELECT * FROM deleted_test_requests').all(),old);
 // Exercise the shipped browser script with synthetic DOM and real JS execution.
 // This verifies data minimisation, not hosted browser identity or traffic.
 const browserCode=fs.readFileSync('public/operations.js','utf8');
 async function browser({enabled=true,privacy=false,doNotTrack='0',path='/',source='youtube',referrer='',coverageLinks=[],urlAPI=URL,beforeConfig}={}){
  const requests=[],listeners={};const url=new URL(path,'https://example.invalid');
  url.searchParams.set('condition','PRIVATE_CONDITION');
  if(source!==null)url.searchParams.set('utm_source',source);
  const href=url.href;
  const signIn={href:'/signin-with-chatgpt?return_to=%2Faccess.html'};
  const document={referrer,querySelectorAll:()=>coverageLinks,getElementById(id){
   if(id==='accessSignIn')return signIn;
   return {addEventListener:(event,fn)=>{listeners[id]=fn;}};
  }};
  vm.runInNewContext(browserCode,{navigator:{globalPrivacyControl:privacy,doNotTrack},location:{pathname:path,href},URL:urlAPI,URLSearchParams,AbortSignal,document,fetch:async(url,options)=>{
   requests.push({url,options});
   if(url==='/api/operations/config'&&beforeConfig){
    await new Promise(resolve=>setImmediate(resolve));
    beforeConfig(listeners,requests);
   }
   return {ok:true,json:async()=>({enabled})};
  }});
  await new Promise(resolve=>setImmediate(resolve));return {requests,listeners,coverageLinks,signIn};
 }
 const off=await browser({enabled:false});await off.listeners.discoveryCheck();assert.equal(off.requests.length,1);
 const privacy=await browser({privacy:true});assert.equal(privacy.requests.length,0);
 const discovery=await browser();discovery.listeners.discoveryCheck();await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(JSON.parse(discovery.requests[1].options.body),payload);assert.equal(discovery.requests[0].options.credentials,'omit');assert.equal(discovery.requests[1].options.credentials,'same-origin');assert(!JSON.stringify(discovery.requests).includes('PRIVATE_CONDITION'));
 const access=await browser({path:'/access.html',source:'arbitrary-private-value'});assert.deepEqual(JSON.parse(access.requests[1].options.body),{event:'access_open',page:'access',channel:'other'});await access.listeners.purchaseBegin();assert.equal(JSON.parse(access.requests[2].options.body).event,'checkout_prepare');
 const accessURL=href=>new URL(href,'https://example.invalid');
 const signInReturn=href=>accessURL(href).searchParams.get('return_to');
 const taggedAccess=await browser({path:'/access.html',enabled:false});
 assert.equal(accessURL(taggedAccess.signIn.href).pathname,'/signin-with-chatgpt');
 assert.equal(signInReturn(taggedAccess.signIn.href),'/access.html?utm_source=youtube');
 assert(!taggedAccess.signIn.href.includes('PRIVATE_CONDITION'));
 assert.equal(signInReturn(access.signIn.href),'/access.html');
 for(const options of [{privacy:true},{doNotTrack:'1'}]){
  const privateAccess=await browser({path:'/access.html',...options});
  assert.equal(signInReturn(privateAccess.signIn.href),'/access.html');
  assert.equal(privateAccess.requests.length,0);
 }
 assert.equal((await browser({path:'/hospitals/private-id'})).requests.length,0);
 const coverageURL='https://example.invalid/#check-coverage';
 const guidePath='/planning-medical-care-china.html';
 const guide=await browser({path:guidePath,coverageLinks:[{href:coverageURL},{href:coverageURL}]});
 assert.equal(guide.requests.length,0);
 assert.deepEqual(guide.coverageLinks.map(link=>link.href),Array(2).fill('https://example.invalid/?utm_source=youtube#check-coverage'));
 for(const options of [{privacy:true},{source:'PRIVATE_VALUE'}]){
  const unchanged=await browser({path:guidePath,coverageLinks:[{href:coverageURL}],...options});
  assert.equal(unchanged.coverageLinks[0].href,coverageURL);
  assert.equal(unchanged.requests.length,0);
 }
 const googleReferrer='https://www.google.com/search?q=PRIVATE_QUERY';
 for(const referrer of [googleReferrer,'https://www.google.com/','https://google.com/']){
  const result=await browser({path:guidePath,source:null,referrer,coverageLinks:[{href:coverageURL},{href:'https://external.invalid/'}]});
  assert.equal(result.coverageLinks[0].href,'https://example.invalid/?utm_source=google#check-coverage');
  assert.equal(result.coverageLinks[1].href,'https://external.invalid/');
  assert.equal(result.requests.length,0);
 }
 for(const referrer of ['', 'https://google.com.lookalike.invalid/search', 'https://www.google.com/maps', 'http://www.google.com/', 'https://www.google.com:444/']){
  const unknown=await browser({source:null,referrer});
  await unknown.listeners.discoveryCheck();
  assert.equal(JSON.parse(unknown.requests[1].options.body).channel,'direct');
 }
 const tagged=await browser({path:'/access.html',source:'youtube',referrer:googleReferrer});
 assert.equal(JSON.parse(tagged.requests[1].options.body).channel,'youtube');
 const explicitUnknown=await browser({path:'/access.html',source:'unknown-private',referrer:googleReferrer});
 assert.equal(JSON.parse(explicitUnknown.requests[1].options.body).channel,'other');
 const fromGoogle=await browser({source:null,referrer:googleReferrer,coverageLinks:[{href:'https://example.invalid/access.html'}]});
 await fromGoogle.listeners.discoveryCheck();
 assert.equal(JSON.parse(fromGoogle.requests[1].options.body).channel,'google');
 assert.equal(fromGoogle.coverageLinks[0].href,'https://example.invalid/access.html?utm_source=google');
 assert(fromGoogle.requests.every(({options})=>options.referrerPolicy==='no-referrer'));
 assert.doesNotMatch(JSON.stringify(fromGoogle.requests),/PRIVATE_QUERY|PRIVATE_CONDITION/);
 class URLWithoutCanParse extends URL{static canParse=undefined;}
 const directGoogle=await browser({source:null,referrer:googleReferrer,urlAPI:URLWithoutCanParse});
 await directGoogle.listeners.discoveryCheck();
 assert.equal(JSON.parse(directGoogle.requests[1].options.body).channel,'google');
 for(const [path,id,event] of [['/','discoveryCheck','coverage_check'],['/access.html','purchaseBegin','checkout_prepare']]){
  for(const enabled of [true,false]){
   const early=await browser({path,source:null,referrer:googleReferrer,enabled,beforeConfig(listeners,requests){
    assert.equal(requests.length,1);
    void listeners[id]();
    assert.equal(requests.length,1);
   }});
   const expected=enabled?(path==='/'?[event]:['access_open',event]):[];
   const events=early.requests.slice(1).map(request=>JSON.parse(request.options.body));
   assert.deepEqual(events.map(x=>x.event),expected);
   assert(events.every(x=>x.channel==='google'));
  }
 }
 const googleAccess=await browser({path:'/access.html',source:'google'});
 assert.equal(signInReturn(googleAccess.signIn.href),'/access.html?utm_source=google');
 assert.equal(JSON.parse(googleAccess.requests[1].options.body).channel,'google');
 const googlePrivacy=await browser({path:guidePath,source:null,referrer:googleReferrer,privacy:true,coverageLinks:[{href:coverageURL}]});
 assert.equal(googlePrivacy.coverageLinks[0].href,coverageURL);
 assert.equal(googlePrivacy.requests.length,0);
 const built=(await import('../dist/server/index.js?operations-test')).default;
 assert.deepEqual(await (await built.fetch(new Request('https://example.invalid/api/operations/config'),{})).json(),{enabled:false});
 assert.equal((await built.fetch(request(),{})).status,503);
 const builtReport=await built.fetch(report(ownerHeaders),env);assert.equal(builtReport.status,200);

 // Verify 0008 additive migration, daily cv_vid cookie dedup, cross-day rotation & classification.
 const before0008=db.prepare("SELECT name,sql FROM sqlite_master ORDER BY name").all();
 const metricsBefore0008=db.prepare('SELECT * FROM information_daily_metrics').all();
 const migration0008=fs.readFileSync('drizzle/0008_overjoyed_chimera.sql','utf8');
 assert.doesNotMatch(migration0008,/\b(?:DROP|ALTER|DELETE|UPDATE|INSERT|REPLACE)\s+(?:TABLE|FROM|INTO)?\s*(?:information_|demo_|deleted_)/i);
 db.exec('BEGIN');assert.throws(()=>db.exec(migration0008+'; BAD SQL'));db.exec('ROLLBACK');
 assert.deepEqual(db.prepare("SELECT name,sql FROM sqlite_master ORDER BY name").all(),before0008);
 db.exec(migration0008);
 assert.deepEqual(db.prepare('SELECT * FROM information_daily_metrics').all(),metricsBefore0008);

 let currentTime=new Date('2026-12-06T01:00:00Z'); // 09:00 Asia/Shanghai on 2026-12-06
 const secretRoute=createOperationsMetrics({now:()=>currentTime});
 const secretEnv={...env,OPERATIONS_VISITOR_SECRET:'test-visitor-secret-32-chars-minimum!'};
 const uaBrowser='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36';
 const postDay1=(body,extraHeaders={})=>secretRoute.fetch(request(body,{'User-Agent':uaBrowser,...extraHeaders}),secretEnv);

 // First visit without cookie mints HttpOnly SameSite=Lax cv_vid cookie and writes human event.
 const firstHit=await postDay1({event:'coverage_check',page:'discovery',channel:'youtube'});
 assert.equal(firstHit.status,200);
 const setCookie=firstHit.headers.get('Set-Cookie')||'';
 assert.match(setCookie,/^cv_vid=[0-9a-f]{32}\.[0-9a-f]{64}; Path=\/; Max-Age=\d+; HttpOnly; SameSite=Lax; Secure$/);
 const cookiePair=setCookie.split(';')[0];

 // Second and third visits same day with the same cv_vid cookie reuse the signature (deduped to 1 visitor).
 const secondHit=await postDay1({event:'access_open',page:'access',channel:'youtube'},{Cookie:cookiePair});
 assert.equal(secondHit.headers.get('Set-Cookie'),null);
 const thirdHit=await postDay1({event:'checkout_prepare',page:'access',channel:'direct'},{Cookie:cookiePair});
 assert.equal(thirdHit.headers.get('Set-Cookie'),null);

 // Forged cookie is ignored and a fresh identity + Set-Cookie is minted.
 const forgedHit=await postDay1({event:'coverage_check',page:'discovery',channel:'google'},{Cookie:'cv_vid=00000000000000000000000000000000.deadbeef'});
 assert.match(forgedHit.headers.get('Set-Cookie')||'',/^cv_vid=/);
 assert.notEqual((forgedHit.headers.get('Set-Cookie')||'').split(';')[0],cookiePair);

 // Bot and owner self visits are excluded from human visitors.
 await postDay1({event:'coverage_check',page:'discovery',channel:'direct'},{'User-Agent':'curl/8.4.0'});
 await postDay1({event:'access_open',page:'access',channel:'direct'},ownerHeaders);

 // Yesterday's cookie does not validate on the next Shanghai day -> fresh identity & rotated signature.
 currentTime=new Date('2026-12-06T16:30:00Z'); // 00:30 Asia/Shanghai on 2026-12-07
 const nextDayHit=await postDay1({event:'coverage_check',page:'discovery',channel:'youtube'},{Cookie:cookiePair});
 const nextCookie=(nextDayHit.headers.get('Set-Cookie')||'').split(';')[0];
 assert.match(nextCookie,/^cv_vid=/);
 assert.notEqual(nextCookie,cookiePair);

 const visitorsResp=await secretRoute.fetch(new Request('https://example.invalid/api/operations/visitors',{headers:ownerHeaders}),secretEnv);
 assert.equal(visitorsResp.status,200);
 const visitorsJson=await visitorsResp.json();
 const day1=visitorsJson.days.find(d=>d.day==='2026-12-06');
 const day2=visitorsJson.days.find(d=>d.day==='2026-12-07');
 assert.equal(day1.visitors,2,'3 hits with same cookie + 1 forged cookie => 2 distinct human visitors');
 assert.equal(day1.human_events,4);
 assert.equal(day1.bot_events,1);
 assert.equal(day1.self_events,1);
 assert.equal(day1.distinct_signatures_sql,2);
 assert.equal(day2.visitors,1);
 const sigDay1=db.prepare("SELECT DISTINCT signature FROM information_visitor_events WHERE day='2026-12-06' AND visitor_class='human'").all().map(r=>r.signature);
 const sigDay2=db.prepare("SELECT DISTINCT signature FROM information_visitor_events WHERE day='2026-12-07' AND visitor_class='human'").all().map(r=>r.signature);
 assert.ok(!sigDay2.some(s=>sigDay1.includes(s)),'signatures must rotate across Shanghai days');

 const logResp=await secretRoute.fetch(new Request('https://example.invalid/api/operations/visitor-log',{headers:ownerHeaders}),secretEnv);
 assert.equal(logResp.status,200);
 const logLines=(await logResp.text()).trim().split('\n').map(line=>JSON.parse(line));
 assert.equal(logLines.length,7);

 // Also verify built Worker serves /api/operations/visitors with 0008 + secret.
 const builtVisitors=await built.fetch(new Request('https://example.invalid/api/operations/visitors',{headers:ownerHeaders}),secretEnv);
 assert.equal(builtVisitors.status,200);
 console.log('PASS LOCAL ONLY: additive migration/rollback and preservation, real SQLite aggregation, cv_vid cookie dedup & daily rotation, input privacy rejection, same-origin boundary, default closed, GPC/DNT, owner report, missing-table errors and caps. Hosted identity trust and production collection NOT_RUN.');
}finally{db.close();}
