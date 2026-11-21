import assert from 'node:assert/strict';
import {evaluateAccess, ACCESS_DURATION_MS} from '../worker/access.mjs';
const start=Date.parse('2026-11-20T00:00:00Z');
const paid={paymentId:'payment-1',owner:'a',product:'all-information-seven-days',status:'paid',paidAt:new Date(start).toISOString()};
assert.equal(evaluateAccess([paid],'a',start).active,true);
assert.equal(evaluateAccess([paid],'a',start+ACCESS_DURATION_MS-1).active,true);
assert.equal(evaluateAccess([paid],'a',start+ACCESS_DURATION_MS).active,false);
assert.equal(evaluateAccess([paid],'b',start).active,false);
assert.equal(evaluateAccess([paid],null,start).active,false);
for(const status of ['unpaid','failed','refunded','refund_pending']) assert.equal(evaluateAccess([{...paid,status}],'a',start).active,false);
assert.equal(evaluateAccess([paid],'a',start-1).active,false);
assert.equal(evaluateAccess([{...paid,paidAt:'invalid'}],'a',start).active,false);
assert.deepEqual(evaluateAccess([paid,paid],'a',start),evaluateAccess([paid],'a',start));
const laterDuplicate={...paid,paidAt:new Date(start+86400000).toISOString()};
for (const records of [[paid,laterDuplicate],[laterDuplicate,paid]]) {
 assert.equal(evaluateAccess(records,'a',start+ACCESS_DURATION_MS).active,false);
 assert.equal(evaluateAccess(records,'a',start+86400000).expiresAt,new Date(start+ACCESS_DURATION_MS).toISOString());
}
assert.equal(evaluateAccess([{...paid,status:'refunded'},{...paid,paymentId:'payment-2',paidAt:new Date(start+1000).toISOString()}],'a',start+1000).active,true);
for (const status of ['refunded','refund_pending']) {
  const revoked={...paid,status};
  assert.equal(evaluateAccess([paid,revoked],'a',start).active,false);
  assert.equal(evaluateAccess([revoked,paid],'a',start).active,false);
}
assert.equal(evaluateAccess([{...paid,paymentId:undefined}],'a',start).active,false);
console.log('PASS: seven-day policy boundaries, owner isolation, refund exclusion, invalid/future timestamps and duplicate records. Policy unit test only; no payment or route integration.');
