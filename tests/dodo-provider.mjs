// Cryptographic/protocol fixtures only. fetcher below never makes a network request.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {informationDodoTestConfig,verifyInformationDodoWebhook,reconcileInformationDodoWebhook} from '../worker/dodo-provider.mjs';
const now=Date.parse('2026-11-20T12:00:00Z');
const secret='whsec_'+btoa('SYNTHETIC-KEY-NOT-A-REAL-PROVIDER-SECRET');
const env={DODO_INFORMATION_TEST_ENABLED:'true',DODO_INFORMATION_MODE:'test',DODO_INFORMATION_API_KEY:'dodo_test_SYNTHETIC_NOT_A_REAL_API_KEY',DODO_INFORMATION_PRODUCT_ID:'pdt_SYNTHETIC_INFORMATION',DODO_INFORMATION_BUSINESS_ID:'bus_SYNTHETIC',DODO_INFORMATION_BRAND_ID:'brand_SYNTHETIC_INFORMATION',DODO_INFORMATION_WEBHOOK_SECRET:secret};
const order={orderId:'SYNTHETIC-ORDER',owner:'SYNTHETIC-OWNER',product:'all-information-seven-days',providerProductId:env.DODO_INFORMATION_PRODUCT_ID,checkoutId:'SYNTHETIC-CHECKOUT',mode:'test',amountMinor:500,currency:'USD'};
const successAt='2026-11-20T11:59:00.000Z';
const original={payment_id:'pay_SYNTHETIC',business_id:env.DODO_INFORMATION_BUSINESS_ID,brand_id:env.DODO_INFORMATION_BRAND_ID,metadata:{information_product:order.product,order_id:order.orderId,owner:order.owner},product_cart:[{product_id:order.providerProductId,quantity:1}],checkout_session_id:order.checkoutId,total_amount:550,tax:50,currency:'USD',subscription_id:null,subscription_ids:[],status:'succeeded',created_at:'2026-11-20T11:50:00Z',updated_at:'2026-11-20T11:59:59Z',refund_status:null,refunds:[],disputes:[]};
let current=structuredClone(original),calls=0,storedStart=null;
const fetcher=async(url,options)=>{
  calls++;assert.equal(url,'https://test.dodopayments.com/payments/pay_SYNTHETIC');
  assert.equal(options.method,'GET');assert.equal(options.redirect,'manual');
  assert.equal(options.headers.Authorization,'Bearer '+env.DODO_INFORMATION_API_KEY);
  return new Response(JSON.stringify(current),{headers:{'content-type':'application/json'}});
};
async function signed(type='payment.succeeded',changes={}) {
  const raw=JSON.stringify({type,business_id:env.DODO_INFORMATION_BUSINESS_ID,timestamp:successAt,data:{payment_id:'pay_SYNTHETIC'},...changes});
  const id='msg_SYNTHETIC',stamp=String(Math.floor(now/1000));
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode('SYNTHETIC-KEY-NOT-A-REAL-PROVIDER-SECRET'),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(id+'.'+stamp+'.'+raw)));
  const signature=btoa(String.fromCharCode(...bytes));
  return {raw,headers:new Headers({'webhook-id':id,'webhook-timestamp':stamp,'webhook-signature':'v1,'+signature})};
}
const reconcile=async(type='payment.succeeded',changes={})=>reconcileInformationDodoWebhook({...await signed(type,changes),env,loadOrder:async id=>id===order.orderId?order:null,findPaidAt:async()=>storedStart,fetcher,now});
for(const changed of [{DODO_INFORMATION_MODE:'live'},{DODO_INFORMATION_TEST_ENABLED:'false'},{DODO_INFORMATION_API_KEY:'dodo_live_SYNTHETIC_NOT_A_REAL_API_KEY'}])assert.throws(()=>informationDodoTestConfig({...env,...changed}));
const valid=await signed();
assert.equal((await verifyInformationDodoWebhook(valid.raw,valid.headers,secret,now)).webhookId,'msg_SYNTHETIC');
await assert.rejects(()=>verifyInformationDodoWebhook(valid.raw+' ',valid.headers,secret,now),/signature/);
await assert.rejects(()=>verifyInformationDodoWebhook(valid.raw,valid.headers,secret,now+301000),/stale/);
await assert.rejects(()=>verifyInformationDodoWebhook('x'.repeat(262145),valid.headers,secret,now),/body/);
const rotated=new Headers(valid.headers);rotated.set('webhook-signature','v1,AAAA '+rotated.get('webhook-signature'));
assert.equal((await verifyInformationDodoWebhook(valid.raw,rotated,secret,now)).type,'payment.succeeded');
let result=await reconcile();assert.equal(result.record.status,'paid');assert.equal(result.record.paidAt,successAt);
assert.notEqual(result.record.paidAt,original.created_at);assert.notEqual(result.record.paidAt,original.updated_at);
storedStart=successAt;result=await reconcile('payment.succeeded',{timestamp:'2026-11-20T11:59:59Z'});assert.equal(result.record.paidAt,successAt);
for(const mutation of [
  p=>p.business_id='other',p=>p.brand_id='other',p=>p.metadata.information_product='video-product',p=>p.metadata.owner='other',
  p=>p.checkout_session_id='other',p=>p.product_cart[0].quantity=2,p=>p.product_cart[0].product_id='pdt_OTHER',
  p=>p.total_amount=500,p=>p.tax=-1,p=>p.currency='EUR',p=>p.subscription_ids=['sub_SYNTHETIC'],p=>p.subscription_ids='sub_SYNTHETIC',p=>p.refunds=null,p=>p.refund_status='unexpected',p=>p.refunds=[{status:'unexpected'}]
]) {current=structuredClone(original);mutation(current);await assert.rejects(()=>reconcile());}
current=structuredClone(original);
let before=calls;await assert.rejects(()=>reconcile('payment.succeeded',{business_id:'other'}),/business mismatch/);assert.equal(calls,before);
result=await reconcile('product.updated');assert.equal(result.ignored,true);assert.equal(calls,before);
const tampered=await signed();before=calls;
await assert.rejects(()=>reconcileInformationDodoWebhook({...tampered,raw:tampered.raw+' ',env,loadOrder:async()=>order,findPaidAt:async()=>null,fetcher,now}),/signature/);assert.equal(calls,before);
for(const status of ['failed','processing','cancelled']){current={...original,status};assert.equal((await reconcile()).record,null);}
current={...original,refunds:[{status:'pending'}]};assert.equal((await reconcile('refund.pending')).record.status,'refund_pending');
current={...original,refunds:[{status:'succeeded'}]};assert.equal((await reconcile('refund.succeeded')).record.status,'refunded');
current={...original,disputes:[{dispute_status:'dispute_opened'}]};assert.equal((await reconcile('dispute.opened')).record.status,'access_revoked');
current=structuredClone(original);storedStart=null;
result=await reconcile('refund.failed');assert.equal(result.reviewRequired,true);assert.equal(result.record,undefined);
for(const timestamp of ['invalid','2026-11-20T12:01:00Z','2026-11-20T11:49:00Z'])assert.equal((await reconcile('payment.succeeded',{timestamp})).reviewRequired,true);
await assert.rejects(()=>reconcileInformationDodoWebhook({...valid,env,loadOrder:async()=>order,findPaidAt:async()=>successAt,fetcher:async()=>new Response('private upstream error',{status:503}),now}),/Payment provider read failed/);
assert.match(fs.readFileSync('dist/server/index.js','utf8'),/createInformationTestRoutes/);
for(const file of ['public/app.js','public/access.js','public/payment-test.js'])assert.doesNotMatch(fs.readFileSync(file,'utf8'),/DODO_INFORMATION_API_KEY|WEBHOOK_SECRET/);
console.log('PASS: isolated Dodo protocol fixtures: raw-body HMAC, replay window, key rotation, authoritative-state re-read, business/brand/order/price/tax/account matching, original success time, failed/refund/dispute outcomes and no deployed route/live mode. NO provider sandbox request or real payment.');
