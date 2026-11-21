// Full request handling with real temporary SQLite and synthetic HTTP responses.
// No Dodo network request, hosted migration, actual account or money movement.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createInformationTestRoutes} from '../worker/information-test-routes.mjs';
import {createAccessStore,saveVerifiedAccessEvent} from '../worker/access-store.mjs';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'careatlas-test-http-')),file=path.join(dir,'test.sqlite');
let db=new DatabaseSync(file),clock=Date.now()+5000;
const DB={prepare(sql){return {bind(...args){return {
  async first(){return db.prepare(sql).get(...args)||null;},
  async all(){return {results:db.prepare(sql).all(...args)};},
  async run(){return {meta:{changes:db.prepare(sql).run(...args).changes}};}
};}};}};
const owner='SYNTHETIC-OWNER',email='synthetic-operator@example.com';
const signingKey='SYNTHETIC-KEY-NOT-A-REAL-SECRET';
const env={DB,DODO_INFORMATION_TEST_ENABLED:'true',DODO_INFORMATION_MODE:'test',DODO_INFORMATION_API_KEY:'dodo_test_SYNTHETIC_NOT_A_REAL_API_KEY',DODO_INFORMATION_PRODUCT_ID:'pdt_SYNTHETIC_INFORMATION',DODO_INFORMATION_BUSINESS_ID:'bus_SYNTHETIC',DODO_INFORMATION_BRAND_ID:'brand_SYNTHETIC',DODO_INFORMATION_WEBHOOK_SECRET:'whsec_'+btoa(signingKey),DODO_INFORMATION_TEST_USER_EMAIL:email};
const product={product_id:env.DODO_INFORMATION_PRODUCT_ID,business_id:env.DODO_INFORMATION_BUSINESS_ID,brand_id:env.DODO_INFORMATION_BRAND_ID,is_recurring:false,price:{type:'one_time_price',price:500,currency:'USD',tax_inclusive:false,pay_what_you_want:false,purchasing_power_parity:false,discount:0,discount_bps:0}};
let checkoutReference='pay_SYNTHETIC',checkoutStatus=200,checkoutResponseId='cks_SYNTHETIC';
let metadata,apiCalls=0,paymentStatus='succeeded',refunds=[],sessionId='cks_SYNTHETIC';
const fetcher=async(url,options)=>{
  apiCalls++;assert.ok(url.startsWith('https://test.dodopayments.com/'));
  if(url.includes('/products/'))return Response.json(product);
  if(url.includes('/checkouts/'))return Response.json({id:checkoutResponseId,payment_id:checkoutReference,customer_email:'DO-NOT-EXPOSE@example.com',customer_name:'DO-NOT-EXPOSE'}, {status:checkoutStatus});
  if(url.endsWith('/checkouts')){metadata=JSON.parse(options.body).metadata;return Response.json({session_id:sessionId,checkout_url:'https://test.checkout.dodopayments.com/SYNTHETIC'});}
  assert.equal(url,'https://test.dodopayments.com/payments/pay_SYNTHETIC');
  return Response.json({payment_id:'pay_SYNTHETIC',business_id:env.DODO_INFORMATION_BUSINESS_ID,brand_id:env.DODO_INFORMATION_BRAND_ID,metadata,product_cart:[{product_id:product.product_id,quantity:1}],checkout_session_id:sessionId,total_amount:550,tax:50,currency:'USD',subscription_id:null,subscription_ids:[],status:paymentStatus,created_at:new Date(clock-3000).toISOString(),refund_status:null,refunds,disputes:[]});
};
const routes=createInformationTestRoutes([{id:'SYNTHETIC-HOSPITAL',name:'Synthetic public information'}],{fetcher,now:()=>clock});
async function call(path,body,{user=owner,userEmail=email,origin='https://local.invalid',environment=env,method=body?'POST':'GET'}={}) {
  const headers={'Content-Type':'application/json','Origin':origin};
  if(user)headers['oai-authenticated-user-id']=user;if(userEmail)headers['oai-authenticated-user-email']=userEmail;
  return routes.fetch(new Request('https://local.invalid/api/information-test/'+path,{method,headers,...(method==='GET'?{}:{body:JSON.stringify(body)})}),environment);
}
async function webhook(id,type='payment.succeeded',{tamper=false}={}) {
  const raw=JSON.stringify({type,business_id:env.DODO_INFORMATION_BUSINESS_ID,timestamp:new Date(clock-1000).toISOString(),data:{payment_id:'pay_SYNTHETIC'}});
  const stamp=String(Math.floor(clock/1000)),key=await crypto.subtle.importKey('raw',new TextEncoder().encode(signingKey),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(id+'.'+stamp+'.'+raw)));
  const signature=btoa(String.fromCharCode(...bytes));
  return routes.fetch(new Request('https://local.invalid/api/information-test/dodo-webhook',{method:'POST',headers:{'Content-Type':'application/json','webhook-id':id,'webhook-timestamp':stamp,'webhook-signature':'v1,'+signature},body:raw+(tamper?' ':'')}),env);
}
try {
  for(const name of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+name,'utf8'));
  db.exec(fs.readFileSync('db/information-access.sql','utf8'));
  const production={paymentId:'SYNTHETIC-PRODUCTION-BASELINE',owner,product:'all-information-seven-days',status:'paid',paidAt:new Date(clock-2000).toISOString()};
  await saveVerifiedAccessEvent(DB,'production-baseline',production);
  assert.throws(()=>createAccessStore(DB,'demo_orders; DROP TABLE demo_orders'),/namespace/);
  assert.equal((await call('orders',null,{user:null})).status,401);
  assert.equal((await call('orders',null,{userEmail:'other@example.com'})).status,403);
  assert.equal((await call('orders',null,{environment:{...env,DODO_INFORMATION_TEST_ENABLED:'false'}})).status,503);
  assert.equal((await call('access')).status,403); // A production baseline cannot grant test access.
  const requestId=crypto.randomUUID();
  assert.equal((await call('checkouts',{requestId,amountMinor:1})).status,400);
  assert.equal((await call('checkouts',{requestId},{origin:'https://other.invalid'})).status,403);
  assert.equal((await call('checkouts',{requestId,notes:'x'.repeat(1100)})).status,413);
  let response=await call('checkouts',{requestId});assert.equal(response.status,200);
  const checkout=await response.json();assert.equal(checkout.order.state,'checkout_ready');assert.equal(checkout.order.requestId,requestId);
  const beforeUnresolvedCalls=apiCalls;
  let blocked=await call('checkouts',{requestId:crypto.randomUUID()});assert.equal(blocked.status,409);assert.equal((await blocked.json()).code,'checkout_requires_review');assert.equal(apiCalls,beforeUnresolvedCalls);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_checkout_orders').get().n,1);
  const reviewBody={orderId:checkout.order.id,paymentId:'pay_SYNTHETIC'};
  assert.equal((await call('review',reviewBody,{user:null})).status,401);
  assert.equal((await call('review',reviewBody,{user:'OTHER-OWNER'})).status,404);
  assert.equal((await call('review',reviewBody,{origin:'https://other.invalid'})).status,403);
  assert.equal((await call('review',{...reviewBody,amountMinor:1})).status,400);
  assert.equal((await call('review',{...reviewBody,paymentId:'not-a-payment'})).status,400);
  response=await call('review',reviewBody);assert.equal(response.status,200);
  assert.equal((await response.json()).outcome,'success_callback_missing');
  const savedBeforeDiscovery=JSON.stringify(db.prepare('SELECT * FROM information_test_checkout_orders').all());
  response=await call('review',{orderId:checkout.order.id});assert.equal(response.status,200);const discovered=await response.json();assert.equal(discovered.outcome,'success_callback_missing');assert.equal(discovered.writesPerformed,false);assert(!JSON.stringify(discovered).includes('DO-NOT-EXPOSE'));
  checkoutReference=null;response=await call('review',{orderId:checkout.order.id});assert.equal((await response.json()).outcome,'checkout_payment_unavailable');
  checkoutReference='pay_SYNTHETIC';checkoutResponseId='cks_OTHER';assert.equal((await call('review',{orderId:checkout.order.id})).status,409);checkoutResponseId='cks_SYNTHETIC';
  checkoutStatus=403;assert.equal((await call('review',{orderId:checkout.order.id})).status,503);checkoutStatus=200;
  assert.equal(JSON.stringify(db.prepare('SELECT * FROM information_test_checkout_orders').all()),savedBeforeDiscovery);

  assert.equal((await call('access')).status,403);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_access_events').get().n,0);
  const originalMetadata=metadata;metadata={...metadata,owner:'OTHER-OWNER'};
  assert.equal((await call('review',reviewBody)).status,409);metadata=originalMetadata;
  const count=apiCalls;response=await call('checkouts',{requestId});assert.equal((await response.json()).reused,true);assert.equal(apiCalls,count);
  assert.equal((await call('orders',null,{user:'OTHER-OWNER'})).status,200);
  assert.deepEqual((await (await call('orders',null,{user:'OTHER-OWNER'})).json()).orders,[]);
  assert.equal((await webhook('invalid','payment.succeeded',{tamper:true})).status,401);
  assert.equal(apiCalls,count);
  paymentStatus='failed';assert.equal((await webhook('failed','payment.failed')).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_access_events').get().n,0);
  paymentStatus='succeeded';response=await webhook('success');assert.equal(response.status,200);
  assert.equal((await response.json()).accessEventRecorded,true);
  response=await webhook('success');assert.equal(response.status,200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_access_events').get().n,1);
  response=await call('access');assert.equal(response.status,200);let access=await response.json();
  assert.equal(access.hospitals.length,1);assert.equal(Date.parse(access.entitlement.expiresAt)-(clock-1000),168*3600000);
  response=await call('review',{orderId:checkout.order.id});assert.equal((await response.json()).outcome,'payment_reconciled');
  const beforeActiveCalls=apiCalls;
  blocked=await call('checkouts',{requestId:crypto.randomUUID()});assert.equal(blocked.status,409);assert.equal((await blocked.json()).code,'access_already_active');assert.equal(apiCalls,beforeActiveCalls);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_checkout_orders').get().n,1);
  assert.equal((await (await call('checkouts',{requestId})).json()).reused,true);assert.equal(apiCalls,beforeActiveCalls);
  const currentClock=clock;clock=Date.parse(access.entitlement.expiresAt);
  assert.equal((await call('access')).status,403);clock=currentClock;
  assert.equal(db.prepare('SELECT payment_id FROM information_test_checkout_orders WHERE id=?').get(checkout.order.id).payment_id,'pay_SYNTHETIC');
  db.close();db=new DatabaseSync(file);assert.equal((await call('access')).status,200);
  // Keep the provider creation timestamp older than the frozen original success.
  refunds=[{status:'pending'}];assert.equal((await webhook('refund-pending','refund.pending')).status,200);assert.equal((await call('access')).status,403);
  refunds=[{status:'failed'}];response=await call('review',{orderId:checkout.order.id});
  const failedRefund=await response.json();assert.equal(failedRefund.outcome,'refund_failed_manual_resolution');assert.equal(failedRefund.writesPerformed,false);assert.equal((await call('access')).status,403);
  refunds=[{status:'succeeded'}];assert.equal((await webhook('refunded','refund.succeeded')).status,200);assert.equal((await call('access')).status,403);
  assert.equal((await (await call('review',{orderId:checkout.order.id})).json()).outcome,'refund_reconciled');
  // Replay the SAME original success notification after provider state changed.
  assert.equal((await webhook('success')).status,200);assert.equal((await call('access')).status,403);
  const observations=db.prepare('SELECT COUNT(*) AS n FROM information_test_access_events').get().n;
  assert.equal((await webhook('success')).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_access_events').get().n,observations);
  refunds=[];assert.equal((await webhook('late-success')).status,200);assert.equal((await call('access')).status,403);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n,1);
  assert.equal((await createAccessStore(DB).forOwner(owner))[0].paymentId,production.paymentId);
  // Distinct parallel request keys must not create two unresolved sessions.
  sessionId='cks_SYNTHETIC_RACE';
  const raceOwner='SYNTHETIC-RACE-OWNER',raceRequests=[crypto.randomUUID(),crypto.randomUUID()],beforeRaceCalls=apiCalls;
  const raced=await Promise.all(raceRequests.map(requestId=>call('checkouts',{requestId},{user:raceOwner})));
  assert.deepEqual(raced.map(r=>r.status).sort(),[200,409]);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_checkout_orders WHERE owner=?').get(raceOwner).n,1);
  assert.equal(apiCalls-beforeRaceCalls,2); // One catalog read, one POST.
  const winner=await raced.find(r=>r.status===200).json();
  const winningRequest=db.prepare('SELECT request_key FROM information_test_checkout_orders WHERE id=?').get(winner.order.id).request_key;
  const raceRetry=await call('checkouts',{requestId:winningRequest},{user:raceOwner});assert.equal(raceRetry.status,200);assert.equal((await raceRetry.json()).reused,true);assert.equal(apiCalls-beforeRaceCalls,2);
  const safeOwner='SYNTHETIC-PREFLIGHT-OWNER',safeRequest=crypto.randomUUID();
  product.price.price=590;const beforeCatalogFailure=apiCalls;
  response=await call('checkouts',{requestId:safeRequest},{user:safeOwner});assert.equal(response.status,503);assert.match((await response.json()).error,/before a checkout request was sent/);
  assert.equal(apiCalls-beforeCatalogFailure,1); // Only the catalog GET, no checkout POST.
  const safeSaved=db.prepare('SELECT * FROM information_test_checkout_orders WHERE owner=?').get(safeOwner);assert.equal(safeSaved.state,'created');assert.equal(safeSaved.checkout_id,null);
  assert.equal((await call('checkouts',{requestId:crypto.randomUUID()},{user:safeOwner})).status,409);assert.equal(apiCalls-beforeCatalogFailure,1);
  product.price.price=500;sessionId='cks_SYNTHETIC_PREFLIGHT';response=await call('checkouts',{requestId:safeRequest},{user:safeOwner});assert.equal(response.status,200);const safeRecovered=await response.json();assert.equal(safeRecovered.order.id,safeSaved.id);assert.equal(safeRecovered.order.state,'checkout_ready');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_checkout_orders WHERE owner=?').get(safeOwner).n,1);assert.equal(apiCalls-beforeCatalogFailure,3);
  console.log('PASS: LOCAL HTTP-to-SQLite sandbox: disabled/anonymous/account/origin/body guards; one checkout; verified notification + provider HTTP fixture → isolated 168-hour grant; duplicate/restart/refund/late-event handling; production namespace preserved. No hosted account, real Dodo payment or refund tested.');
} finally {db.close();fs.rmSync(dir,{recursive:true});}
