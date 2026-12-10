// Private, authenticated TEST ONLY workflow. No provider SDKs, payment credentials or external calls.
export function createHandler(assets,hospitals,renderInfoPage,accessPolicy,accessStoreFactory,informationTestRoutesFactory,informationLiveRoutesFactory,privacyExporter,budgetRateReader,publicDiscoveryPaths=['/','/conditions.html','/language.html'],operationsFactory,renderHospitalPreviewPage=null){
 const operationsRoutes=operationsFactory?.();
 const informationTestRoutes=informationTestRoutesFactory?.(hospitals);
 const informationLiveRoutes=informationLiveRoutesFactory?.(hospitals);
 const security={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com"};
 const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{...security,'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 const guardedHTML=html=>html.includes('</head>')?html.replace('</head>','<script src="/access-guard.js" defer></script></head>'):html+'<script src="/access-guard.js" defer></script>';
 const known=id=>hospitals.find(h=>h.id===id);
 const expired=(o,now=Date.now())=>now>=Date.parse(o.created)+30*86400000;
 const fingerprint=async(owner,key)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('test-delete-v1|'+owner+'|'+key))),b=>b.toString(16).padStart(2,'0')).join('');
 const view=o=>({id:o.id,hospital:o.hospital,payment:o.payment,service:o.service,revision:o.revision,created:o.created,archived:!!o.archived,expiresAt:new Date(Date.parse(o.created)+30*86400000).toISOString(),retentionExpired:expired(o),mode:'TEST ONLY — no money moved',sku:'test-research-sample',amountMinor:500,currency:'USD',testAmountOnly:true});
 return {async fetch(req,env){try{
  const url=new URL(req.url),path=url.pathname;
  if(path.startsWith('/api/operations/'))return operationsRoutes?operationsRoutes.fetch(req,env):json({available:false},503);
  if(path==='/indexnow-key.txt'){
   const key=env.INDEXNOW_VERIFICATION_KEY;
   return typeof key==='string'&&/^[a-f0-9]{32}$/.test(key)?new Response(key,{headers:{...security,'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store'}}):new Response('Not found',{status:404,headers:security});
  }
  if(path==='/api/privacy/export'){
   if(req.method!=='GET')return json({error:'Method not allowed'},405);
   const owner=req.headers.get('oai-authenticated-user-id');
   if(!owner)return json({error:'Sign in to export your account records'},401);
   // Account selection is exclusively platform-controlled, never a query value.
   if(url.search)return json({error:'Account selectors are not accepted'},400);
   if(!env.DB||!privacyExporter)return json({error:'Account export unavailable'},503);
   try{
    const records=await privacyExporter(env.DB,{owner,mode:'live'});
    return new Response(JSON.stringify(records,null,2),{headers:{...security,'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','Content-Disposition':'attachment; filename="china-medical-guide-account.json"'}});
   }catch{return json({error:'Account export unavailable; no records were deleted'},503);}
  }
  // LIVE access always uses the same refund-aware store as payment delivery.
  // A flag/configuration failure must not silently fall back to legacy grants.
  const liveAccess=env.DODO_INFORMATION_LIVE_ENABLED==='true';
  const paywalled=env.INFORMATION_PAYWALL==='enabled'||liveAccess;
  const entitlementFor=async owner=>{
   if(liveAccess){if(!informationLiveRoutes?.entitlementFor)throw Error('Live access unavailable');return informationLiveRoutes.entitlementFor(owner,env);}
   const store=env.ACCESS_STORE||(env.INFORMATION_ACCESS_DB&&accessStoreFactory?accessStoreFactory(env.INFORMATION_ACCESS_DB):null);
   return store&&accessPolicy?accessPolicy(await store.forOwner(owner),owner):null;
  };
  if(path.startsWith('/api/information/'))return informationLiveRoutes?await informationLiveRoutes.fetch(req,env):json({error:'Live sales are not enabled'},503);
  if(path.startsWith('/api/information-test/'))return informationTestRoutes?await informationTestRoutes.fetch(req,env):json({error:'Information payment sandbox is unavailable'},503);
  if(paywalled&&['/','/index.html'].includes(path)){
   const owner=req.headers.get('oai-authenticated-user-id');
   if(owner){
    const entitlement=await entitlementFor(owner);
    if(!entitlement)return json({error:'Information access is not configured'},503);
    if(entitlement.active){
     const asset=assets['/index.html'];
     if(!asset)return json({error:'Information page is unavailable'},503);
     return new Response(guardedHTML(asset.body),{headers:{...security,'Content-Type':asset.type,'Cache-Control':'no-store'}});
    }
   }
   const discovery=assets['/discovery.html'];
   return discovery?new Response(discovery.body,{headers:{...security,'X-Robots-Tag':'index, follow','Content-Type':discovery.type,'Cache-Control':'no-store'}}):new Response('<h1>China Medical Guide</h1><p>Seven-day information access required.</p><a href="/access.html">Check access</a>',{headers:{...security,'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
  }
  const hasHospitalPreview=typeof renderHospitalPreviewPage==='function';
  const freeSamplePath='/hospitals/pumch';
  const gatedInformation=paywalled&&(
   ['/app.js','/demo.js','/demo.html','/methodology.html','/journey.html','/journey.js','/budget.html','/budget.js','/budget-planning.js','/hainan.js','/preparation.html','/hainan.html','/records-outline.txt','/budget-outline.txt','/source-manifest.json'].includes(path)||path==='/api/budget/rate'||(!hasHospitalPreview&&path.startsWith('/hospitals/'))||path.startsWith('/api/demo'));
  if(gatedInformation){
   const denied=(message,status)=>{
    if(path.startsWith('/hospitals/')||path.endsWith('.html'))return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Information access</title><main><h1>Information access</h1><p>'+message+'</p><p><a href="/access.html">Check your seven-day access</a></p><p>Check current purchase availability and your saved order before paying. Do not pay again to resolve an access problem.</p></main></html>',{status,headers:{...security,'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
    return json({error:message},status);
   };
   const owner=req.headers.get('oai-authenticated-user-id');
   if(!owner)return denied('Sign in to access information',401);
   const entitlement=await entitlementFor(owner);
   if(!entitlement)return denied('Information access is not configured',503);
   if(!entitlement.active)return denied('Seven-day information access required',403);
  }
  if(path==='/api/budget/rate'){
   if(req.method!=='GET')return json({error:'Method not allowed'},405);
   if([...url.searchParams.keys()].some(k=>!['base','quote'].includes(k)))return json({error:'Only currency codes accepted'},400);
   if(!budgetRateReader)return json({error:'Reference rate unavailable'},503);
   try{return json(await budgetRateReader(url.searchParams.get('base'),url.searchParams.get('quote')));}
   catch{return json({error:'Reference rate unavailable or stale; no conversion was made'},503);}
  }
  if(['/api/access/information','/api/access/status'].includes(path)){
   if(req.method!=='GET')return json({error:'Method not allowed'},405);
   const owner=req.headers.get('oai-authenticated-user-id');
   if(!owner)return json({error:'Sign in to check access'},401);
   const entitlement=await entitlementFor(owner);
   if(!entitlement)return json({error:'Information access is not configured'},503);
   if(!entitlement.active)return json({error:'No active seven-day access'},403);
   return path==='/api/access/status'?json({entitlement,serverNow:new Date().toISOString()}):json({entitlement,hospitals});
  }
  // A public sitemap must never advertise URLs requiring paid access.
  if(path==='/sitemap.xml'&&paywalled){
   const asset=assets[path];if(!asset)return new Response('Not found',{status:404,headers:security});
   const allowed=new Set(publicDiscoveryPaths);
   const body=asset.body.replace(/<url>[\s\S]*?<\/url>/g,entry=>{
    const loc=entry.match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1];
    if(!loc)return '';
    try{return allowed.has(new URL(loc).pathname)?entry:'';}catch{return '';}
   });
   return new Response(body,{headers:{...security,'Content-Type':asset.type,'Cache-Control':'no-store'}});
  }
  if(path==='/robots.txt')return new Response('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://careatlas-china-liyue.exquisitegem1.chatgpt.site/sitemap.xml\n',{headers:{...security,'Content-Type':'text/plain'}});
  const publicPage=publicDiscoveryPaths.includes(path)||['/conditions.html','/language.html','/','/index.html','/journey.html','/budget.html','/methodology.html','/preparation.html','/hainan.html','/sitemap.xml','/llms.txt'].includes(path)||hospitals.some(h=>path==='/hospitals/'+h.id);
  const pageSecurity={...security,'X-Robots-Tag':publicPage&&!gatedInformation?'index, follow':'noindex, nofollow',...(gatedInformation?{'Cache-Control':'no-store'}:{})};
  if(path.startsWith('/hospitals/')&&renderInfoPage){
   const h=known(path.slice('/hospitals/'.length));
   if(!h)return new Response('Record not found',{status:404,headers:security});
   if(hasHospitalPreview&&paywalled){
    if(path===freeSamplePath)return new Response(renderInfoPage(h,new Date(),{isFreeSample:true}),{headers:{...security,'X-Robots-Tag':'index, follow','Content-Type':'text/html;charset=utf-8'}});
    const owner=req.headers.get('oai-authenticated-user-id');
    if(owner){
     const entitlement=await entitlementFor(owner);
     if(entitlement?.active)return new Response(guardedHTML(renderInfoPage(h)),{headers:{...security,'X-Robots-Tag':'noindex, nofollow','Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
    }
    return new Response(renderHospitalPreviewPage(h),{headers:{...security,'X-Robots-Tag':'index, follow','Content-Type':'text/html;charset=utf-8'}});
   }
   return new Response(gatedInformation?guardedHTML(renderInfoPage(h)):renderInfoPage(h),{headers:{...pageSecurity,'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
  }
  if(!path.startsWith('/api/demo')){const asset=assets[path==='/'?'/index.html':path];return asset?new Response(gatedInformation&&asset.type.startsWith('text/html')?guardedHTML(asset.body):asset.body,{headers:{...pageSecurity,'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}}):new Response('Not found',{status:404,headers:security});}
  const owner=req.headers.get('oai-authenticated-user-id');if(!owner)return json({error:'The test workflow did not receive a signed-in account. Open the site in your signed-in session and reload the page.'},401);
  if(!env.DB)return json({error:'Test persistence is unavailable. No order was created.'},503);
  if(req.method==='POST'&&(req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json'))return json({error:'Same-origin JSON required'},403);
  if(req.method==='GET'&&path==='/api/demo/orders'){const result=await env.DB.prepare('SELECT * FROM demo_orders WHERE owner = ? ORDER BY created DESC LIMIT 100').bind(owner).all();return json({orders:result.results.map(view),persistence:'server database'});}
  if(req.method!=='POST')return json({error:'Method not allowed'},405);
  if(Number(req.headers.get('Content-Length'))>1000)return json({error:'Request too large'},413);
  const reader=req.body?.getReader();let raw='',size=0;const decoder=new TextDecoder();if(reader){while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1000){await reader.cancel();return json({error:'Request too large'},413)}raw+=decoder.decode(value,{stream:true})}raw+=decoder.decode();}
  let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
  if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Invalid request'},400);
  if(path==='/api/demo/orders'){
   if(Object.keys(body).some(k=>!['hospital','requestId'].includes(k))||!known(body.hospital)||typeof body.requestId!=='string'||! /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId))return json({error:'Select a listed hospital; no personal fields accepted'},400);
   const marker=await fingerprint(owner,body.requestId);const deleted=await env.DB.prepare('SELECT fingerprint FROM deleted_test_requests WHERE fingerprint = ? AND expires_at > ?').bind(marker,new Date().toISOString()).first();if(deleted)return json({error:'This test request was deleted. Use a new request to create another order.'},410);
   const old=await env.DB.prepare('SELECT * FROM demo_orders WHERE owner = ? AND request_key = ?').bind(owner,body.requestId).first();if(old){if(old.hospital!==body.hospital)return json({error:'Retry key belongs to a different hospital selection'},409);return json({order:view(old)},200);}
   const o={id:crypto.randomUUID(),owner,hospital:body.hospital,payment:'unpaid',service:'not_started',revision:0,created:new Date().toISOString()};
   const inserted=await env.DB.prepare('INSERT INTO demo_orders (id, owner, hospital, payment, service, revision, created, request_key, snapshot) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM demo_orders WHERE owner = ?) < 100 AND NOT EXISTS (SELECT 1 FROM deleted_test_requests WHERE fingerprint = ? AND expires_at > ?) ON CONFLICT(owner, request_key) DO NOTHING').bind(o.id,owner,o.hospital,o.payment,o.service,o.revision,o.created,body.requestId,JSON.stringify(known(o.hospital)),owner,marker,new Date().toISOString()).run();
   const stored=await env.DB.prepare('SELECT * FROM demo_orders WHERE owner = ? AND request_key = ?').bind(owner,body.requestId).first();if(!stored)return json({error:'Test-order limit reached'},429);if(stored.hospital!==body.hospital)return json({error:'Retry key belongs to a different hospital selection'},409);return json({order:view(stored)},inserted.meta.changes?201:200);
  }
  if(path==='/api/demo/delete'){
   if(Object.keys(body).some(k=>!['id','revision','confirmation'].includes(k))||body.confirmation!=='DELETE_TEST_ORDER'||typeof body.id!=='string'||!Number.isInteger(body.revision))return json({error:'Explicit test-order deletion confirmation required'},400);
   const o=await env.DB.prepare('SELECT * FROM demo_orders WHERE id = ? AND owner = ?').bind(body.id,owner).first();if(!o)return json({error:'Order not found or already deleted'},404);if(o.revision!==body.revision)return json({error:'Order changed; refresh and confirm deletion again'},409);
   const marker=await fingerprint(owner,o.request_key||o.id),now=new Date(),expiry=new Date(now.getTime()+90*86400000).toISOString();
   const result=await env.DB.batch([
    env.DB.prepare('INSERT INTO deleted_test_requests (fingerprint, deleted_at, expires_at) SELECT ?, ?, ? FROM demo_orders WHERE id = ? AND owner = ? AND revision = ? ON CONFLICT(fingerprint) DO NOTHING').bind(marker,now.toISOString(),expiry,o.id,owner,o.revision),
    env.DB.prepare('DELETE FROM demo_orders WHERE id = ? AND owner = ? AND revision = ?').bind(o.id,owner,o.revision)
   ]);if(result[1].meta.changes!==1)return json({error:'Order changed; refresh and confirm deletion again'},409);
   return json({deleted:true,receiptExpiresAt:expiry,notice:'Test order and source snapshot deleted. A pseudonymous retry-prevention fingerprint remains with a 90-day expiry target. Automatic physical cleanup is not enabled in this private preview. Existing downloads and platform logs are not erased.'});
  }
  if(path!=='/api/demo/transition')return json({error:'Not found'},404);
  if(Object.keys(body).some(k=>!['id','revision','action'].includes(k))||typeof body.id!=='string'||!Number.isInteger(body.revision))return json({error:'Invalid transition'},400);
  const o=await env.DB.prepare('SELECT * FROM demo_orders WHERE id = ? AND owner = ?').bind(body.id,owner).first();if(!o)return json({error:'Order not found'},404);
  if(o.revision!==body.revision)return json({error:'Order changed; refresh before continuing'},409);
  if(expired(o)&&!['archive','restore'].includes(body.action))return json({error:'The 30-day test period expired. You may archive or permanently delete this test order; sample access has ended.'},410);
  if(body.action==='deliver_sample'&&!o.snapshot)return json({error:'No preserved sample source exists for this test order'},409);
  let payment=o.payment,service=o.service,archived=o.archived||0;
  if(body.action==='archive'&&!archived)archived=1;
  else if(body.action==='restore'&&archived)archived=0;
  else if(archived)return json({error:'Restore this archived test order before changing it'},409);
  else 
  if(body.action==='simulate_paid'&&payment==='unpaid')payment='simulated_paid';
  else if(body.action==='prepare_sample'&&payment==='simulated_paid'&&service==='not_started')service='sample_ready';
  else if(body.action==='deliver_sample'&&payment==='simulated_paid'&&['sample_ready','sample_delivered'].includes(service))service='sample_delivered';
  else if(body.action==='simulate_refund'&&payment==='simulated_paid'){payment='simulated_refunded';service='access_revoked';}
  else return json({error:'Transition not permitted'},409);
let report=null;
  if(body.action==='deliver_sample') report=renderSampleReport(JSON.parse(o.snapshot));
  const changed=await env.DB.prepare('UPDATE demo_orders SET payment = ?, service = ?, archived = ?, revision = revision + 1 WHERE id = ? AND owner = ? AND revision = ?').bind(payment,service,archived,o.id,owner,o.revision).run();if(changed.meta.changes!==1)return json({error:'Order changed; refresh before continuing'},409);
  const updated={...o,payment,service,archived,revision:o.revision+1};  return json({order:view(updated),report});
 }catch{return json({error:'Test service unavailable; reload to inspect saved state before retrying.'},503)}}};
}

// Render from the immutable order snapshot, but evaluate age at download time.
export function renderSampleReport(h, now=new Date()) {
 // Suppress the retired ranking-only primary reference in legacy snapshots without altering stored records.
 if(/^https:\/\/fdygs\.q-health\.cn\//.test(h.source||''))h={...h,source:'https://fdygs.q-health.cn/',service:'Hospital information — independent specialty classification pending',note:'Ranking data is omitted. Query the official publisher directly; confirm hospital services using independent hospital sources.'};
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 const historical=Boolean(h.validOn&&day>h.validOn);
 const age=(Date.parse(now.toISOString().slice(0,10)+'T00:00:00Z')-Date.parse(h.checked+'T00:00:00Z'))/86400000;
 const freshness=Number.isFinite(age)?(age>7?'Review overdue. Reconfirm before use.':'Within the seven-day webpage-review window. This is not live confirmation.'):'Review date unavailable. Reconfirm before use.';
 const lines=['TEST SAMPLE — NOT A PURCHASED REPORT',
 'This is an automatically assembled demonstration, not completed paid research or hospital liaison.',
 'No money moved. No hospital contacted. No medical advice.',
 'Snapshot contents are preserved from test-order creation; they are not refreshed by downloading. Ranking data is omitted under the current publication policy.',
 'Status evaluated on '+day+' (China time). Recheck status if using this saved file later.',
 '',h.name,h.city,h.service||'',
 '', 'COST AND SCOPE',
 (historical?'Historical example: ':'Published reference: ')+(h.price||(h.feeItems?.length?'Selected fee items below; no total quote':'No verified price available')),
 h.validOn?(historical?'Past appointment date '+h.validOn+'; not a current quote.':'Appointment-specific example for '+h.validOn+'; reconfirm availability.'):(h.priceLabel||'Treatment total not verified'),
 h.scope,h.note,
 '', 'SOURCE AND FRESHNESS',
 'Source: '+h.source,
 'Source reviewed: '+h.checked+' (UTC)',
 freshness,
 'Review date is not the price effective date. Reconfirm all fees and availability.',
 'Publication date: '+(h.publishedDate||'not shown or captured')+'. Price effective date: '+(h.effectiveDate||'not established')+'.',
 h.reviewStatus||'Official webpage reviewed; no telephone confirmation.'];
 for(const f of h.feeItems||[])lines.push('', 'SCOPED FEE ITEM: '+f.kind, f.label+': '+f.value, f.scope, 'Code: '+(f.code||'not recorded'), 'Source: '+f.source, 'Reviewed: '+f.checked+' (UTC); publication: '+(f.publishedDate||'not established')+'; effective date: '+(f.effectiveDate||'not established'), ((Date.parse(now.toISOString().slice(0,10))-Date.parse(f.checked))/86400000>7?'Fee item review overdue.':'Recheck within seven days.'),f.effectiveDate&&day>f.effectiveDate?'Historical price example — not current.':'');
 if(h.bookingInfo)lines.push('', 'OFFICIAL BOOKING GUIDE — NOT AN INTEGRATION',h.bookingInfo.source,h.bookingInfo.instructions,'Guide reviewed '+h.bookingInfo.checked+' (UTC); '+h.bookingInfo.status+'. No booking or queue tracking tested.');
 if(h.extraSource)lines.push('Additional source: '+h.extraSource);
 if(h.contactInfo)lines.push('', 'SEPARATE APPOINTMENT GUIDE',h.contactInfo.text,'Source: '+h.contactInfo.source,'Published: '+(h.contactInfo.published||'not stated')+'; reviewed: '+h.contactInfo.checked+' (UTC). This separate review does not refresh the price record above.');
 if(h.insuranceInfo){
  const insuranceAge=(Date.parse(now.toISOString().slice(0,10))-Date.parse(h.insuranceInfo.checked))/86400000;
  lines.push('','HOSPITAL PAYMENT AND INSURANCE',h.insuranceInfo.text,'Source: '+h.insuranceInfo.source,'Reviewed: '+h.insuranceInfo.checked+' (UTC); publication: '+(h.insuranceInfo.published||'not stated')+'.',insuranceAge>7?'Insurance review overdue. Reconfirm the hospital agreement and individual policy.':'Recorded insurance webpage review does not establish individual coverage.');
 }
 lines.push('', 'EXTERNAL RANKING INQUIRY', 'Ranking data is not reproduced. Query the official publisher: https://fdygs.q-health.cn/');
 lines.push('', 'NOT YET VERIFIED','Hospital response / appointment / clinical assessment: NOT obtained.','Remaining work: agree research scope, reconfirm sources and missing prices, human review, then approved delivery.','This sample cannot assess treatment suitability, guarantee admission, establish a full treatment estimate or determine travel eligibility.');
 return lines.join('\n');
}
