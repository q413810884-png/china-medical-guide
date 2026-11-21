// Policy tests only: synthetic provider readers, no remote calls.
import assert from 'node:assert/strict';
import {createPreparedPreviousPurchaseReview} from '../scripts/lib/live-repurchase-preparation.mjs';
const paid=Date.parse('2026-11-21T03:00:00Z'),day=86400000;
const order={mode:'live',owner:'OWNER',state:'checkout_ready',paymentId:'pay_SYNTHETIC'};
const baseSession={paymentId:order.paymentId,paymentStatus:'succeeded',createdAt:new Date(paid-1000).toISOString()};
const baseEvidence={provider:{status:'succeeded',refunded:false,refundPending:false},payment:{created_at:new Date(paid-500).toISOString(),disputes:[]}};
let session,evidence,original,clock;
const reset=()=>{session=structuredClone(baseSession);evidence=structuredClone(baseEvidence);original=new Date(paid).toISOString();clock=paid+7*day;};reset();
const provider={identity:{mode:'live'},async inspectCheckout(){return session;},async inspectRefundEvidence(){return evidence;}};
const review=createPreparedPreviousPurchaseReview({provider,findPaidAt:async()=>original,now:()=>clock});
assert.equal(await review([order],'OWNER'),true);
for(const changes of [{owner:'OTHER'},{mode:'test'},{state:'needs_review'},{paymentId:null}])assert.equal(await review([{...order,...changes}],'OWNER'),false);
for(const change of [()=>{clock--;},()=>{original=null;},()=>{original='invalid';},()=>{session.paymentId='pay_OTHER';},()=>{session.paymentStatus='processing';},()=>{session.createdAt=new Date(paid+1).toISOString();},()=>{session.createdAt='invalid';},()=>{evidence.provider.refunded=true;},()=>{evidence.provider.refundPending=true;},()=>{evidence.provider.status='failed';},()=>{evidence.payment.disputes=[{dispute_status:'dispute_won'}];},()=>{evidence.payment.created_at='invalid';}]){reset();change();assert.equal(await review([order],'OWNER'),false);}
reset();provider.inspectCheckout=async()=>{throw Error('Synthetic outage');};await assert.rejects(()=>review([order],'OWNER'),/outage/);
console.log(JSON.stringify({result:'PASS',scope:'LOCAL repurchase policy + synthetic provider readers',verified:['only expired original period permits review','matching bound session/payment','unresolved/refund/dispute/unknown timestamp denied','provider outage never assumed safe'],notProven:['actual provider session expiry or reuse prevention','real repeat purchase']}));
