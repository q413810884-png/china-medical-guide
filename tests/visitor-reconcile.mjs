// Correctness checks for the day visitor reconciliation tool.
//
// Everything here runs on SYNTHETIC data. The expected numbers are fixed in
// scripts/visitor-reconcile-fixture.mjs so they can be checked by hand.
//
// Run: node tests/visitor-reconcile.mjs
import assert from 'node:assert/strict';
import {reconcile,classifyEvent,shanghaiHour,metricDay} from '../scripts/visitor-reconcile.mjs';
import {buildSyntheticLog,buildSyntheticSelfLog,fixtureExpectations} from '../scripts/visitor-reconcile-fixture.mjs';

const DAY='2026-11-28';
const selfSignatures=new Set(buildSyntheticSelfLog(DAY).map(r=>String(r.sig).toLowerCase()));
const events=buildSyntheticLog(DAY);
const result=reconcile(events,{day:DAY,goal:20,selfSignatures,source:'synthetic'});
const t=result.totals;
const expected=fixtureExpectations;

// --- totals: the four classes must account for every single event ---------
assert.equal(t.events,expected.day_events,`day events should be ${expected.day_events}`);
assert.equal(t.human_visitors,expected.human_visitors,`human visitors should be ${expected.human_visitors}`);
assert.equal(t.human_events,expected.human_events,`human events should be ${expected.human_events}`);
assert.equal(t.human_events_without_signature,expected.human_events_without_signature,'unsignatured human events');
assert.equal(t.bot_events,expected.bot_events,`bot events should be ${expected.bot_events}`);
assert.equal(t.bot_visitors,expected.bot_visitors,`bot visitors should be ${expected.bot_visitors}`);
assert.equal(t.self_events,expected.self_events,`self events should be ${expected.self_events}`);
assert.equal(t.self_visitors,expected.self_visitors,`self visitors should be ${expected.self_visitors}`);
assert.equal(t.optout_events,expected.optout_events,`optout events should be ${expected.optout_events}`);
assert.equal(t.optout_visitors,expected.optout_visitors,`optout visitors should be ${expected.optout_visitors}`);
assert.equal(
 t.bot_events+t.self_events+t.optout_events+t.human_events,
 t.events,
 'bot + self + optout + human events must equal the total event count'
);
assert.equal(t.invalid_records,0,'no unparsable records expected');
console.log('PASS: totals — 38 events split into human 26 / bot 6 / self 4 / optout 2, nothing lost');

// --- the naive reading is wrong, and the tool says so --------------------
assert.ok(t.events>t.human_visitors,'raw event count must exceed the visitor count');
assert.equal(t.events-t.human_visitors,18,'the naive count overstates people by 18');
console.log('PASS: naive event count 38 would overstate the 20 real visitors by 18');

// --- repeat visits collapse to one person --------------------------------
const repeatSignatures=['h03','h07','h11','h16','h20'];
const repeatEvents=events.filter(e=>repeatSignatures.includes(String(e.sig).toLowerCase()));
assert.equal(repeatEvents.length,10,'the five returning visitors produced 10 events');
assert.equal(t.human_visitors,20,'ten events from five visitors must count as five people');
console.log('PASS: repeat visits deduped — 10 events from 5 returning visitors count as 5 people');

// --- channel attribution uses the first touch, not the last ---------------
const channelVisitors=Object.fromEntries(result.channels.map(r=>[r.channel,r.visitors]));
assert.deepEqual(channelVisitors,expected.channel_visitors,'channel visitor split');
const channelHumanEvents=Object.fromEntries(result.channels.map(r=>[r.channel,r.events]));
assert.deepEqual(channelHumanEvents,expected.channel_human_events,'channel human-event split');
const channelAllEvents=Object.fromEntries(result.channels.map(r=>[r.channel,r.all_events]));
assert.deepEqual(channelAllEvents,expected.channel_all_events,'channel all-event split');
assert.equal(channelVisitors.direct,3,'the 5 repeat visits came from direct but are not direct visitors');
assert.equal(channelVisitors.google,8,'google keeps the 2 visitors whose later visit was direct');
assert.equal(channelHumanEvents.direct,9,'direct has 9 human actions (3 visitors + 5 returns + 1 unsigned)');
assert.equal(channelAllEvents.direct,12,'direct also carries 2 self visits and 1 bot hit');
const humanEventSum=Object.values(channelHumanEvents).reduce((a,b)=>a+b,0);
const allEventSum=Object.values(channelAllEvents).reduce((a,b)=>a+b,0);
assert.equal(humanEventSum,t.human_events,'human events per channel must add up');
assert.equal(allEventSum,t.events,'all events per channel must add up');
console.log('PASS: channels attributed by first touch — google 8, bing 4, direct 3, youtube 2, reddit 1, tiktok 1, other 1');

// --- hourly curve, the thing the 20-person goal is tracked against --------
for(const [hour,cumulative] of Object.entries(expected.cumulative_by_hour)){
 const slot=result.hourly[Number(hour)];
 assert.equal(slot.cumulative_visitors,cumulative,`cumulative visitors at ${hour}:00 should be ${cumulative}`);
}
assert.equal(result.hourly[result.hourly.length-1].cumulative_visitors,20,'the curve must land on 20');
let previous=0;
for(const slot of result.hourly){
 assert.ok(slot.cumulative_visitors>=previous,'the cumulative curve must never go down');
 previous=slot.cumulative_visitors;
}
console.log('PASS: hourly cumulative curve — 2 at 06:00 rising to 20 at 21:00, monotonic');

// --- the self-visit log is what makes self detection work ----------------
const withoutSelfLog=reconcile(events,{day:DAY,goal:20,selfSignatures:new Set(),source:'synthetic'});
assert.equal(withoutSelfLog.totals.self_visitors,1,'only the inline-flagged self visit is known without the log');
assert.equal(withoutSelfLog.totals.human_visitors,21,'the unmarked self visit leaks into the people count — the blind spot');
assert.equal(t.self_visitors,2,'the self-visit log catches the unmarked owner visit');
console.log('PASS: self-visit log — without it the owner\'s own visit inflates the count from 20 to 21');

// --- an event with no signature must not invent a person -----------------
assert.equal(t.human_events_without_signature,1,'the unsignatured event is reported separately');
assert.equal(t.human_visitors,20,'the unsignatured event does not add a visitor');
console.log('PASS: unsignatured human event is reported but never counted as a person');

// --- classification rules, one by one ------------------------------------
const chrome='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
assert.equal(classifyEvent({ua:''}),'bot','missing user agent is a bot');
assert.equal(classifyEvent({ua:'unknown'}),'bot','unknown user agent is a bot');
assert.equal(classifyEvent({ua:'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'}),'bot','Googlebot is a bot');
assert.equal(classifyEvent({ua:'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'}),'bot','bingbot is a bot');
assert.equal(classifyEvent({ua:'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)'}),'bot','Baiduspider is a bot');
assert.equal(classifyEvent({ua:'curl/8.4.0'}),'bot','curl is a bot');
assert.equal(classifyEvent({ua:'python-requests/2.32.3'}),'bot','python-requests is a bot');
assert.equal(classifyEvent({ua:chrome,self:true}),'self','the self flag wins over everything else');
assert.equal(classifyEvent({ua:chrome,sig:'abc'},{selfSignatures:new Set(['abc'])}),'self','a signature in the self log is self');
assert.equal(classifyEvent({ua:chrome,gpc:true}),'optout','GPC is an opt-out');
assert.equal(classifyEvent({ua:chrome,dnt:true}),'optout','DNT is an opt-out');
assert.equal(classifyEvent({ua:chrome}),'human','a normal browser is a human candidate');
assert.equal(classifyEvent({ua:chrome,gpc:true,self:true}),'self','self is checked before opt-out');
console.log('PASS: classification rules — bot / self / optout / human each fire on their own trigger');

// --- day boundary follows Asia/Shanghai, the same as the production table -
assert.equal(metricDay(new Date('2026-11-27T23:30:00+08:00')),'2026-11-27','23:30 Shanghai is still the 27th');
assert.equal(metricDay(new Date('2026-11-28T00:30:00+08:00')),'2026-11-28','00:30 Shanghai is the 28th');
assert.equal(metricDay(new Date('2026-11-27T17:00:00Z')),'2026-11-28','17:00Z is 01:00 the next day in Shanghai');
assert.equal(shanghaiHour(Date.parse('2026-11-27T17:00:00Z')),1,'the same instant is 01:00 in Shanghai');
assert.equal(shanghaiHour(Date.parse('2026-11-28T06:03:00+08:00')),6,'06:03 Shanghai is hour 6');
console.log('PASS: day and hour boundaries use Asia/Shanghai, matching metricDay()');

// --- a different day is a different day ----------------------------------
const otherDay=reconcile(events,{day:'2026-11-27',goal:20,selfSignatures,source:'synthetic'});
assert.equal(otherDay.totals.events,0,'no events belong to the 27th');
console.log('PASS: events are bucketed into exactly one day');

// --- the tool refuses to invent people out of thin air -------------------
assert.ok(result.caveats.length>=5,'the known limits must ship with the result');
assert.ok(result.rules.length===4,'the four classification rules must ship with the result');
console.log('PASS: rules and known limits are carried in the output');

console.log('\nALL PASS — visitor reconciliation is correct on the synthetic day.');
