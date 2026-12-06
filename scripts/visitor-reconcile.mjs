#!/usr/bin/env node
// Day visitor reconciliation for careatlas.
//
// Answers one question honestly: how many DISTINCT people (not actions, not
// bots, not the owner's own visits) reached the site on a given Asia/Shanghai
// day, split by channel, tracked hour by hour.
//
// Input is a raw visit event log (one JSON object per line). A record needs:
//   ts      ISO 8601 timestamp (required)
//   channel one of the nine known channels (unknown -> 'other')
//   ua      user agent string (required for bot detection)
//   sig     anonymised per-visitor signature (required to count a person)
//   self    true when the owner is the visitor (optional)
//   gpc     true when Global Privacy Control is on (optional)
//   dnt     true when Do Not Track is on (optional)
//   event   metric event name (optional, for breakdowns)
//   page    metric page name (optional, for breakdowns)
//
// The production information_daily_metrics table stores aggregate action counts
// only and holds no visitor signature, so it can never produce the
// human/bot/self split. This tool reconciles from the event log and treats the
// production report as a volume cross-check only.
//
// Rules (also printed by --explain):
//   1. bot     automated traffic: unknown or missing user agent, or a known
//              crawler/automation signature.
//   2. self    the owner's own visit: the self flag, or a signature listed in
//              the self-visit log. Marked, never counted as a person.
//   3. optout  a real person who asked not to be tracked (GPC/DNT). Excluded
//              from the count, but reported rather than silently dropped.
//   4. human   everything else. Counted as DISTINCT signatures, not actions.
//
// An event count is never reported as a person count.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {fileURLToPath} from 'node:url';
import {metricDay,metricChannels,metricEvents,metricPages} from '../worker/operations-metrics.mjs';
// The classification rules, the day/hour boundary and the aggregation are
// shared with the production worker (worker/visitor-signature.mjs). One
// implementation, so the online read-out and this tool cannot disagree.
import {visitorClasses,botUserAgent,unknownUserAgents,visitorRules,visitorCaveats,visitorHour,classifyVisitorEvent,reconcileVisitorRows} from '../worker/visitor-signature.mjs';

// Re-exported so callers share exactly one day-boundary implementation.
export {metricDay,metricChannels,metricEvents,metricPages};

export const repoRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const GOAL_DEFAULT=20;
export const classifications=visitorClasses;

export {botUserAgent,unknownUserAgents};

// Hour of day in Asia/Shanghai (UTC+8), the same day boundary the production
// metrics table uses. Keeps this tool's hours aligned with metricDay().
export const shanghaiHour=visitorHour;

export function classifyEvent(event,{selfSignatures=new Set()}={}){
 return classifyVisitorEvent(event,{selfSignatures});
}

export const rules=visitorRules;

export const caveats=visitorCaveats;

const normSig=value=>String(value??'').trim().toLowerCase();

export function readEventLog(file){
 const raw=fs.readFileSync(file,'utf8');
 return raw.split('\n').map(line=>line.trim()).filter(Boolean).map((line,index)=>{
  try{return JSON.parse(line)}catch{throw Error(`Invalid JSON on line ${index+1} of ${file}`)}
 });
}

export function readSelfLog(file){
 if(!file||!fs.existsSync(file))return new Set();
 const raw=fs.readFileSync(file,'utf8').trim();
 if(!raw)return new Set();
 const records=raw.startsWith('[')?JSON.parse(raw):raw.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>JSON.parse(l));
 return new Set(records.map(r=>normSig(r?.sig??r)).filter(Boolean));
}

// The aggregation itself lives in worker/visitor-signature.mjs so the online
// read-out and this tool produce the same numbers from the same events.
export function reconcile(events,{day,goal=GOAL_DEFAULT,selfSignatures=new Set(),source='file'}={}){
 const result=reconcileVisitorRows(events,{
  day:day||metricDay(new Date()),
  goal,
  selfSignatures,
  channels:metricChannels,
  eventsAllowed:metricEvents,
  pagesAllowed:metricPages
 });
 return {...result,source,generated_at:new Date().toISOString(),rules,caveats};
}

export function crossCheck(result,report){
 if(!report){return null}
 if(report.available===false){
  return {available:false,reason:report.reason||'unavailable',note:'生产报告不可用，无法做计数交叉核对；工具的人机判定只来自事件日志，不受影响。'};
 }
 const rows=Array.isArray(report.rows)?report.rows:[];
 const aggregate=rows.filter(r=>r.day===result.day).reduce((sum,r)=>sum+Number(r.count||0),0);
 return {
  available:true,
  day:result.day,
  aggregate_events:aggregate,
  log_events:result.totals.events,
  difference:result.totals.events-aggregate,
  note:'生产表只有聚合计数、没有访客签名，因此只能核对事件总量，无法验证真人/机器人/自己的拆分。'
 };
}

const pct=(part,whole)=>whole?Math.round(part/whole*100):0;

export function renderReport(result,{crosscheck=null}={}){
 const t=result.totals;
 const lines=[];
 const reached=t.human_visitors>=result.goal;
 lines.push(`CareAtlas 当天真人核对 · ${result.day}（${result.timezone}）`);
 if(result.source==='synthetic')lines.push('数据来源：合成数据（SYNTHETIC）— 演示用，不是真实流量。');
 else if(result.source==='file')lines.push('数据来源：本地访客事件日志。');
 else if(result.source==='live')lines.push('数据来源：本地事件日志 + 生产报告交叉核对。');
 lines.push('');
 lines.push(`结论：真人独立访客 ${t.human_visitors} 位 / 目标 ${result.goal} 位 — ${reached?'已达标':'还差 '+Math.max(0,result.goal-t.human_visitors)+' 位'}`);
 lines.push(`当天事件合计 ${t.events} 条；朴素口径（把所有事件当人）会得到 ${t.events}，比真实人数多 ${t.events-t.human_visitors} 条。`);
 lines.push('');
 lines.push('分类拆分（每条事件只归一类，四类相加等于事件总数）');
 lines.push('  真人候选  访客 '+t.human_visitors+' 位 / 事件 '+t.human_events+' 条'+(t.human_events_without_signature?'（其中 '+t.human_events_without_signature+' 条无签名，未计入访客数）':''));
 lines.push('  机器人    访客 '+t.bot_visitors+' 位 / 事件 '+t.bot_events+' 条 — 已排除');
 lines.push('  自己访问  访客 '+t.self_visitors+' 位 / 事件 '+t.self_events+' 条 — 已排除并标记');
 lines.push('  隐私退出  访客 '+t.optout_visitors+' 位 / 事件 '+t.optout_events+' 条 — 已排除，单列上报');
 lines.push('');
 lines.push('渠道拆分（真人独立访客按其当天首次真人访问的来源归类）');
 for(const row of result.channels){
  lines.push('  '+row.channel.padEnd(10)+' 访客 '+String(row.visitors).padStart(3)+' 位 / 真人事件 '+String(row.events).padStart(3)+' 条 / 全部事件 '+String(row.all_events).padStart(3)+' 条');
 }
 lines.push('');
 lines.push('逐小时累计（真人独立访客）');
 const active=result.hourly.filter(h=>h.events||h.new_visitors);
 for(const slot of active){
  lines.push('  '+String(slot.hour).padStart(2,'0')+':00  新增 '+String(slot.new_visitors).padStart(2)+' 位  累计 '+String(slot.cumulative_visitors).padStart(3)+' 位  事件累计 '+String(slot.cumulative_events).padStart(3)+' 条');
 }
 if(!active.length)lines.push('  （当天没有事件）');
 lines.push('');
 lines.push('判定规则');
 for(const rule of result.rules)lines.push(`  ${rule.order}. ${rule.label}：${rule.test} → ${rule.effect}`);
 lines.push('');
 lines.push('已知边界（必须一起读）');
 for(const caveat of result.caveats)lines.push('  · '+caveat);
 if(crosscheck){
  lines.push('');
  lines.push('与生产报告的交叉核对');
  if(crosscheck.available===false)lines.push('  生产报告不可用（'+crosscheck.reason+'）：'+crosscheck.note);
  else lines.push(`  生产聚合计数 ${crosscheck.aggregate_events} 条 / 日志事件 ${crosscheck.log_events} 条，差 ${crosscheck.difference}。${crosscheck.note}`);
 }
 return lines.join('\n');
}

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderPanel(result,{crosscheck=null}={}){
 const t=result.totals;
 const reached=t.human_visitors>=result.goal;
 const pctFilled=Math.min(100,pct(t.human_visitors,result.goal));
 const maxCum=result.goal>0?result.goal:Math.max(1,t.human_visitors);
 const bars=result.hourly.map(slot=>{
  const height=Math.round(slot.cumulative_visitors/maxCum*100);
  const w=slot.events?8:0;
  const title=`${String(slot.hour).padStart(2,'0')}:00 累计 ${slot.cumulative_visitors} 位（新增 ${slot.new_visitors}）`;
  return `<div class="bar" title="${esc(title)}"><div class="fill" style="height:${height}%"></div><div class="new" style="width:${w}px"></div></div>`;
 }).join('');
 const channelRows=result.channels.map(row=>`<tr><td>${esc(row.channel)}</td><td class="num">${row.visitors}</td><td class="num">${row.events}</td><td class="num">${row.all_events}</td></tr>`).join('');
 const ruleRows=result.rules.map(rule=>`<tr><td>${rule.order}</td><td>${esc(rule.label)}</td><td>${esc(rule.test)}</td><td>${esc(rule.effect)}</td></tr>`).join('');
 const caveatList=result.caveats.map(c=>`<li>${esc(c)}</li>`).join('');
 const banner=result.source==='synthetic'?'<div class="banner warn">合成数据（SYNTHETIC）— 这是演示输出，不是真实流量。</div>':'';
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>当天真人核对 · ${esc(result.day)}</title>
<style>
:root{--bg:#0f1216;--card:#171c22;--line:#242c35;--fg:#e6edf3;--dim:#8b98a5;--human:#3fb950;--bot:#8b949e;--self:#d29922;--optout:#a371f7;--accent:#58a6ff}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",Arial,sans-serif;padding:24px}
.wrap{max-width:980px;margin:0 auto}
h1{font-size:20px;margin:0 0 4px}
.sub{color:var(--dim);font-size:13px;margin-bottom:18px}
.banner{padding:10px 14px;border-radius:8px;margin-bottom:16px;font-weight:600}
.banner.warn{background:#3d2b00;border:1px solid #d29922;color:#f0c674}
.cards{display:grid;grid-template-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:18px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px}
.card .k{color:var(--dim);font-size:12px}
.card .v{font-size:26px;font-weight:700;margin-top:2px}
.card .n{color:var(--dim);font-size:12px}
.card.human .v{color:var(--human)}.card.bot .v{color:var(--bot)}.card.self .v{color:var(--self)}.card.optout .v{color:var(--optout)}
.progress{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:18px}
.track{height:16px;background:#20262e;border-radius:8px;overflow:hidden;margin-top:8px}
.track>div{height:100%;background:linear-gradient(90deg,#2ea043,#3fb950);width:${pctFilled}%}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:18px}
@media(max-width:760px){.grid{grid-template-columns:1fr}}
section{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px}
h2{font-size:14px;margin:0 0 12px;color:var(--dim);text-transform:none}
table{width:100%;border-collapse:collapse}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);font-size:13px;vertical-align:top}
th{color:var(--dim);font-weight:500}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
.chart{display:flex;align-items:flex-end;gap:2px;height:130px;margin-top:6px}
.bar{flex:1;position:relative;height:100%;background:#1b222a;border-radius:2px;display:flex;align-items:flex-end}
.bar .fill{width:100%;background:var(--human);border-radius:2px 2px 0 0}
.bar .new{position:absolute;bottom:-1px;height:2px;background:#fff;opacity:.65}
.hourlabels{display:flex;justify-content:space-between;color:var(--dim);font-size:11px;margin-top:4px}
ul{margin:0;padding-left:18px}li{margin-bottom:6px;color:#c9d1d9}
.legend{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--dim)}
.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:middle}
code{background:#20262e;padding:1px 5px;border-radius:4px;font-size:12px}
</style></head><body><div class="wrap">
<h1>当天真人核对 · ${esc(result.day)}</h1>
<div class="sub">时区 ${esc(result.timezone)} · 生成于 ${esc(result.generated_at)} · 目标 ${result.goal} 位真人独立访客</div>
${banner}
<div class="progress">
  <div><strong style="font-size:22px">${t.human_visitors}</strong> / ${result.goal} 位真人独立访客 — ${reached?'已达标':'还差 '+Math.max(0,result.goal-t.human_visitors)+' 位'}</div>
  <div class="track"><div style="width:${pctFilled}%"></div></div>
  <div class="legend"><span>当天事件合计 ${t.events} 条（动作数，不是人数）</span></div>
</div>
<div class="cards">
  <div class="card human"><div class="k">真人独立访客</div><div class="v">${t.human_visitors}</div><div class="n">${t.human_events} 条真人事件${t.human_events_without_signature?' · '+t.human_events_without_signature+' 条无签名未计':''}</div></div>
  <div class="card bot"><div class="k">机器人</div><div class="v">${t.bot_events}</div><div class="n">${t.bot_visitors} 个签名 · 已排除</div></div>
  <div class="card self"><div class="k">自己访问</div><div class="v">${t.self_events}</div><div class="n">${t.self_visitors} 个签名 · 已排除并标记</div></div>
  <div class="card optout"><div class="k">隐私退出</div><div class="v">${t.optout_events}</div><div class="n">${t.optout_visitors} 个签名 · 已排除并上报</div></div>
</div>
<div class="grid">
  <section><h2>逐小时累计真人独立访客</h2><div class="chart">${bars}</div><div class="hourlabels"><span>00:00</span><span>12:00</span><span>23:00</span></div>
  <div class="legend"><span><i style="background:var(--human)"></i>累计真人访客</span><span><i style="background:#fff;opacity:.65"></i>该小时新增</span></div></section>
  <section><h2>渠道拆分（真人独立访客按首次真人访问归类）</h2><table><thead><tr><th>渠道</th><th class="num">访客</th><th class="num">真人事件</th><th class="num">全部事件</th></tr></thead><tbody>${channelRows||'<tr><td colspan="4">当天没有渠道数据</td></tr>'}</tbody></table></section>
</div>
<section style="margin-bottom:18px"><h2>判定规则：怎么区分真人 / 自己 / 机器人</h2><table><thead><tr><th>#</th><th>类别</th><th>判定条件</th><th>处理</th></tr></thead><tbody>${ruleRows}</tbody></table></section>
<section style="margin-bottom:18px"><h2>已知边界</h2><ul>${caveatList}</ul></section>
${crosscheck?`<section><h2>与生产报告交叉核对</h2><p>${crosscheck.available===false?esc('生产报告不可用（'+crosscheck.reason+'）：'+crosscheck.note):esc(`生产聚合计数 ${crosscheck.aggregate_events} 条 / 日志事件 ${crosscheck.log_events} 条，差 ${crosscheck.difference}。${crosscheck.note}`)}</p></section>`:''}
</div></body></html>`;
}

export function explain(){
 const lines=[];
 lines.push('当天真人核对 · 判定规则');
 lines.push('');
 for(const rule of rules)lines.push(`${rule.order}. ${rule.label}（${rule.key}）：${rule.test} → ${rule.effect}`);
 lines.push('');
 lines.push('边界');
 for(const caveat of caveats)lines.push('· '+caveat);
 lines.push('');
 lines.push('为什么生产表不能直接给人数：information_daily_metrics 的主键是 (day,event,page,channel)，只有一个 count，');
 lines.push('没有访客签名、没有用户标识，所以它永远只能回答「动作条数」，回答不了「有多少个不同的人」。');
 lines.push('要拿到人数，必须有带匿名访客签名的原始事件日志；签名按不落库、可轮换的方式生成，只用于去重。');
 return lines.join('\n');
}

const parseArgs=argv=>{
 const out={};
 for(let i=0;i<argv.length;i++){
  const arg=argv[i];
  if(!arg.startsWith('--'))continue;
  const key=arg.slice(2);
  const next=argv[i+1];
  if(next===undefined||next.startsWith('--'))out[key]=true;
  else{out[key]=next;i++}
 }
 return out;
};

export async function main(argv=process.argv.slice(2)){
 const args=parseArgs(argv);
 if(args.explain){console.log(explain());return 0}
 if(args['mark-self']){
  const file=args['self-log']&&args['self-log']!==true?String(args['self-log']):path.join(repoRoot,'.local-demo','visitor-self-log.jsonl');
  const record={ts:new Date().toISOString(),sig:String(args['mark-self']),note:args.note||'owner visit'};
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.appendFileSync(file,JSON.stringify(record)+'\n');
  console.log('已记录自己访问签名 '+record.sig+' 到 '+file);
  console.log('提示：签名需与事件日志里的 sig 一致，否则这条自己访问不会被识别。');
  return 0;
 }
 if(args['dump-fixture']&&args['dump-fixture']!==true){
  const {buildSyntheticLog,buildSyntheticSelfLog}=await import('./visitor-reconcile-fixture.mjs');
  const day=args.day&&args.day!==true?String(args.day):metricDay(new Date());
  const dir=String(args['dump-fixture']);
  fs.mkdirSync(dir,{recursive:true});
  const events=buildSyntheticLog(day);
  const selfLog=buildSyntheticSelfLog(day);
  fs.writeFileSync(path.join(dir,'events.jsonl'),events.map(e=>JSON.stringify(e)).join('\n')+'\n');
  fs.writeFileSync(path.join(dir,'self-log.jsonl'),selfLog.map(e=>JSON.stringify(e)).join('\n')+'\n');
  // The marker file is what makes the --input path re-flag this data as
  // synthetic; without it the dump would read as a real local log.
  fs.writeFileSync(path.join(dir,'SYNTHETIC'),[
   'This directory contains fabricated test data, not real traffic.',
   'Created '+new Date().toISOString()+' for day '+day+'.',
   'The reader (visitor-reconcile.mjs --input) checks for this file and',
   'relabels the source as SYNTHETIC in both text and HTML output.'
  ].join('\n')+'\n');
  fs.writeFileSync(path.join(dir,'README.txt'),[
   'SYNTHETIC DATA — fabricated for testing, not real traffic.',
   'events.jsonl  '+events.length+' fake visit events for '+day,
   'self-log.jsonl  '+selfLog.length+' owner self-visit signature(s)',
   '',
   'Run:',
   '  node scripts/visitor-reconcile.mjs --input '+path.join(dir,'events.jsonl')+' \\',
   '    --self-log '+path.join(dir,'self-log.jsonl')+' --goal 20'
  ].join('\n'));
  console.log('已写出合成数据到 '+dir+'（'+events.length+' 条事件，'+selfLog.length+' 条自己访问记录）');
  console.log('注意：这是合成数据，不能当真实流量。');
  return 0;
 }
 let events=[];
 let source='file';
 let fixtureSelfLog=[];
 if(args.fixture){
  const {buildSyntheticLog,buildSyntheticSelfLog}=await import('./visitor-reconcile-fixture.mjs');
  const day=args.day&&args.day!==true?String(args.day):metricDay(new Date());
  events=buildSyntheticLog(day);
  fixtureSelfLog=buildSyntheticSelfLog(day);
  source='synthetic';
 }else if(args.input){
  const inputFile=String(args.input);
  events=readEventLog(inputFile);
  source='file';
  // A marker file next to the log keeps fabricated data from ever being
  // presented as real traffic.
  if(fs.existsSync(path.join(path.dirname(path.resolve(inputFile)),'SYNTHETIC')))source='synthetic';
 }else{
  console.error('用法：node scripts/visitor-reconcile.mjs --input <event-log.jsonl> [--day YYYY-MM-DD] [--self-log <file>] [--goal 20] [--json <out>] [--html <out>]');
  console.error('   或：node scripts/visitor-reconcile.mjs --fixture [--day YYYY-MM-DD]');
  console.error('   或：node scripts/visitor-reconcile.mjs --explain');
  console.error('   或：node scripts/visitor-reconcile.mjs --mark-self <签名> [--self-log <file>] [--note "说明"]');
  console.error('   或：node scripts/visitor-reconcile.mjs --dump-fixture <目录> [--day YYYY-MM-DD]');
  return 2;
 }
 const selfSignatures=readSelfLog(args['self-log']&&args['self-log']!==true?String(args['self-log']):null);
 for(const record of fixtureSelfLog){
  const sig=normSig(record?.sig);
  if(sig)selfSignatures.add(sig);
 }
 const day=args.day&&args.day!==true?String(args.day):metricDay(new Date());
 const goal=Number(args.goal||GOAL_DEFAULT);
 const result=reconcile(events,{day,goal,selfSignatures,source});
 let crosscheck=null;
 if(args['report-file']){
  crosscheck=crossCheck(result,JSON.parse(fs.readFileSync(String(args['report-file']),'utf8')));
 }else if(args['report-url']&&args['report-url']!==true){
  try{
   const headers={};
   if(args['owner-email'])headers['oai-authenticated-user-email']=String(args['owner-email']);
   if(args['owner-id'])headers['oai-authenticated-user-id']=String(args['owner-id']);
   const response=await fetch(String(args['report-url']),{headers});
   const body=await response.json().catch(()=>({}));
   if(!response.ok)crosscheck=crossCheck(result,{available:false,reason:response.status===401?'sign_in_required':response.status===403?'owner_required':('http_'+response.status)});
   else crosscheck=crossCheck(result,body);
  }catch(error){crosscheck=crossCheck(result,{available:false,reason:'fetch_failed:'+error.message})}
 }
 console.log(renderReport(result,{crosscheck}));
 if(args.json&&args.json!==true){
  fs.mkdirSync(path.dirname(String(args.json)),{recursive:true});
  fs.writeFileSync(String(args.json),JSON.stringify({...result,crosscheck},null,2));
 }
 if(args.html&&args.html!==true){
  fs.mkdirSync(path.dirname(String(args.html)),{recursive:true});
  fs.writeFileSync(String(args.html),renderPanel(result,{crosscheck}));
 }
 return 0;
}

// Only run the CLI when this exact file is the entry point. A plain suffix
// check would also fire on tests/visitor-reconcile.mjs.
const invokedDirectly=process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url);
if(invokedDirectly){
 main().then(code=>{process.exitCode=code}).catch(error=>{console.error(String(error&&error.message||error));process.exitCode=1});
}
