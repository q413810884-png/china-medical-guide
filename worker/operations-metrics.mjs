// Default closed. Production collection requires an approved table and environment flag.
// Aggregate actions only. Never pass condition, account, hospital, IP or URL data.
export const metricEvents=['coverage_check','access_open','checkout_prepare'];
export const metricPages=['discovery','access'];
export const metricChannels=['direct','google','bing','youtube','tiktok','instagram','facebook','reddit','other'];
const metricHeaders={'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'};
const metricJSON=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:metricHeaders});
export function metricDay(now=new Date()){
 if(!Number.isFinite(now.getTime()))throw Error('Invalid time');
 return new Date(now.getTime()+8*3600000).toISOString().slice(0,10);
}
export function validateMetric(value){
 return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===3&&
  Object.keys(value).every(k=>['event','page','channel'].includes(k))&&metricEvents.includes(value.event)&&
  metricPages.includes(value.page)&&metricChannels.includes(value.channel)&&
  ((value.event==='coverage_check'&&value.page==='discovery')||(value.event!=='coverage_check'&&value.page==='access'));
}
export function createOperationsMetrics({now=()=>new Date()}={}){
 return {async fetch(req,env){
  const url=new URL(req.url),path=url.pathname;
  if(!['/api/operations/config','/api/operations/metrics','/api/operations/report'].includes(path))return metricJSON({error:'Not found'},404);
  if(url.search)return metricJSON({error:'Query parameters are not accepted'},400);
  if(path==='/api/operations/config')return req.method==='GET'?metricJSON({enabled:env.OPERATIONS_METRICS_ENABLED==='true'}):metricJSON({error:'Method not allowed'},405);
  if(env.OPERATIONS_METRICS_ENABLED!=='true')return metricJSON({available:false,reason:'not_enabled'},503);
  if(path==='/api/operations/report'){
   if(req.method!=='GET')return metricJSON({error:'Method not allowed'},405);
   const owner=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email');
   if(!owner)return metricJSON({error:'Sign in'},401);
   if(!env.OPERATIONS_OWNER_EMAIL||email!==env.OPERATIONS_OWNER_EMAIL)return metricJSON({error:'Owner access required'},403);
   if(!env.DB)return metricJSON({available:false,reason:'storage_unavailable'},503);
   const through=metricDay(now()),from=metricDay(new Date(now().getTime()-29*86400000));
   try{
    const result=await env.DB.prepare('SELECT day,event,page,channel,count FROM information_daily_metrics WHERE day >= ? AND day <= ? ORDER BY day,event,page,channel LIMIT 10000').bind(from,through).all();
    return metricJSON({available:true,from,through,timezone:'Asia/Shanghai',rows:result.results,limitations:'Aggregate actions; repeat visits and bots may be included. Not unique visitors, customers, payments, conversion rates or bank settlement. Missing days before enablement have no measurements.'});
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
  try{
   await env.DB.prepare('INSERT INTO information_daily_metrics(day,event,page,channel,count) VALUES(?,?,?,?,1) ON CONFLICT(day,event,page,channel) DO UPDATE SET count=MIN(count+1,100000)').bind(metricDay(now()),value.event,value.page,value.channel).run();
   return metricJSON({accepted:true});
  }catch{return metricJSON({available:false,reason:'storage_unavailable'},503);}
 }};
}
