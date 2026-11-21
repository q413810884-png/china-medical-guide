// Actual loopback HTTP and in-memory SQLite. No Dodo account or hosted DB.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {prepareLocalRefundRecovery,evaluateLocalRecoveredAccess,recoverySnapshot} from '../scripts/lib/refund-recovery-local.mjs';
import {evaluateAccess,ACCESS_DURATION_MS} from '../worker/access.mjs';
const start=Date.parse('2026-11-20T10:00:00Z'),now=start+86400000;
const env={DODO_INFORMATION_TEST_ENABLED:'true',DODO_INFORMATION_MODE:'test',DODO_INFORMATION_API_KEY:'dodo_test_SYNTHETIC_LOCAL_RECOVERY_ONLY',DODO_INFORMATION_PRODUCT_ID:'pdt_LOCAL',DODO_INFORMATION_BUSINESS_ID:'bus_LOCAL',DODO_INFORMATION_BRAND_ID:'brand_LOCAL',DODO_INFORMATION_WEBHOOK_SECRET:'whsec_'+btoa('SYNTHETIC-LOCAL-KEY-ONLY')};
const order={orderId:'local-order',owner:'local-owner',product:'all-information-seven-days',providerProductId:'pdt_LOCAL',providerBrandId:'brand_LOCAL',paymentId:'pay_LOCAL',checkoutId:'cks_LOCAL',mode:'test',amountMinor:500,currency:'USD'};
const paid={eventId:'event-paid',paymentId:order.paymentId,owner:order.owner,product:order.product,status:'paid',paidAt:new Date(start).toISOString()};
const pending={...paid,eventId:'event-pending',status:'refund_pending',refundId:'ref_LOCAL'};
const original={payment_id:order.paymentId,business_id:'bus_LOCAL',brand_id:'brand_LOCAL',metadata:{information_product:order.product,order_id:order.orderId,owner:order.owner},product_cart:[{product_id:'pdt_LOCAL',quantity:1}],checkout_session_id:'cks_LOCAL',total_amount:550,tax:50,currency:'USD',subscription_id:null,subscription_ids:[],status:'succeeded',created_at:new Date(start-1000).toISOString(),refund_status:null,refunds:[{refund_id:'ref_LOCAL',status:'failed'}],disputes:[]};
let current=structuredClone(original),reads=0;
const server=http.createServer((req,res)=>{assert.equal(req.method,'GET');assert.equal(req.url,'/payments/pay_LOCAL');reads++;res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(current));});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const fetcher=(url,options)=>{assert.equal(url,'https://test.dodopayments.com/payments/pay_LOCAL');assert.equal(options.method,'GET');return fetch('http://127.0.0.1:'+server.address().port+'/payments/pay_LOCAL',options);};
const db=new DatabaseSync(':memory:');
db.exec(fs.readFileSync(new URL('../db/information-test-access.sql',import.meta.url),'utf8'));
const insertOld=db.prepare('INSERT INTO information_test_access_events VALUES (?,?,?,?,?,?)');
for(const [id,status] of [['legacy-paid','paid'],['legacy-pending','refund_pending'],['legacy-revoked','access_revoked']])insertOld.run(id,'pay_LEGACY','legacy-owner',order.product,status,paid.paidAt);
const legacyColumns='event_id,payment_id,owner,product,status,paid_at';
const legacyBefore=JSON.stringify(db.prepare('SELECT '+legacyColumns+' FROM information_test_access_events ORDER BY event_id').all());
db.exec(fs.readFileSync(new URL('../drizzle/0005_useful_groot.sql',import.meta.url),'utf8'));
assert.equal(JSON.stringify(db.prepare('SELECT '+legacyColumns+' FROM information_test_access_events ORDER BY event_id').all()),legacyBefore);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_access_events WHERE refund_id IS NULL').get().n,3);
for(const body of ['{}','not-json',JSON.stringify({mode:'TEST_REFUND_RECOVERY_V1',id:'different-id',owner:'x',paymentId:'pay_X'})])assert.throws(()=>db.prepare('INSERT INTO information_test_refund_recoveries VALUES (?,?,?,?)').run('test-invalid','x','pay_X',body));
const loadEvents=()=>db.prepare('SELECT event_id AS eventId,payment_id AS paymentId,owner,product,status,paid_at AS paidAt,refund_id AS refundId FROM information_test_access_events ORDER BY event_id').all();
const loadRecoveries=()=>db.prepare('SELECT record_json FROM information_test_refund_recoveries ORDER BY recovery_id').all().map(r=>JSON.parse(r.record_json));
const add=e=>db.prepare('INSERT INTO information_test_access_events VALUES (?,?,?,?,?,?,?)').run(e.eventId,e.paymentId,e.owner,e.product,e.status,e.paidAt,e.refundId||null);
function appendCAS(recovery){
 db.exec('BEGIN');try{
  if(recoverySnapshot(loadEvents(),recovery.owner,recovery.paymentId)!==recovery.snapshot)throw Error('Local evidence changed; recheck provider');
  db.prepare('INSERT INTO information_test_refund_recoveries VALUES (?,?,?,?) ON CONFLICT(recovery_id) DO NOTHING').run(recovery.id,recovery.owner,recovery.paymentId,JSON.stringify(recovery));
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
}
const prepare=(events=[paid,pending],overrides={})=>prepareLocalRefundRecovery({order,events,paymentId:'pay_LOCAL',env,fetcher,now,...overrides});
try{
 add(paid);add(pending);
 assert.equal(evaluateAccess(loadEvents(),order.owner,now).active,false);
 const before=JSON.stringify(loadEvents()),first=await prepare(loadEvents());
 assert.equal(first.outcome,'restore_remaining');assert.equal(first.writesPerformed,false);
 assert.equal(loadRecoveries().length,0); // Preparing a decision is not a grant.
 appendCAS(first.recovery);
 const expected={active:true,expiresAt:new Date(start+ACCESS_DURATION_MS).toISOString()};
 assert.deepEqual(evaluateLocalRecoveredAccess(loadEvents(),loadRecoveries(),order.owner,now),expected);
 assert.equal(JSON.stringify(loadEvents()),before); // Old evidence is immutable.
 const retry=await prepare(loadEvents(),{now:now+3600000});appendCAS(retry.recovery);
 assert.equal(loadRecoveries().length,1);assert.equal(retry.recovery.id,first.recovery.id);
 assert.deepEqual(evaluateLocalRecoveredAccess(loadEvents(),loadRecoveries(),order.owner,now+3600000),expected);
 assert.equal(evaluateLocalRecoveredAccess(loadEvents(),loadRecoveries(),'other-owner',now).active,false);
 for(const changes of [{expiresAt:new Date(now+ACCESS_DURATION_MS).toISOString()},{verifiedAt:new Date(now+1).toISOString()},{paymentId:'pay_OTHER'}])assert.equal(evaluateLocalRecoveredAccess(loadEvents(),[{...first.recovery,...changes}],order.owner,now).active,false);
 assert.equal(evaluateLocalRecoveredAccess(loadEvents(),loadRecoveries(),order.owner,start+ACCESS_DURATION_MS).active,false);
 assert.equal((await prepare(loadEvents(),{now:start+ACCESS_DURATION_MS})).outcome,'manual_review');
 for(const changes of [
  {status:'failed'}, {refund_status:'full'}, {refund_status:'partial'},
  {refunds:[{refund_id:'ref_LOCAL',status:'succeeded'}]},
  {refunds:[{refund_id:'ref_LOCAL',status:'pending'}]},
  {refunds:[{refund_id:'ref_LOCAL',status:'review'}]},
  {refunds:[{refund_id:'ref_OTHER',status:'failed'}]},
  {refunds:[{status:'failed'}]},
  {refunds:[{refund_id:'ref_LOCAL',status:'failed'},{refund_id:'ref_LOCAL',status:'failed'}]},
  {disputes:[{dispute_status:'dispute_won'}]},
  {disputes:[{dispute_status:'dispute_opened'}]}, {created_at:'invalid'}
 ]){current={...structuredClone(original),...changes};assert.equal((await prepare()).outcome,'manual_review',JSON.stringify(changes));}
 current=structuredClone(original);
 current.refunds=[{refund_id:'ref_LOCAL',status:'unexpected'}];await assert.rejects(()=>prepare(),/Unknown refund/);
 current=structuredClone(original);
 for(const events of [
  [paid,{...pending,refundId:undefined}], // Legacy revocations cannot be guessed.
  [paid,{...pending,eventId:undefined}],
  [paid,pending,{...pending,eventId:'event-permanent',status:'access_revoked'}],
  [paid,pending,{...pending,eventId:'event-refunded',status:'refunded'}],
  [paid,pending,{...pending,eventId:'event-second',refundId:'ref_OTHER'}],
  [paid,pending,{...pending,eventId:'event-unknown',status:'unexpected'}],
  [{...paid,paidAt:'invalid'},pending], [pending]
 ])assert.equal((await prepare(events)).outcome,'manual_review');
 for(const changes of [{brand_id:'brand_DUO'},{metadata:{...original.metadata,owner:'other-owner'}},{total_amount:600}]){
  current={...structuredClone(original),...changes};await assert.rejects(()=>prepare());
 }
 current=structuredClone(original);
 await assert.rejects(()=>prepare(undefined,{env:{...env,DODO_INFORMATION_MODE:'live'}}));
 await assert.rejects(()=>prepare(undefined,{fetcher:async()=>{throw Error('Network down');}}));
 const stale=await prepare(loadEvents());
 add({...pending,eventId:'event-new-refund',refundId:'ref_NEW'});
 assert.throws(()=>appendCAS(stale.recovery),/evidence changed/);
 assert.equal(evaluateLocalRecoveredAccess(loadEvents(),loadRecoveries(),order.owner,now).active,false);
 assert.equal(loadRecoveries().length,1); // No stale write after a new refund.
 add({...pending,eventId:'event-successful-refund',status:'refunded'});
 assert.equal(evaluateLocalRecoveredAccess(loadEvents(),loadRecoveries(),order.owner,now).active,false);
 assert.equal(JSON.stringify(db.prepare('SELECT '+legacyColumns+' FROM information_test_access_events WHERE owner = ? ORDER BY event_id').all('legacy-owner')),legacyBefore);
 assert.equal(evaluateLocalRecoveredAccess(loadEvents(),loadRecoveries(),'legacy-owner',now).active,false);
 console.log(JSON.stringify({result:'PASS',evidence:'LOCAL HTTP + in-memory SQLite only',providerReads:reads,immutableOriginalEvents:true,idempotentRecoveryRows:loadRecoveries().length,originalExpiry:expected.expiresAt,covered:['verified failure restores remaining time','no timer reset','duplicate','expiry','owner/brand/amount mismatch','success/partial/pending/unknown refund','any dispute','legacy unidentified evidence','concurrent new refund invalidates recovery'],notProven:['real Dodo refund failure','hosted persistence','production access','customer delivery']}));
}finally{db.close();await new Promise(resolve=>server.close(resolve));}
