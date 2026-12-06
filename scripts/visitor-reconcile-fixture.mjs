// Synthetic visit event log for the day visitor reconciliation.
//
// SYNTHETIC DATA. Every record here is fabricated for testing. It must never
// be presented as real traffic, and the tool labels fixture output as such.
//
// The shape is fixed so the expected result can be checked by hand:
//   20 distinct human signatures -> 25 human events (5 visitors return)
//   6 bot signatures               -> 6 events
//   2 self signatures              -> 4 events (s01 flagged inline, s02 only
//                                    known through the self-visit log)
//   2 privacy opt-out signatures   -> 2 events
//   1 human event with no signature-> 1 event, cannot be proven to be a
//                                    different person, so not counted
//   38 events total, 30 distinct signatures
//
// Human visitors by first-touch channel: google 8, bing 4, direct 3,
// youtube 2, reddit 1, tiktok 1, other 1.
// The five repeat visits all come from a different channel than the visitor's
// first touch, so a tool that attributed by "last channel" would disagree.

const CHROME='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const FIREFOX='Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:142.0) Gecko/20100101 Firefox/142.0';
const SAFARI='Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1';

// [signature, [[hour, minute, channel], ...], page, event, userAgent]
const humanPlan=[
 ['h01',[[6,3,'google']],'discovery','coverage_check',CHROME],
 ['h02',[[6,41,'google']],'discovery','coverage_check',FIREFOX],
 ['h03',[[7,12,'google'],[12,20,'direct']],'access','access_open',CHROME],
 ['h04',[[7,55,'google']],'access','access_open',SAFARI],
 ['h05',[[8,7,'google']],'discovery','coverage_check',FIREFOX],
 ['h06',[[8,48,'google']],'access','access_open',CHROME],
 ['h07',[[9,14,'google'],[14,31,'direct']],'access','access_open',SAFARI],
 ['h08',[[10,2,'google']],'discovery','coverage_check',CHROME],
 ['h09',[[9,37,'bing']],'discovery','coverage_check',FIREFOX],
 ['h10',[[10,19,'bing']],'access','access_open',CHROME],
 ['h11',[[11,6,'bing'],[17,44,'direct']],'access','access_open',FIREFOX],
 ['h12',[[11,52,'bing']],'discovery','coverage_check',SAFARI],
 ['h13',[[12,11,'direct']],'access','access_open',CHROME],
 ['h14',[[13,28,'direct']],'discovery','coverage_check',FIREFOX],
 ['h15',[[14,9,'direct']],'access','access_open',SAFARI],
 ['h16',[[15,33,'youtube'],[19,8,'direct']],'access','access_open',CHROME],
 ['h17',[[16,21,'youtube']],'access','access_open',FIREFOX],
 ['h18',[[18,4,'reddit']],'discovery','coverage_check',SAFARI],
 ['h19',[[19,47,'tiktok']],'access','access_open',CHROME],
 ['h20',[[21,16,'other'],[22,3,'direct']],'access','access_open',FIREFOX]
];

const botPlan=[
 ['b01',[[3,22,'google']],'discovery','coverage_check','Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'],
 ['b02',[[4,9,'bing']],'discovery','coverage_check','Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'],
 ['b03',[[5,30,'other']],'access','access_open','Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)'],
 ['b04',[[7,44,'direct']],'access','access_open','curl/8.4.0'],
 ['b05',[[9,58,'google']],'discovery','coverage_check',''],
 ['b06',[[12,26,'other']],'access','access_open','python-requests/2.32.3']
];

const selfPlan=[
 ['s01',[[9,12,'google'],[13,26,'google']],'access','access_open',CHROME],
 ['s02',[[14,51,'direct'],[20,7,'direct']],'access','access_open',CHROME]
];

const optoutPlan=[
 ['o01',[[10,33,'google']],'discovery','coverage_check',CHROME],
 ['o02',[[16,58,'bing']],'access','access_open',FIREFOX]
];

const stamp=(day,hour,minute)=>`${day}T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}:00+08:00`;

export const fixtureExpectations={
 day_events:38,
 human_visitors:20,
 human_events:26,
 human_events_without_signature:1,
 bot_events:6,
 bot_visitors:6,
 self_events:4,
 self_visitors:2,
 optout_events:2,
 optout_visitors:2,
 channel_visitors:{google:8,bing:4,direct:3,youtube:2,reddit:1,tiktok:1,other:1},
 channel_human_events:{google:8,bing:4,direct:9,youtube:2,reddit:1,tiktok:1,other:1},
 channel_all_events:{google:13,bing:6,direct:12,youtube:2,reddit:1,tiktok:1,other:3},
 cumulative_by_hour:{6:2,7:4,8:6,9:8,10:10,11:12,12:13,13:14,14:15,15:16,16:17,18:18,19:19,21:20}
};

export function buildSyntheticLog(day='2026-11-28'){
 const events=[];
 const push=(plan,{self=false,gpc=false,dnt=false}={})=>{
  for(const [sig,hits,page,event,ua] of plan){
   for(const [hour,minute,channel] of hits){
    const record={ts:stamp(day,hour,minute),event,page,channel,ua,sig};
    if(self)record.self=true;
    if(gpc)record.gpc=true;
    if(dnt)record.dnt=true;
    events.push(record);
   }
  }
 };
 push(humanPlan);
 push(botPlan);
 push(selfPlan.slice(0,1),{self:true});
 push(selfPlan.slice(1)); // s02 is only known through the self-visit log
 push(optoutPlan.slice(0,1),{gpc:true});
 push(optoutPlan.slice(1),{dnt:true});
 // A real browser with no visitor signature: cannot be proven to be a
 // different person, so it must not inflate the visitor count.
 events.push({ts:stamp(day,18,52),event:'access_open',page:'access',channel:'direct',ua:SAFARI,sig:''});
 events.sort((a,b)=>a.ts<b.ts?-1:a.ts>b.ts?1:0);
 return events;
}

// s01 is flagged inline on the event; s02 is only recognisable through this log.
export function buildSyntheticSelfLog(day='2026-11-28'){
 return [
  {ts:`${day}T14:51:00+08:00`,sig:'s02',note:'owner visit, recognised through the self-visit log'}
 ];
}
