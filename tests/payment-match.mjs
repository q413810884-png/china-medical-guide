import assert from 'node:assert/strict';
import {matchInformationPayment} from '../worker/payment-match.mjs';
import {evaluateAccess} from '../worker/access.mjs';
const order={product:'all-information-seven-days',orderId:'order1',owner:'a',providerProductId:'information-only',checkoutId:'checkout1',mode:'test',amountMinor:300,currency:'USD'};
const payment={...order,paymentId:'payment1',recurring:false,status:'succeeded',paidAt:'2026-11-20T00:00:00Z'};
assert.equal(matchInformationPayment(payment,order).status,'paid');
for(const key of ['orderId','owner','providerProductId','checkoutId','mode','amountMinor','currency','recurring'])assert.throws(()=>matchInformationPayment({...payment,[key]:'wrong'},order));
for(const [key,status] of [['refundPending','refund_pending'],['refunded','refunded'],['disputed','access_revoked']]){
 const revoked=matchInformationPayment({...payment,[key]:true},order);assert.equal(revoked.status,status);
 const paid=matchInformationPayment(payment,order);
 for(const events of [[paid,revoked],[revoked,paid]])assert.equal(evaluateAccess(events,'a',Date.parse('2026-11-20T01:00:00Z')).active,false);
}
for(const status of ['failed','pending','cancelled'])assert.equal(matchInformationPayment({...payment,status},order),null);
assert.throws(()=>matchInformationPayment({...payment,paidAt:'invalid'},order));
console.log('PASS: normalized information-payment matching and revocation. Local fixtures only; no provider request, signature verification or webhook route.');
