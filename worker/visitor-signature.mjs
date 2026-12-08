// Shared visitor-signature logic for the operations metrics.
//
// One module, two callers:
//   worker/operations-metrics.mjs  production write (event log) and read-out
//   scripts/visitor-reconcile.mjs  local reconciliation tool
// Both sides use the SAME classification rules and the SAME aggregation, so
// "how many distinct people today" means exactly one thing.
//
// WHAT IS STORED FOR A VISITOR
//   sig  = HMAC-SHA256(secret, "sig|" + day + "|" + identityId)   (64 hex)
//   day  = the Asia/Shanghai natural day
// Nothing else about the visitor is written anywhere: no IP, no account, no
// user agent, no device fingerprint, no cookie value, no referrer, no URL.
//
// WHY IT IS IRREVERSIBLE
//   The identity id is 128 bits of server-generated randomness. The signature
//   is a keyed HMAC of it. Nobody can compute the id from the signature:
//   searching the id space is 2^128 attempts, and even the operator cannot do
//   it without the server secret. The stored value says "these events belong
//   to the same anonymous browser today" and nothing more.
//
// HOW IT ROTATES DAILY
//   The secret is combined with the natural day in two places: the cookie
//   authenticator is HMAC(secret, "cv|" + day + "|" + id) and the signature is
//   HMAC(secret, "sig|" + day + "|" + id). A cookie minted yesterday does not
//   validate today, so yesterday's id and today's id are unrelated values.
//   Different days therefore produce unrelated signatures: the event log of
//   two days cannot be joined into a per-person history.
//
// HOW FORGERY IS PREVENTED
//   1. The client never sends a signature, an identity or a class. The request
//      body is still validated to be exactly {event,page,channel}; any extra
//      key is rejected with 400, so nothing can be injected through it.
//   2. The server computes the signature itself and stores only that value.
//      A visitor cannot choose which signature it gets.
//   3. The identity id is minted by the server and authenticated by an HMAC
//      the client cannot produce, so a made-up cookie value is refused and a
//      fresh identity is issued instead.
//   4. The secret lives only in the hosting platform's environment variable,
//      never in this repository, never in the database.
//
// KNOWN LIMIT (stated, not hidden)
//   A signature distinguishes visitors, it cannot prove a visitor is human.
//   A determined bot that discards its cookie gets a new identity, so the
//   count is an upper bound that the bot rules and the self-visit list
//   narrow down but cannot eliminate.

export const VISITOR_GOAL_DEFAULT=20;
export const VISITOR_HOUR_OFFSET_MS=8*3600000;
export const visitorClasses=['human','bot','self','optout'];
export const visitorCookieName='cv_vid';
export const visitorIdentitySecretEnv='OPERATIONS_VISITOR_SECRET';
export const visitorIdentitySecretMinLength=16;

export const botUserAgent=/(?:\bbot\b|crawler|spider|slurp|mediapartners|externalhit|applebot|baiduspider|bingbot|googlebot|yandexbot|duckduckbot|semrush|ahrefs|mj12|dotbot|petalbot|bytespider|gptbot|claudebot|ccbot|perplexitybot|headless|phantomjs|puppeteer|playwright|selenium|curl\/|wget\/|python-requests|python-urllib|node-fetch|go-http-client|okhttp|axios|libwww|scrapy|postman|insomnia|httpie|apache-httpclient)/i;
export const unknownUserAgents=new Set(['','unknown','n/a','na','-','null','undefined','none']);

export const visitorRules=[
 {order:1,key:'bot',label:'机器人',test:'ua 缺失或未知，或命中爬虫/自动化特征（bot、crawler、spider、curl、python-requests、headless 等）',effect:'排除，不计真人'},
 {order:2,key:'self',label:'自己访问',test:'事件带 self:true，或签名出现在自己访问清单里',effect:'排除并标记，不计真人'},
 {order:3,key:'optout',label:'隐私退出',test:'GPC 或 DNT 开启（站点自身在收数时已拒绝这类请求）',effect:'排除，但单列上报，不静默丢弃'},
 {order:4,key:'human',label:'真人候选',test:'以上都不命中，且带访客签名',effect:'按签名去重后计入目标；同一签名只算一个人'}
];

export const visitorCaveats=[
 '「真人候选」是上界估计，不等于已验证真人，更不等于客户、订单或付款。',
 '去重依赖匿名访客签名：签名能区分人，不能证明是人——刻意伪装的人类和高明机器人都分不出来。',
 '没带签名的真人事件不计入独立访客数（无法证明是不同的人），只单独上报，避免把同一个人重复计数。',
 '未被标记的自己访问无法被识别，会被算进真人候选——这是本工具最大的盲区，必须配合自己访问清单。',
 '生产表 information_daily_metrics 只存聚合计数，没有访客签名，本身无法验证真人/机器人/自己的拆分；带签名的原始事件日志在 information_visitor_events。',
 '签名每日轮换：今天的签名和昨天的签名无法互相推断，所以「独立访客」只能按天核对，不能跨天追人。'
];

export const normSig=value=>String(value??'').trim().toLowerCase();

// Day and hour in Asia/Shanghai (UTC+8, no daylight saving). Same boundary the
// production metrics table uses; guarded by an equivalence test against
// metricDay() so the two can never drift apart.
export function visitorDay(input=new Date()){
 const ms=input instanceof Date?input.getTime():Number(input);
 if(!Number.isFinite(ms))throw Error('Invalid time');
 return new Date(ms+VISITOR_HOUR_OFFSET_MS).toISOString().slice(0,10);
}
export function visitorHour(ms){
 return Math.floor(((ms+VISITOR_HOUR_OFFSET_MS)%86400000)/3600000);
}
// Seconds until the next Asia/Shanghai midnight, for the cookie lifetime.
export function visitorDaySecondsLeft(input=new Date()){
 const ms=input instanceof Date?input.getTime():Number(input);
 if(!Number.isFinite(ms))throw Error('Invalid time');
 const shanghaiMidnight=Date.parse(new Date(ms+VISITOR_HOUR_OFFSET_MS).toISOString().slice(0,10)+'T00:00:00Z')-VISITOR_HOUR_OFFSET_MS;
 return Math.max(60,Math.floor((shanghaiMidnight+86400000-ms)/1000));
}

// ONE classification rule set for both sides.
// A record may carry a server-side verdict in `cls` (production event log);
// records without it are classified here from the same inputs.
export function classifyVisitorEvent(event,{selfSignatures=new Set()}={}){
 if(visitorClasses.includes(event?.cls))return event.cls;
 const ua=String(event?.ua??'').trim();
 if(unknownUserAgents.has(ua.toLowerCase()))return 'bot';
 if(botUserAgent.test(ua))return 'bot';
 if(event?.self===true)return 'self';
 const sig=normSig(event?.sig);
 if(sig&&selfSignatures.has(sig))return 'self';
 if(event?.gpc===true||event?.dnt===true)return 'optout';
 return 'human';
}

const encoder=new TextEncoder();
export async function hmacHex(secret,message){
 const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const signature=await crypto.subtle.sign('HMAC',key,encoder.encode(message));
 return Array.from(new Uint8Array(signature),byte=>byte.toString(16).padStart(2,'0')).join('');
}

// The server secret. Absent or too weak means no visitor signatures at all:
// the read-out then reports "not available" instead of inventing a number.
export function visitorSecret(env){
 const secret=env?.[visitorIdentitySecretEnv];
 if(typeof secret!=='string')return null;
 const trimmed=secret.trim();
 return trimmed.length>=visitorIdentitySecretMinLength?trimmed:null;
}

const randomHex=bytes=>{
 const buffer=new Uint8Array(bytes);
 crypto.getRandomValues(buffer);
 return Array.from(buffer,byte=>byte.toString(16).padStart(2,'0')).join('');
};

// Mint a fresh anonymous identity. The id is random; it says nothing about the
// visitor and is only ever used as HMAC input.
export async function mintVisitorIdentity(secret,day){
 const id=randomHex(16);
 const mac=await hmacHex(secret,'cv|'+day+'|'+id);
 return {id,value:id+'.'+mac};
}

// Accept a cookie only when its HMAC matches the current day. Yesterday's
// cookie, or any client-made-up value, is refused and a new identity is minted.
export async function visitorIdentityFromCookie(secret,day,value){
 const raw=String(value??'').trim();
 const dot=raw.indexOf('.');
 if(dot<1)return null;
 const id=raw.slice(0,dot),mac=raw.slice(dot+1);
 if(!/^[0-9a-f]{32}$/.test(id)||!/^[0-9a-f]{64}$/.test(mac))return null;
 const expected=await hmacHex(secret,'cv|'+day+'|'+id);
 if(mac.length!==expected.length)return null;
 let diff=0;
 for(let index=0;index<expected.length;index++)diff|=expected.charCodeAt(index)^mac.charCodeAt(index);
 return diff===0?id:null;
}

// The stored signature. 64 hex chars of HMAC-SHA256 output.
export async function visitorSignature(secret,day,id){
 return hmacHex(secret,'sig|'+day+'|'+id);
}

export function readVisitorCookie(cookieHeader){
 const raw=String(cookieHeader??'');
 for(const part of raw.split(';')){
  const eq=part.indexOf('=');
  if(eq<0)continue;
  if(part.slice(0,eq).trim()!==visitorCookieName)continue;
  const value=part.slice(eq+1).trim();
  if(value)return decodeURIComponent(value);
 }
 return '';
}

export function visitorCookieHeader(value,maxAgeSeconds,secure){
 return visitorCookieName+'='+encodeURIComponent(value)+'; Path=/; Max-Age='+Math.max(60,Math.floor(maxAgeSeconds))+'; HttpOnly; SameSite=Lax'+(secure?'; Secure':'');
}

const emptyBucket=()=>({events:0,human_events:0,human_events_without_signature:0,bot_events:0,self_events:0,optout_events:0,signatures:new Set(),firstEventBySignature:new Map(),channelEvents:{},channelHumanEvents:{},eventCounts:{},pageCounts:{}});

// The shared aggregation. The production read-out and the local tool both call
// this, so "unique visitors today" is one number, not two.
export function reconcileVisitorRows(events,{day,goal=VISITOR_GOAL_DEFAULT,selfSignatures=new Set(),channels=[],eventsAllowed=[],pagesAllowed=[]}={}){
 const target=day||visitorDay(new Date());
 const buckets=new Map();
 let invalid=0;
 for(const event of events||[]){
  const ts=Date.parse(event?.ts??'');
  if(!Number.isFinite(ts)){invalid++;continue}
  const dayKey=visitorDay(new Date(ts));
  if(dayKey!==target)continue;
  if(!buckets.has(dayKey))buckets.set(dayKey,emptyBucket());
  const bucket=buckets.get(dayKey);
  const kind=classifyVisitorEvent(event,{selfSignatures});
  const sig=normSig(event?.sig);
  const rawChannel=String(event?.channel??'').trim().toLowerCase();
  const channel=channels.includes(rawChannel)?rawChannel:'other';
  const at=new Date(ts);
  bucket.events++;
  bucket.channelEvents[channel]=(bucket.channelEvents[channel]||0)+1;
  if(event?.event&&eventsAllowed.includes(event.event))bucket.eventCounts[event.event]=(bucket.eventCounts[event.event]||0)+1;
  if(event?.page&&pagesAllowed.includes(event.page))bucket.pageCounts[event.page]=(bucket.pageCounts[event.page]||0)+1;
  if(kind==='human'){
   bucket.human_events++;
   bucket.channelHumanEvents[channel]=(bucket.channelHumanEvents[channel]||0)+1;
   if(!sig){bucket.human_events_without_signature++;continue}
   bucket.signatures.add(sig);
   const seen=bucket.firstEventBySignature.get(sig);
   if(!seen||at<seen.at)bucket.firstEventBySignature.set(sig,{at,channel});
  }else if(kind==='bot')bucket.bot_events++;
  else if(kind==='self')bucket.self_events++;
  else bucket.optout_events++;
 }
 const bucket=buckets.get(target)||emptyBucket();
 const visitors=[...bucket.firstEventBySignature.entries()].map(([sig,info])=>({sig,channel:info.channel,at:info.at}));
 const channelVisitors={};
 for(const visitor of visitors)channelVisitors[visitor.channel]=(channelVisitors[visitor.channel]||0)+1;
 const hours=Array.from({length:24},(_,hour)=>({hour,events:0,new_visitors:0,cumulative_visitors:0,cumulative_events:0}));
 for(const event of events||[]){
  const ts=Date.parse(event?.ts??'');
  if(!Number.isFinite(ts))continue;
  if(visitorDay(new Date(ts))!==target)continue;
  hours[visitorHour(ts)].events++;
 }
 for(const visitor of visitors){
  hours[visitorHour(visitor.at.getTime())].new_visitors++;
 }
 let runningVisitors=0,runningEvents=0;
 for(const slot of hours){
  runningVisitors+=slot.new_visitors;
  runningEvents+=slot.events;
  slot.cumulative_visitors=runningVisitors;
  slot.cumulative_events=runningEvents;
 }
 const botVisitors=new Set(),selfVisitors=new Set(),optoutVisitors=new Set();
 for(const event of events||[]){
  const ts=Date.parse(event?.ts??'');
  if(!Number.isFinite(ts)||visitorDay(new Date(ts))!==target)continue;
  const kind=classifyVisitorEvent(event,{selfSignatures});
  const sig=normSig(event?.sig);
  if(!sig)continue;
  if(kind==='bot')botVisitors.add(sig);
  else if(kind==='self')selfVisitors.add(sig);
  else if(kind==='optout')optoutVisitors.add(sig);
 }
 const knownChannels=channels.length?channels:Object.keys(bucket.channelEvents);
 const channelRows=knownChannels.filter(c=>channelVisitors[c]||bucket.channelEvents[c]).map(channel=>({
  channel,
  visitors:channelVisitors[channel]||0,
  events:bucket.channelHumanEvents[channel]||0,
  all_events:bucket.channelEvents[channel]||0
 }));
 const accounted=bucket.bot_events+bucket.self_events+bucket.optout_events+bucket.human_events;
 return {
  day:target,
  goal,
  timezone:'Asia/Shanghai',
  totals:{
   events:bucket.events,
   accounted_events:accounted,
   human_visitors:visitors.length,
   human_events:bucket.human_events,
   human_events_without_signature:bucket.human_events_without_signature,
   bot_events:bucket.bot_events,
   bot_visitors:botVisitors.size,
   self_events:bucket.self_events,
   self_visitors:selfVisitors.size,
   optout_events:bucket.optout_events,
   optout_visitors:optoutVisitors.size,
   invalid_records:invalid
  },
  channels:channelRows,
  hourly:hours,
  by_event:bucket.eventCounts,
  by_page:bucket.pageCounts
 };
}
