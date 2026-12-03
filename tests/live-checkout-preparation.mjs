// SQLite coordinator tests with an explicit provider stub, not real payments.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createPreparedLiveCheckoutCoordinator} from '../scripts/lib/live-checkout-preparation.mjs';
import {createInformationOrderStore} from '../worker/information-orders.mjs';
const db=new DatabaseSync(':memory:');
const testSchema=fs.readFileSync('db/information-checkouts.sql','utf8');db.exec(testSchema);
// Exact proposed migration, applied only to disposable local SQLite.
db.exec(fs.readFileSync('drizzle/0006_eager_mimic.sql','utf8'));
const DB={prepare(sql){return {bind(...args){return {async first(){return db.prepare(sql).get(...args)||null;},async all(){return {results:db.prepare(sql).all(...args)};},async run(){return {meta:{changes:db.prepare(sql).run(...args).changes}};}};}};}};
let calls=0,failure=null,active=false;
const provider={identity:{mode:'live',providerProductId:'pdt_SYNTHETIC_LIVE',providerBrandId:'brand_SYNTHETIC'},async createClaimedCheckout(order){calls++;assert.equal(order.mode,'live');if(failure)throw failure;return {checkoutId:'cks_'+order.orderId,checkoutURL:'https://checkout.dodopayments.com/'+order.orderId};}};
const create=()=>createPreparedLiveCheckoutCoordinator({DB,provider,entitlementForOwner:async()=>({active})});
try{
 const testStore=createInformationOrderStore(DB);const key=crypto.randomUUID();
 await testStore.create({owner:'same-owner',requestId:key,providerProductId:'pdt_SYNTHETIC_TEST',providerBrandId:'brand_SYNTHETIC'});
 const initialTEST=JSON.stringify(db.prepare('SELECT * FROM information_test_checkout_orders').all());
 let live=create();
 const [a,b]=await Promise.all([live.begin({owner:'same-owner',requestId:key}),live.begin({owner:'same-owner',requestId:key})]);
 assert.equal(calls,1);assert.equal(a.order.orderId,b.order.orderId);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_checkout_orders').get().n,1);
 assert.equal(JSON.stringify(db.prepare('SELECT * FROM information_test_checkout_orders').all()),initialTEST);
 live=create();const resumed=await live.begin({owner:'same-owner',requestId:key});assert.equal(resumed.reused,true);assert.equal(calls,1);
 await assert.rejects(()=>live.begin({owner:'same-owner',requestId:crypto.randomUUID()}),e=>e.code==='checkout_requires_review');
 assert.equal(await live.store.forOwner(resumed.order.orderId,'another-owner'),null);
 assert.throws(()=>createInformationOrderStore(DB,{mode:"live'; DROP TABLE demo_orders;"}),/namespace/);
 active=true;await assert.rejects(()=>live.begin({owner:'active-owner',requestId:crypto.randomUUID()}),e=>e.code==='access_already_active');await assert.rejects(()=>live.begin({owner:'same-owner',requestId:key}),e=>e.code==='access_already_active');active=false;assert.equal(calls,1);
 const preflightKey=crypto.randomUUID();failure=Object.assign(Error('Synthetic preflight'),{checkoutNotAttempted:true});
 await assert.rejects(()=>live.begin({owner:'preflight-owner',requestId:preflightKey}),e=>e.code==='checkout_not_attempted');
 const saved=(await live.store.listForOwner('preflight-owner'))[0];assert.equal(saved.state,'created');failure=null;
 const restored=await create().begin({owner:'preflight-owner',requestId:preflightKey});assert.equal(restored.order.orderId,saved.orderId);assert.equal(restored.order.state,'checkout_ready');
 failure=Object.assign(Error('Synthetic POST timeout'),{providerWriteMayHaveOccurred:true});const uncertainKey=crypto.randomUUID();
 await assert.rejects(()=>live.begin({owner:'uncertain-owner',requestId:uncertainKey}),e=>e.code==='checkout_requires_review');
 const afterTimeout=calls;const uncertain=await create().begin({owner:'uncertain-owner',requestId:uncertainKey});assert.equal(uncertain.reviewRequired,true);assert.equal(calls,afterTimeout);
 await assert.rejects(()=>create().begin({owner:'uncertain-owner',requestId:crypto.randomUUID()}),e=>e.code==='checkout_requires_review');
 failure=null;await live.store.attachPayment(restored.order.orderId,'preflight-owner','pay_SYNTHETIC');
 await assert.rejects(()=>live.begin({owner:'preflight-owner',requestId:crypto.randomUUID()}),e=>e.code==='prior_payment_requires_review');
 assert.equal(JSON.stringify(db.prepare('SELECT * FROM information_test_checkout_orders').all()),initialTEST);
 const staleOwner='late-callback-owner';
 const first=await live.begin({owner:staleOwner,requestId:crypto.randomUUID()});
 const expired=[{orderId:first.order.orderId,checkoutId:first.order.checkoutId}];
 const parameters={owner:staleOwner,providerProductId:provider.identity.providerProductId,providerBrandId:provider.identity.providerBrandId,expired};
 const waiting=await live.store.create({...parameters,requestId:crypto.randomUUID()});
 await live.store.attachPayment(first.order.orderId,staleOwner,'pay_LATE_WHILE_REVIEWING');
 assert.equal((await live.store.claimCheckout(waiting.orderId,staleOwner,undefined,expired)).claimed,false);
 assert.equal((await live.store.forOwner(waiting.orderId,staleOwner)).state,'created');

 const insertOwner='late-callback-before-insert';
 const original=await live.begin({owner:insertOwner,requestId:crypto.randomUUID()});
 await live.store.attachPayment(original.order.orderId,insertOwner,'pay_LATE_BEFORE_INSERT');
 const staleReview=[{orderId:original.order.orderId,checkoutId:original.order.checkoutId}];
 await assert.rejects(()=>live.store.create({...parameters,owner:insertOwner,expired:staleReview,requestId:crypto.randomUUID()}),e=>e.code==='checkout_requires_review');
 assert.equal((await live.store.listForOwner(insertOwner)).length,1);
 console.log('PASS: late payment links invalidate replacement at the atomic insert and claim. The original order remains intact.');
 console.log(JSON.stringify({result:'PASS',scope:'LOCAL SQLite + provider stub; no real provider',calls,verified:['separate TEST/LIVE tables and same request-key isolation','concurrent same request gets one provider call','handler reconstruction reuses saved checkout','cross-owner lookup denied','active access blocks new checkout','preflight resumes same order','POST uncertainty persists and blocks retries','previous payment cannot be assumed closed'],notProven:['production schema or routes','provider session-closure review for repeat purchases','actual live payment or commercial loop']}));
}finally{db.close();}
