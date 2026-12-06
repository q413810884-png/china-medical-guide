// Default closed. Production collection requires an approved table and environment flag.
// Aggregate actions only. Never pass condition, account, hospital, IP or URL data.
//
// Two things are written on every accepted action:
//   1. information_daily_metrics  - aggregate action counts (as before)
//   2. information_visitor_events - one row per action with an anonymous,
//      daily-rotating visitor signature, so "how many distinct people were
//      here today" can be counted instead of guessed.
// The visitor signature is derived server-side from a secret and a random
// identity cookie. The client never sends a signature, and no IP, account,
// user agent or device fingerprint is ever written.
import {visitorSecret,visitorDay,mintVisitorIdentity,visitorIdentityFromCookie,visitorSignature,readVisitorCookie,visitorCookieHeader,visitorDaySecondsLeft,classifyVisitorEvent,reconcileVisitorRows,VISITOR_GOAL_DEFAULT} from './visitor-signature.mjs';
export const metricEvents=['coverage_check','access_open','checkout_prepare'];
export const metricPages=['discovery','access'];
export const metricChannels=['direct','google','bing','youtube','tiktok','instagram','facebook','reddit','other'];
const metricHeaders={'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'};
const metricJSON=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:metricHeaders});
// The visitor day boundary is the same one the aggregate table uses. Both
// point at the shared implementation so the two can never drift apart.
export function metricDay(now=new Date()){
 return visitorDay(now);
}
export function validateMetric(value){
 return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===3&&
  Object.keys(value).every(k=>['event','page','channel'].includes(k))&&metricEvents.includes(value.event)&&
  metricPages.includes(value.page)&&metricChannels.includes(value.channel)&&
  ((value.event==='coverage_check'&&value.page==='discovery')||(value.event!=='coverage_check'&&value.page==='access'));
}
const visitorRow=row=>({ts:row.ts,event:row.event,page:row.page,channel:row.channel,sig:row.signature,cls:row.visitor_class});
export function createOperationsMetrics({now=()=>new Date()}={}){
 return {async fetch(req,env){
  const url=new URL(req.url),path=url.pathname;
  if(!['/api/operations/config','/api/operations/metrics','/api/operations/report','/api/operations/visitors','/api/operations/visitor-log'].includes(path))return metricJSON({error:'Not found'},404);
  if(url.search)return metricJSON({error:'Query parameters are not accepted'},400);
  if(path==='/api/operations/config')return req.method==='GET'?metricJSON({enabled:env.OPERATIONS_METRICS_ENABLED==='true'}):metricJSON({error:'Method not allowed'},405);
  if(env.OPERATIONS_METRICS_ENABLED!=='true')return metricJSON({available:false,reason:'not_enabled'},503);
  const owner=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email');
  const isOwner=()=>!!owner&&!!env.OPERATIONS_OWNER_EMAIL&&email===env.OPERATIONS_OWNER_EMAIL;
  if(path==='/api/operations/report'||path==='/api/operations/visitors'||path==='/api/operations/visitor-log'){
   if(req.method!=='GET')return metricJSON({error:'Method not allowed'},405);
   if(!owner)return metricJSON({error:'Sign in'},401);
   if(!isOwner())return metricJSON({error:'Owner access required'},403);
   if(!env.DB)return metricJSON({available:false,reason:'storage_unavailable'},503);
   const through=metricDay(now()),from=metricDay(new Date(now().getTime()-29*86400000));
   if(path==='/api/operations/report'){
    try{
     const result=await env.DB.prepare('SELECT day,event,page,channel,count FROM information_daily_metrics WHERE day >= ? AND day <= ? ORDER BY day,event,page,channel LIMIT 10000').bind(from,through).all();
     return metricJSON({available:true,from,through,timezone:'Asia/Shanghai',rows:result.results,limitations:'Aggregate actions; repeat visits and bots may be included. Not unique visitors, customers, payments, conversion rates or bank settlement. Missing days before enablement have no measurements.'});
    }catch{return metricJSON({available:false,reason:'storage_unavailable'},503);}
   }
   try{
    // One read of the event log plus one SQL aggregate. The aggregate is an
    // independent path: it must agree with the row-by-row count.
    const result=await env.DB.prepare('SELECT day,ts,event,page,channel,signature,visitor_class FROM information_visitor_events WHERE day >= ? AND day <= ? ORDER BY day,ts LIMIT 50000').bind(from,through).all();
    const rows=result.results||[];
    const aggregate=await env.DB.prepare('SELECT day,visitor_class,COUNT(DISTINCT signature) AS signatures,COUNT(*) AS events FROM information_visitor_events WHERE day >= ? AND day <= ? GROUP BY day,visitor_class').bind(from,through).all();
    if(path==='/api/operations/visitor-log'){
     const body=rows.map(row=>JSON.stringify(visitorRow(row))).join('\n')+(rows.length?'\n':'');
     return new Response(body,{status:200,headers:{'Content-Type':'application/x-ndjson;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Content-Disposition':'attachment; filename="careatlas-visitor-log.jsonl"'}});
    }
    const days=[];
    for(const day of daysBetween(from,through)){
     const dayRows=rows.filter(row=>row.day===day).map(visitorRow);
     const summary=reconcileVisitorRows(dayRows,{day,goal:VISITOR_GOAL_DEFAULT,channels:metricChannels,eventsAllowed:metricEvents,pagesAllowed:metricPages});
     const sqlRows=(aggregate.results||[]).filter(row=>row.day===day);
     const sqlHuman=sqlRows.find(row=>row.visitor_class==='human');
     days.push({
      day,
      visitors:summary.totals.human_visitors,
      events:summary.totals.events,
      human_events:summary.totals.human_events,
      bot_events:summary.totals.bot_events,
      self_events:summary.totals.self_events,
      optout_events:summary.totals.optout_events,
      unsigned_human_events:summary.totals.human_events_without_signature,
      distinct_signatures_sql:sqlHuman?Number(sqlHuman.signatures):0,
      events_sql:sqlRows.reduce((sum,row)=>sum+Number(row.events||0),0),
      channels:summary.channels,
      hourly:summary.hourly
     });
    }
    return metricJSON({available:true,from,through,timezone:'Asia/Shanghai',goal:VISITOR_GOAL_DEFAULT,days,rows_read:rows.length,limitations:'Distinct anonymous visitor signatures per Asia/Shanghai day, deduplicated by a daily-rotating server-side signature. Bots, the owner and privacy opt-outs are excluded from the visitor count but reported separately. A signature proves a visitor returned, not that the visitor is human, and not that they paid. Missing days before enablement have no measurements.'});
   }catch{return metricJSON({available:false,reason:'storage_unavailable'},503);}
  }
  if(req.method!=='POST')return metricJSON({error:'Method not allowed'},405);
  if(req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return metricJSON({error:'Same-origin JSON required'},403);
  if(req.headers.get('Sec-GPC')==='1'||req.headers.get('DNT')==='1')return metricJSON({accepted:false,reason:'privacy_preference'});
  if(Number(req.headers.get('Content-Length'))>256)return metricJSON({error:'Request too large'},413);
  let raw='',size=0;const reader=req.body?.getReader(),decoder=new TextDecoder();
  if(reader){while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>256){await reader.cancel();return metricJSON({error:'Request too large'},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}
  let value;try{value=JSON.parse(raw);}catch{return metricJSON({error:'Invalid JSON'},400);}
  if(!validateMetric(value))return metricJSON({error:'Only generic action, page category and channel are accepted'},400);
  if(!env.DB)return metricJSON({available:false,reason:'storage_unavailable'},503);
  const day=metricDay(now()),ts=new Date(now().toISOString()).toISOString();
  const secret=visitorSecret(env);
  // Identity: the cookie the server minted earlier, authenticated against
  // today's key. A missing, expired or made-up cookie yields a fresh random
  // identity instead of a client-chosen one.
  let identity=null,cookieValue='';
  if(secret){
   const presented=readVisitorCookie(req.headers.get('Cookie'));
   const verified=await visitorIdentityFromCookie(secret,day,presented);
   if(verified)identity=verified;
   else{const minted=await mintVisitorIdentity(secret,day);identity=minted.id;cookieValue=minted.value;}
  }
  let visitorLog='not_configured';
  try{
   const statements=[];
   statements.push(env.DB.prepare('INSERT INTO information_daily_metrics(day,event,page,channel,count) VALUES(?,?,?,?,1) ON CONFLICT(day,event,page,channel) DO UPDATE SET count=MIN(count+1,100000)').bind(day,value.event,value.page,value.channel));
   if(secret){
    const signature=await visitorSignature(secret,day,identity);
    const cls=classifyVisitorEvent({ua:req.headers.get('user-agent')||'',self:isOwner()});
    statements.push(env.DB.prepare('INSERT INTO information_visitor_events(day,ts,event,page,channel,signature,visitor_class) VALUES(?,?,?,?,?,?,?)').bind(day,ts,value.event,value.page,value.channel,signature,cls));
    visitorLog='written';
   }
   await env.DB.batch(statements);
  }catch{return metricJSON({available:false,reason:'storage_unavailable'},503);}
  const headers={...metricHeaders};
  if(cookieValue)headers['Set-Cookie']=visitorCookieHeader(cookieValue,visitorDaySecondsLeft(now()),url.protocol==='https:');
  return new Response(JSON.stringify({accepted:true,visitor_log:visitorLog}),{status:200,headers});
 }};
}
function daysBetween(from,through){
 const days=[];
 for(let time=Date.parse(from+'T00:00:00Z');time<=Date.parse(through+'T00:00:00Z');time+=86400000)days.push(new Date(time).toISOString().slice(0,10));
 return days;
}
