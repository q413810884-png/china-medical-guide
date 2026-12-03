// Offline LIVE-shape protocol tests. Every HTTP request is rewritten to loopback.
// Synthetic approval flags below are fixtures, not real merchant qualifications.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {createPreparedLiveHTTP} from '../scripts/lib/live-http-preparation.mjs';
import {DatabaseSync} from 'node:sqlite';
import {createInformationRefundStore} from '../worker/information-refund-store.mjs';
import {prepareVerifiedInformationRefundRecovery,evaluateInformationRecoveredAccess} from '../worker/information-refund-recovery.mjs';
import {createPreparedLiveDelivery} from '../scripts/lib/live-delivery-preparation.mjs';
import {createPreparedLiveCheckoutCoordinator} from '../scripts/lib/live-checkout-preparation.mjs';
import {createPreparedLiveInformationProvider} from '../scripts/lib/live-provider-preparation.mjs';
import {evaluateAccess,ACCESS_DURATION_MS} from '../worker/access.mjs';
const now=Date.parse('2026-11-21T03:00:00Z'),start=new Date(now-1000).toISOString();
const signing='SYNTHETIC-LIVE-PROTOCOL-NOT-A-REAL-KEY';
const env={DODO_INFORMATION_LIVE_ENABLED:'true',DODO_INFORMATION_LIVE_MERCHANT_APPROVED:'true',DODO_INFORMATION_LIVE_API_KEY:'dodo_live_SYNTHETIC_NOT_A_REAL_API_KEY',DODO_INFORMATION_LIVE_PRODUCT_ID:'pdt_LOCAL_LIVE',DODO_INFORMATION_LIVE_BUSINESS_ID:'bus_LOCAL',DODO_INFORMATION_LIVE_BRAND_ID:'brand_LOCAL',DODO_INFORMATION_LIVE_WEBHOOK_SECRET:'whsec_'+btoa(signing),DODO_INFORMATION_PRODUCT_ID:'pdt_LOCAL_TEST'};
const offer={product:'all-information-seven-days',amountMinor:500,currency:'USD',durationHours:168,autoRenew:false,launchTermsApproved:true,liveSalesApproved:true,operatorDisplayName:'SYNTHETIC OPERATOR',supportEmail:'synthetic@example.com',humanSupportOwnerConfirmed:true};
const claim={orderId:'LOCAL-LIVE-ORDER',owner:'LOCAL-OWNER',mode:'live',product:offer.product,providerProductId:'pdt_LOCAL_LIVE',providerBrandId:'brand_LOCAL',amountMinor:500,currency:'USD',state:'checkout_creating',medicalNote:'SYNTHETIC_PRIVATE_DO_NOT_SEND'};
const order={...claim,state:'checkout_ready',checkoutId:'cks_LOCAL',paymentId:null};
const catalog={product_id:'pdt_LOCAL_LIVE',business_id:'bus_LOCAL',brand_id:'brand_LOCAL',is_recurring:false,price:{type:'one_time_price',price:500,currency:'USD',tax_inclusive:false,pay_what_you_want:false,purchasing_power_parity:false,discount:0,discount_bps:0}};
const original={payment_id:'pay_LOCAL',business_id:'bus_LOCAL',brand_id:'brand_LOCAL',metadata:{order_id:order.orderId,owner:order.owner,information_product:order.product},product_cart:[{product_id:catalog.product_id,quantity:1}],checkout_session_id:order.checkoutId,total_amount:550,tax:50,currency:'USD',subscription_id:null,subscription_ids:[],status:'succeeded',created_at:new Date(now-2000).toISOString(),updated_at:new Date(now+5000).toISOString(),refund_status:null,refunds:[],disputes:[],customer:{email:'SYNTHETIC_PRIVATE_CUSTOMER@example.com'}};
let sessionSnapshot=null;
let product=structuredClone(catalog),payment=structuredClone(original),checkoutURL='https://checkout.dodopayments.com/LOCAL',checkoutSession='cks_LOCAL',catalogStatus=200,postFails=false,postBody,calls=0,posts=0;
const server=http.createServer(async(req,res)=>{
 calls++;assert.equal(req.headers.authorization,'Bearer '+env.DODO_INFORMATION_LIVE_API_KEY);
 if(req.url==='/products/pdt_LOCAL_LIVE'){assert.equal(req.method,'GET');res.writeHead(catalogStatus,{'content-type':'application/json',...(catalogStatus===302?{location:'https://untrusted.invalid'}:{})});res.end(JSON.stringify(product));return;}
 if(req.url==='/checkouts'){assert.equal(req.method,'POST');posts++;let body='';for await(const part of req)body+=part;postBody=JSON.parse(body);if(postFails){res.destroy();return;}res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({session_id:checkoutSession,checkout_url:checkoutURL}));return;}
 if(req.url.startsWith('/checkouts/')){assert.equal(req.method,'GET');res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(sessionSnapshot));return;}
 assert(['/payments/pay_LOCAL','/payments/pay_HTTP','/payments/pay_EXPIRED_LATE'].includes(req.url));assert.equal(req.method,'GET');res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(payment));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const fetcher=(url,options)=>{assert.equal(new URL(url).origin,'https://live.dodopayments.com');assert.equal(options.redirect,'manual');return fetch('http://127.0.0.1:'+server.address().port+new URL(url).pathname,options);};
const create=(changes={},offerChanges={})=>createPreparedLiveInformationProvider({env:{...env,...changes},offer:{...offer,...offerChanges},fetcher});
async function signed(id,type='payment.succeeded',changes={}){
 const raw=JSON.stringify({business_id:'bus_LOCAL',type,timestamp:start,data:{payment_id:'pay_LOCAL'},...changes}),stamp=String(now/1000);
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(signing),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(id+'.'+stamp+'.'+raw));
 return {raw,headers:new Headers({'webhook-id':id,'webhook-timestamp':stamp,'webhook-signature':'v1,'+btoa(String.fromCharCode(...new Uint8Array(bytes)))})};
}
let savedStart=null;
const reconcile=async(adapter,id,type='payment.succeeded',changes={})=>adapter.reconcileWebhook({...await signed(id,type,changes),loadOrder:async id=>id===order.orderId?order:null,findPaidAt:async()=>savedStart,now});
try{
 const actualOffer=JSON.parse(fs.readFileSync('content/service-offer.json','utf8'));
 assert.throws(()=>createPreparedLiveInformationProvider({env,offer:{...actualOffer,liveSalesApproved:false},fetcher}),/approval/);
 for(const changes of [{DODO_INFORMATION_LIVE_ENABLED:'false'},{DODO_INFORMATION_LIVE_MERCHANT_APPROVED:'false'},{DODO_INFORMATION_LIVE_API_KEY:'dodo_test_SYNTHETIC_NOT_A_REAL_API_KEY'},{DODO_INFORMATION_LIVE_PRODUCT_ID:'pdt_LOCAL_TEST'}])assert.throws(()=>create(changes));
 for(const changes of [{liveSalesApproved:false},{operatorDisplayName:null},{amountMinor:300},{durationHours:24}])assert.throws(()=>create({},changes));
 assert.equal(calls,0); // Failed launch/config gates perform no provider requests.
 const adapter=create();const checkout=await adapter.createClaimedCheckout(claim);assert.equal(checkout.mode,'live');assert.equal(posts,1);
 assert.deepEqual(Object.keys(postBody.metadata).sort(),['information_product','order_id','owner']);assert(!JSON.stringify(postBody).includes('SYNTHETIC_PRIVATE'));assert.equal(postBody.billing_currency,'USD');assert.equal(postBody.feature_flags.allow_discount_code,false);assert.equal(postBody.feature_flags.require_terms_acceptance,true);
 const beforeClaimFailure=calls;await assert.rejects(()=>adapter.createClaimedCheckout({...claim,mode:'test'}));await assert.rejects(()=>adapter.createClaimedCheckout({...claim,state:'checkout_ready'}));assert.equal(calls,beforeClaimFailure);
 product={...catalog,price:{...catalog.price,price:590}};const postCount=posts;await assert.rejects(()=>adapter.createClaimedCheckout(claim),e=>e.checkoutNotAttempted===true);assert.equal(posts,postCount);product=structuredClone(catalog);
 catalogStatus=302;const requestCount=calls;await assert.rejects(()=>adapter.createClaimedCheckout(claim),e=>e.checkoutNotAttempted===true);assert.equal(calls,requestCount+1);catalogStatus=200;
 for(const bad of ['https://test.checkout.dodopayments.com/LOCAL','https://checkout.dodopayments.com.evil.invalid/','https://user:pass@checkout.dodopayments.com/','http://checkout.dodopayments.com/']){checkoutURL=bad;await assert.rejects(()=>adapter.createClaimedCheckout(claim),e=>e.providerWriteMayHaveOccurred===true);}
 checkoutURL='https://checkout.dodopayments.com/LOCAL';postFails=true;await assert.rejects(()=>adapter.createClaimedCheckout(claim),e=>e.providerWriteMayHaveOccurred===true);postFails=false;
 const inspected=await adapter.inspectPayment('pay_LOCAL',order);assert.equal(inspected.status,'succeeded');assert(!JSON.stringify(inspected).includes('SYNTHETIC_PRIVATE_CUSTOMER'));
 const receipt=await reconcile(adapter,'success-1');assert.equal(receipt.record.status,'paid');assert.equal(receipt.record.paidAt,start);savedStart=start;
 const duplicate=await reconcile(adapter,'success-2','payment.succeeded',{timestamp:new Date(now).toISOString()});assert.equal(duplicate.record.paidAt,start);assert.equal(evaluateAccess([receipt.record,duplicate.record],order.owner,Date.parse(start)+ACCESS_DURATION_MS).active,false);
 for(const [changes,type,status] of [[{status:'failed'},'payment.failed',null],[{refunds:[{status:'pending'}]},'payment.succeeded','refund_pending'],[{refund_status:'partial'},'refund.succeeded','refunded'],[{disputes:[{dispute_status:'dispute_opened'}]},'dispute.opened','access_revoked']]){payment={...structuredClone(original),...changes};const result=await reconcile(adapter,'case-'+type.replaceAll('.','-'),type);assert.equal(result.record?.status??null,status);}
 payment={...structuredClone(original),refund_status:'full'};const refunded=await reconcile(adapter,'refund-1','refund.succeeded');const late=await reconcile(adapter,'late-success');assert.equal(late.record.status,'refunded');assert.equal(evaluateAccess([receipt.record,refunded.record,late.record],order.owner,now).active,false);
 savedStart=null;assert.equal((await reconcile(adapter,'no-start','refund.succeeded')).reviewRequired,true);savedStart=start;
 payment={...structuredClone(original),total_amount:600};await assert.rejects(()=>reconcile(adapter,'wrong-amount'));payment={...structuredClone(original),brand_id:'brand_OTHER'};await assert.rejects(()=>reconcile(adapter,'wrong-brand'));
 payment=structuredClone(original);const forged=await signed('invalid-signature');const before=calls;await assert.rejects(()=>adapter.reconcileWebhook({...forged,raw:forged.raw+' ',loadOrder:async()=>order,findPaidAt:async()=>start,now}),/signature/);assert.equal(calls,before);
 // Joined protocol/storage/delivery path: all provider requests still loopback.
 const db=new DatabaseSync(':memory:');
 try {
  // Exact proposed generated migration in disposable SQLite, never hosted.
  db.exec(fs.readFileSync('drizzle/0006_eager_mimic.sql','utf8'));
  let failEventWrite=false;
  const DB={prepare(sql){return {bind(...args){return {async first(){return db.prepare(sql).get(...args)||null;},async all(){return {results:db.prepare(sql).all(...args)};},async run(){if(failEventWrite&&sql.startsWith('INSERT INTO information_access_events')){failEventWrite=false;throw Error('SYNTHETIC event storage interruption');}return {meta:{changes:db.prepare(sql).run(...args).changes}};}};}};}};
  let clock=now,reads=0;
  const delivery=()=>createPreparedLiveDelivery({DB,provider:adapter,now:()=>clock,readInformation:async()=>{reads++;return [{id:'SYNTHETIC-HOSPITAL'}];}});
  let service=delivery();
  assert.equal((await service.deliver('LOCAL-OWNER')).status,403);assert.equal(reads,0);
  const coordinator=createPreparedLiveCheckoutCoordinator({DB,provider:adapter,entitlementForOwner:owner=>service.status(owner)});
  const checkout=await coordinator.begin({owner:'LOCAL-OWNER',requestId:crypto.randomUUID()});
  payment={...structuredClone(original),metadata:{...original.metadata,order_id:checkout.order.orderId}};
  const success=await signed('delivery-paid');
  failEventWrite=true;await assert.rejects(()=>service.receive(success),/storage interruption/);
  assert.equal((await service.deliver('LOCAL-OWNER')).status,403);assert.equal(reads,0);
  assert.equal((await coordinator.store.forOwner(checkout.order.orderId,'LOCAL-OWNER')).paymentId,'pay_LOCAL');
  service=delivery();assert.equal((await service.receive(success)).status,'paid');
  const delivered=await service.deliver('LOCAL-OWNER');assert.equal(delivered.status,200);assert.equal(reads,1);
  const expiry=delivered.entitlement.expiresAt;
  clock=Date.parse(expiry);assert.equal((await service.deliver('LOCAL-OWNER')).status,403);assert.equal(reads,1);clock=now;
  await service.receive(success);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n,1);
  service=delivery();assert.equal((await service.status('LOCAL-OWNER')).expiresAt,expiry);
  assert.equal((await service.deliver('OTHER-OWNER')).status,403);assert.equal(reads,1);
  await assert.rejects(()=>coordinator.begin({owner:'LOCAL-OWNER',requestId:crypto.randomUUID()}),e=>e.code==='access_already_active');
  const originalEvents=()=>db.prepare('SELECT * FROM information_access_events ORDER BY event_id').all();
  payment={...payment,refunds:[{refund_id:'ref_LOCAL',status:'pending'}]};
  await service.receive(await signed('delivery-pending'));
  assert.equal((await service.deliver('LOCAL-OWNER')).status,403);assert.equal(reads,1);
  const oldEvents=JSON.stringify(originalEvents());
  assert.equal((await service.recoverRefund({owner:'LOCAL-OWNER',orderId:checkout.order.orderId})).outcome,'manual_review');
  payment={...payment,refunds:[{refund_id:'ref_LOCAL',status:'failed'}]};
  const restored=await service.recoverRefund({owner:'LOCAL-OWNER',orderId:checkout.order.orderId});
  assert.equal(restored.outcome,'remaining_access_restored');assert.equal(restored.entitlement.expiresAt,expiry);
  assert.equal(JSON.stringify(originalEvents()),oldEvents);
  assert.equal((await service.recoverRefund({owner:'LOCAL-OWNER',orderId:checkout.order.orderId})).writesPerformed,false);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_refund_recoveries').get().n,1);
  service=delivery();assert.equal((await service.status('LOCAL-OWNER')).expiresAt,expiry);
  assert.equal((await service.deliver('LOCAL-OWNER')).status,200);assert.equal(reads,2);
  await assert.rejects(()=>service.recoverRefund({owner:'OTHER-OWNER',orderId:checkout.order.orderId}),/owned/);
  clock=Date.parse(expiry);assert.equal((await service.deliver('LOCAL-OWNER')).status,403);clock=now;
  // A newly observed pending refund invalidates the prior recovery immediately.
  payment={...payment,refunds:[{refund_id:'ref_LOCAL',status:'failed'},{refund_id:'ref_NEW',status:'pending'}]};
  await service.receive(await signed('delivery-new-pending'));
  assert.equal((await service.deliver('LOCAL-OWNER')).status,403);assert.equal(reads,2);
  const refundStore=createInformationRefundStore(DB,{mode:'live'});
  const snapshot=await refundStore.forOwner('LOCAL-OWNER');
  assert.equal(snapshot.recoveries[0].mode,'LIVE_REFUND_RECOVERY_V1');
  assert.equal(evaluateInformationRecoveredAccess(snapshot.events,snapshot.recoveries,'LOCAL-OWNER',now).active,false);
  await assert.rejects(()=>refundStore.append({...snapshot.recoveries[0],mode:'TEST_REFUND_RECOVERY_V1'},snapshot.events),/scoped/);
  assert.throws(()=>createInformationRefundStore(DB,{mode:"live;DROP TABLE"}),/namespace/);
  payment={...payment,refunds:[{refund_id:'ref_LOCAL',status:'failed'},{refund_id:'ref_NEW',status:'failed'}]};
  const boundOrder=await coordinator.store.forOwner(checkout.order.orderId,'LOCAL-OWNER');
  const prepared=await prepareVerifiedInformationRefundRecovery({order:boundOrder,events:snapshot.events,paymentId:'pay_LOCAL',...await adapter.inspectRefundEvidence('pay_LOCAL',boundOrder),now,mode:'live'});
  assert.equal(prepared.outcome,'restore_remaining');
  payment={...payment,refunds:[...payment.refunds,{refund_id:'ref_THIRD',status:'pending'}]};
  await service.receive(await signed('delivery-third-pending'));
  assert.equal((await refundStore.append(prepared.recovery,snapshot.events)).inserted,false);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_refund_recoveries').get().n,1);
  assert.equal((await service.status('LOCAL-OWNER')).active,false);
  payment={...payment,refund_status:'full'};await service.receive(await signed('delivery-refund','refund.succeeded'));
  assert.equal((await service.deliver('LOCAL-OWNER')).status,403);assert.equal(reads,2);
  // Even if an old succeeded notification is delivered, stored refund wins.
  payment={...payment,refund_status:null};await service.receive(await signed('delivery-late-success'));
  assert.equal((await service.deliver('LOCAL-OWNER')).status,403);assert.equal(reads,2);
  assert.equal((await service.status('LOCAL-OWNER')).active,false);
  clock=Date.parse(expiry);assert.equal((await service.deliver('LOCAL-OWNER')).status,403);clock=now;
  const count=db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n;
  await assert.rejects(()=>service.receive({...success,raw:success.raw+' '}),/signature/);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n,count);
  // Real loopback HTTP exercises the proposed boundary; cookie sessions are
  // synthetic fixtures, NOT proof of the hosted OpenAI authentication gateway.
  const appOrigin='https://careatlas-china-liyue.exquisitegem1.chatgpt.site';
  const sessions=new Map([['owner-session','LOCAL-OWNER'],['other-session','OTHER-OWNER'],['http-session','HTTP-OWNER'],['expired-session','EXPIRED-OWNER']]);
  const routes=createPreparedLiveHTTP({DB,provider:adapter,origin:appOrigin,now:()=>clock,resolveOwner:async req=>sessions.get(req.headers.get('cookie')?.replace('fixture_session=','')),readInformation:async()=>{reads++;return [{id:'SYNTHETIC-HOSPITAL'}];}});
  const app=http.createServer(async(req,res)=>{
   try {const parts=[];for await(const p of req)parts.push(p);const bytes=Buffer.concat(parts);
    const request=new Request(appOrigin+req.url,{method:req.method,headers:req.headers,...(bytes.length?{body:bytes}: {})});
    const response=await routes.fetch(request);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());
   }catch{res.writeHead(500);res.end();}
  });
  await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
  try {
   const call=(path,options={})=>fetch('http://127.0.0.1:'+app.address().port+'/api/information/'+path,options);
   const ownerHeaders={cookie:'fixture_session=owner-session',origin:appOrigin,'content-type':'application/json'};
   const orderCount=db.prepare('SELECT COUNT(*) AS n FROM information_checkout_orders').get().n;
   assert.equal((await call('orders')).status,401);
   assert.equal((await call('orders',{headers:{'oai-authenticated-user-id':'LOCAL-OWNER'}})).status,401);
   assert.equal((await call('checkouts',{method:'GET',headers:ownerHeaders})).status,405);
   assert.equal((await call('checkouts',{method:'POST',headers:{...ownerHeaders,origin:'https://untrusted.invalid'},body:JSON.stringify({requestId:crypto.randomUUID()})})).status,403);
   assert.equal((await call('checkouts',{method:'POST',headers:ownerHeaders,body:JSON.stringify({requestId:crypto.randomUUID(),owner:'OTHER-OWNER'})})).status,400);
   assert.equal((await call('checkouts',{method:'POST',headers:ownerHeaders,body:'x'.repeat(1001)})).status,413);
   assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_checkout_orders').get().n,orderCount);
   const own=await call('orders',{headers:ownerHeaders});assert.equal(own.status,200);assert.equal(own.headers.get('cache-control'),'no-store');assert.equal(own.headers.get('access-control-allow-origin'),null);
   const ownBody=await own.json();assert.equal(ownBody.orders.length,1);assert.equal(ownBody.orders[0].checkoutURL,null);assert(!JSON.stringify(ownBody).includes('LOCAL-OWNER'));
   assert.deepEqual((await (await call('orders',{headers:{cookie:'fixture_session=other-session'}})).json()).orders,[]);
   assert.equal((await call('recover-refund',{method:'POST',headers:{...ownerHeaders,cookie:'fixture_session=other-session'},body:JSON.stringify({orderId:checkout.order.orderId})})).status,404);
   assert.equal((await call('access',{headers:ownerHeaders})).status,403);
   assert.equal((await call('access',{headers:{cookie:'fixture_session=other-session'}})).status,403);
   const rowsBefore=db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n;
   assert.equal((await call('webhook',{method:'POST',headers:success.headers,body:success.raw+' '})).status,503);
   assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n,rowsBefore);
   assert.equal((await call('webhook',{method:'POST',headers:(await signed('http-late-success')).headers,body:(await signed('http-late-success')).raw})).status,200);
   assert.equal((await call('access',{headers:ownerHeaders})).status,403);
   assert.equal((await routes.fetch(new Request('https://untrusted.invalid/api/information/orders',{headers:ownerHeaders}))).status,400);
   checkoutSession='cks_HTTP';checkoutURL='https://checkout.dodopayments.com/HTTP';
   const httpHeaders={...ownerHeaders,cookie:'fixture_session=http-session'},requestId=crypto.randomUUID();
   assert.equal((await (await call('status',{headers:httpHeaders})).json()).canCreateCheckout,true);
   const created=await call('checkouts',{method:'POST',headers:httpHeaders,body:JSON.stringify({requestId})});assert.equal(created.status,200);
   const createdOrder=(await created.json()).order;
   const checkoutRows=()=>db.prepare('SELECT * FROM information_checkout_orders ORDER BY id').all();
   const originalCheckoutRows=checkoutRows(),originalCheckoutPosts=posts;
   const pendingSession={id:'cks_HTTP',created_at:new Date(now-4000).toISOString(),payment_id:null,payment_status:null};
   for(const [fixture,reason] of [
    [pendingSession,'saved_checkout_provider_payment_unreported'],
    [{...pendingSession,payment_id:'pay_HTTP',payment_status:'succeeded'},'saved_checkout_provider_payment_found'],
    [{...pendingSession,payment_status:'succeeded'},'saved_checkout_requires_review_or_resume'],
    [{...pendingSession,id:'cks_OTHER'},'saved_checkout_requires_review_or_resume'],
    [{id:'cks_HTTP',created_at:pendingSession.created_at},'saved_checkout_requires_review_or_resume'],
    [null,'saved_checkout_requires_review_or_resume'],
   ]){
    sessionSnapshot=fixture;
    const read=await call('status',{headers:httpHeaders});
    assert.equal(read.status,200);
    const summary=await read.json();
    assert.equal(summary.reason,reason);
    assert.equal(summary.canCreateCheckout,false);
    assert.equal(summary.entitlement.active,false);
    assert(!JSON.stringify(summary).includes('pay_HTTP'));
   }
   assert.deepEqual(checkoutRows(),originalCheckoutRows);
   assert.equal(posts,originalCheckoutPosts);
   const resumedHTTP=await call('checkouts',{method:'POST',headers:httpHeaders,body:JSON.stringify({requestId})});assert.equal(resumedHTTP.status,200);assert.equal((await resumedHTTP.json()).reused,true);
   payment={...structuredClone(original),payment_id:'pay_HTTP',checkout_session_id:'cks_HTTP',metadata:{...original.metadata,owner:'HTTP-OWNER',order_id:createdOrder.orderId}};
   const notify=async(id,type='payment.succeeded')=>{const event=await signed(id,type,{data:{payment_id:'pay_HTTP'}});return call('webhook',{method:'POST',headers:event.headers,body:event.raw});};
   assert.equal((await notify('http-paid')).status,200);
   assert.equal((await (await call('status',{headers:httpHeaders})).json()).canCreateCheckout,false);
   const access=await call('access',{headers:httpHeaders});assert.equal(access.status,200);assert.deepEqual((await access.json()).information,[{id:'SYNTHETIC-HOSPITAL'}]);
   assert.equal((await call('checkouts',{method:'POST',headers:httpHeaders,body:JSON.stringify({requestId:crypto.randomUUID()})})).status,409);
   payment={...payment,refunds:[{refund_id:'ref_HTTP',status:'pending'}]};assert.equal((await notify('http-refund-pending')).status,200);assert.equal((await call('access',{headers:httpHeaders})).status,403);
   payment={...payment,refunds:[{refund_id:'ref_HTTP',status:'failed'}]};
   const recoveredHTTP=await call('recover-refund',{method:'POST',headers:httpHeaders,body:JSON.stringify({orderId:createdOrder.orderId})});assert.equal(recoveredHTTP.status,200);assert.equal((await recoveredHTTP.json()).entitlement.expiresAt,expiry);
   assert.equal((await call('access',{headers:httpHeaders})).status,200);
   clock=Date.parse(expiry);
   sessionSnapshot={id:'cks_HTTP',created_at:new Date(now-4000).toISOString(),payment_id:'pay_HTTP',payment_status:'succeeded',customer_email:'SYNTHETIC_PRIVATE_EMAIL@example.com'};
   assert.equal((await (await call('status',{headers:httpHeaders})).json()).canCreateCheckout,true);
   checkoutSession='cks_REPURCHASE';checkoutURL='https://checkout.dodopayments.com/REPURCHASE';
   const nextKey=crypto.randomUUID();
   const repurchase=await call('checkouts',{method:'POST',headers:httpHeaders,body:JSON.stringify({requestId:nextKey})});
   assert.equal(repurchase.status,200);assert.notEqual((await repurchase.json()).order.orderId,createdOrder.orderId);
   assert.equal((await call('access',{headers:httpHeaders})).status,403); // Checkout alone grants nothing.
   assert.equal((await call('checkouts',{method:'POST',headers:httpHeaders,body:JSON.stringify({requestId:crypto.randomUUID()})})).status,409);
   clock=now;
   payment={...payment,refund_status:'full'};assert.equal((await notify('http-refunded','refund.succeeded')).status,200);assert.equal((await call('access',{headers:httpHeaders})).status,403);

   const expiredHeaders={...ownerHeaders,cookie:'fixture_session=expired-session'};
   const prepare=requestId=>call('checkouts',{method:'POST',headers:expiredHeaders,body:JSON.stringify({requestId})});
   const retiredRequestId=crypto.randomUUID();
   checkoutSession='cks_EXPIRED';
   checkoutURL='https://checkout.dodopayments.com/EXPIRED';
   const oldResponse=await prepare(retiredRequestId);
   assert.equal(oldResponse.status,200);
   const oldOrder=(await oldResponse.json()).order;
   const expiredSession={id:'cks_EXPIRED',created_at:new Date(now-244*3600e3).toISOString(),payment_id:null,payment_status:null};
   sessionSnapshot={...expiredSession,created_at:new Date(now-(24*60+4)*60e3).toISOString()};
   let summary=await (await call('status',{headers:expiredHeaders})).json();
   assert.equal(summary.canCreateCheckout,false);
   assert.deepEqual(summary.expiredCheckoutOrderIds,[]);
   sessionSnapshot={...expiredSession,payment_id:'pay_HTTP',payment_status:'processing'};
   assert.equal((await prepare(crypto.randomUUID())).status,409);
   sessionSnapshot=expiredSession;
   const savedBefore=checkoutRows().find(row=>row.id===oldOrder.orderId);
   const beforeReplacement=posts;
   summary=await (await call('status',{headers:expiredHeaders})).json();
   assert.equal(summary.canCreateCheckout,true);
   assert.deepEqual(summary.expiredCheckoutOrderIds,[oldOrder.orderId]);
   assert.equal(posts,beforeReplacement);
   const oldRetry=await prepare(retiredRequestId);
   assert.equal(oldRetry.status,409);
   assert.equal((await oldRetry.json()).code,'checkout_expired_new_request_required');
   checkoutSession='cks_REPLACEMENT';
   checkoutURL='https://checkout.dodopayments.com/REPLACEMENT';
   const replacements=await Promise.all([prepare(crypto.randomUUID()),prepare(crypto.randomUUID())]);
   assert.deepEqual(replacements.map(r=>r.status).sort(),[200,409]);
   assert.equal(posts,beforeReplacement+1);
   assert.deepEqual(checkoutRows().find(row=>row.id===oldOrder.orderId),savedBefore);
   assert.equal((await call('access',{headers:expiredHeaders})).status,403);
   summary=await (await call('status',{headers:expiredHeaders})).json();
   assert.equal(summary.canCreateCheckout,false);
   assert.deepEqual(summary.expiredCheckoutOrderIds,[oldOrder.orderId]);
   payment={...structuredClone(original),payment_id:'pay_EXPIRED_LATE',checkout_session_id:'cks_EXPIRED',metadata:{...original.metadata,owner:'EXPIRED-OWNER',order_id:oldOrder.orderId}};
   const oldCallback=await signed('http-expired-late-paid','payment.succeeded',{data:{payment_id:payment.payment_id}});
   assert.equal((await call('webhook',{method:'POST',headers:oldCallback.headers,body:oldCallback.raw})).status,200);
   assert.equal(checkoutRows().find(row=>row.id===oldOrder.orderId).payment_id,payment.payment_id);
   assert.equal((await call('access',{headers:expiredHeaders})).status,200);
   assert.equal((await prepare(crypto.randomUUID())).status,409);
   assert.equal(posts,beforeReplacement+1);
   console.log('PASS: loopback HTTP + SQLite. Confirmed expiry allows one new checkout across two requests, preserves the original, grants nothing before payment, and accepts a verified delayed callback on the old order.');
   console.log(JSON.stringify({result:'PASS',scope:'LOCAL actual HTTP + synthetic cookie sessions + SQLite',verified:['anonymous/spoofed identity header denied','method/origin/body limits','cross-owner order/recovery/access denied','safe order projection/no cache','webhook signature required without user session','late event does not unlock refunded content','HTTP create/resume checkout -> callback -> information -> pending refund -> failed recovery -> successful refund','expired paid access permits one fresh verified checkout without granting access'],notProven:['hosted authentication gateway','production routes','real payment/customer']}));
  } finally {await new Promise(resolve=>app.close(resolve));}
  console.log(JSON.stringify({result:'PASS',scope:'LOCAL loopback provider + SQLite + delivery reader',verified:['saved checkout -> signed success -> owner-bound persisted access -> information delivery','interrupted event write denies access and retry completes original order','duplicate event idempotency','reconstruction preserves expiry','cross-owner and unpaid do not read information','active access blocks repurchase','failed refund restores only remaining period with immutable source events','duplicate recovery/reconstruction preserve expiry','new pending refund invalidates recovery','atomic stale recovery insert denied','TEST recovery mode rejected in LIVE namespace','refund denies delivery','late success cannot override stored refund','invalid signature writes nothing'],notProven:['hosted routes/authentication/schema','actual live payment/refund/customer delivery','actual provider refund-failure recovery']}));
 } finally {db.close();}
 console.log(JSON.stringify({result:'PASS',scope:'OFFLINE LIVE-shape adapter + loopback HTTP only',providerReadsAndPosts:calls,syntheticCheckoutPosts:posts,verified:['launch/config gates before network','TEST/live key and product isolation','approved USD5 catalog before POST','strict live checkout host','no patient/customer details returned','signature and authoritative payment checks','original success time preserved','failure/refund/dispute/late-event exclusion'],notProven:['merchant approval','live keys/product','production storage/idempotent coordinator/routes','real checkout/payment/refund/delivery']}));
}finally{await new Promise(resolve=>server.close(resolve));}
