// Private, authenticated TEST ONLY workflow. No provider SDKs, payment credentials or external calls.
export function createHandler(assets,hospitals){
 const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 const known=id=>hospitals.find(h=>h.id===id);
 const view=o=>({id:o.id,hospital:o.hospital,payment:o.payment,service:o.service,revision:o.revision,created:o.created,mode:'TEST ONLY — no money moved',sku:'test-research-sample',amountMinor:500,currency:'USD',testAmountOnly:true});
 return {async fetch(req,env){try{
  const url=new URL(req.url),path=url.pathname;
  if(!path.startsWith('/api/demo')){const asset=assets[path==='/'?'/index.html':path];return asset?new Response(asset.body,{headers:{'Content-Type':asset.type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}}):new Response('Not found',{status:404});}
  const owner=req.headers.get('oai-authenticated-user-id');if(!owner)return json({error:'Sign in to this private Site to use the test workflow. No order was created.'},401);
  if(!env.DB)return json({error:'Test persistence is unavailable. No order was created.'},503);
  if(req.method==='POST'&&(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json')))return json({error:'Same-origin JSON required'},403);
  if(req.method==='GET'&&path==='/api/demo/orders'){const result=await env.DB.prepare('SELECT * FROM demo_orders WHERE owner = ? ORDER BY created DESC LIMIT 20').bind(owner).all();return json({orders:result.results.map(view),persistence:'server database'});}
  if(req.method!=='POST')return json({error:'Method not allowed'},405);
  const raw=await req.text();if(raw.length>1000)return json({error:'Request too large'},413);
  let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
  if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Invalid request'},400);
  if(path==='/api/demo/orders'){
   if(Object.keys(body).some(k=>k!=='hospital')||!known(body.hospital))return json({error:'Select a listed hospital; no personal fields accepted'},400);
   const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM demo_orders WHERE owner = ?').bind(owner).first();if(count.n>=100)return json({error:'Test-order limit reached'},429);
   const o={id:crypto.randomUUID(),owner,hospital:body.hospital,payment:'unpaid',service:'not_started',revision:0,created:new Date().toISOString()};
   await env.DB.prepare('INSERT INTO demo_orders (id, owner, hospital, payment, service, revision, created) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(o.id,owner,o.hospital,o.payment,o.service,o.revision,o.created).run();return json({order:view(o)},201);
  }
  if(path!=='/api/demo/transition')return json({error:'Not found'},404);
  if(Object.keys(body).some(k=>!['id','revision','action'].includes(k))||typeof body.id!=='string'||!Number.isInteger(body.revision))return json({error:'Invalid transition'},400);
  const o=await env.DB.prepare('SELECT * FROM demo_orders WHERE id = ? AND owner = ?').bind(body.id,owner).first();if(!o)return json({error:'Order not found'},404);
  if(o.revision!==body.revision)return json({error:'Order changed; refresh before continuing'},409);
  let payment=o.payment,service=o.service;
  if(body.action==='simulate_paid'&&payment==='unpaid')payment='simulated_paid';
  else if(body.action==='prepare_sample'&&payment==='simulated_paid'&&service==='not_started')service='sample_ready';
  else if(body.action==='deliver_sample'&&payment==='simulated_paid'&&['sample_ready','sample_delivered'].includes(service))service='sample_delivered';
  else if(body.action==='simulate_refund'&&payment==='simulated_paid'){payment='simulated_refunded';service='access_revoked';}
  else return json({error:'Transition not permitted'},409);
  const changed=await env.DB.prepare('UPDATE demo_orders SET payment = ?, service = ?, revision = revision + 1 WHERE id = ? AND owner = ? AND revision = ?').bind(payment,service,o.id,owner,o.revision).run();if(changed.meta.changes!==1)return json({error:'Order changed; refresh before continuing'},409);
  const updated={...o,payment,service,revision:o.revision+1};let report=null;
  if(body.action==='deliver_sample') {const h=known(o.hospital);report=['TEST SAMPLE — NOT A PURCHASED REPORT','This is an automatically assembled demonstration, not completed paid research or hospital liaison.','No money moved. No hospital contacted. No medical advice.',h.name,h.city,'Source: '+h.source,'Source reviewed: '+h.checked+' (UTC)','Review date is not the price effective date. Reconfirm all fees and availability.',h.scope,h.note,h.reviewStatus||'Official webpage reviewed; no telephone confirmation.','Hospital response / appointment / clinical assessment: NOT obtained.','Remaining work: agree research scope, reconfirm sources and missing prices, human review, then approved delivery.'].join('\n');}
  return json({order:view(updated),report});
 }catch{return json({error:'Test service unavailable; reload to inspect saved state before retrying.'},503)}}};
}
