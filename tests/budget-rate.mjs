import assert from 'node:assert/strict';
import {readBudgetRate} from '../worker/budget-rate.mjs';
const now=Date.parse('2026-11-22T12:00:00Z');let calls=0;
const fetcher=async url=>{calls++;assert.equal(url,'https://api.frankfurter.dev/v2/rate/cny/usd');return Response.json({base:'CNY',quote:'USD',rate:0.14,date:'2026-11-21'})};
assert.equal((await readBudgetRate('CNY','USD',{fetcher,now})).rate,0.14);
assert.equal((await readBudgetRate('CNY','CNY',{fetcher,now})).rate,1);assert.equal(calls,1);
await assert.rejects(readBudgetRate('CNY','https://evil.example',{fetcher,now}),/Unsupported/);assert.equal(calls,1);
for(const changes of [{rate:0},{rate:-1},{date:'2020-01-01'},{date:'2026-11-23'},{base:'USD'},{quote:'EUR'}]){
 await assert.rejects(readBudgetRate('CNY','USD',{now,fetcher:async()=>Response.json({base:'CNY',quote:'USD',rate:0.14,date:'2026-11-21',...changes})}),/stale|unverified/);
}
await assert.rejects(readBudgetRate('CNY','USD',{now,fetcher:async()=>new Response('failed',{status:503})}),/unavailable/);
console.log('PASS: reference FX validates currencies, pair, date and positive rate; same currency avoids network; stale/future/failed responses do not produce a conversion. Local transport tests only.');
