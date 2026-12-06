// Integrated LOCAL acceptance only. No provider, network, real account or customer data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {matchInformationPayment} from '../worker/payment-match.mjs';
import {saveVerifiedAccessEvent} from '../worker/access-store.mjs';
const handler=(await import('../dist/server/index.js?commerce='+Date.now())).default;
const offer=JSON.parse(fs.readFileSync('content/service-offer.json','utf8'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'careatlas-commerce-'));
const file=path.join(dir,'synthetic.sqlite');
let db=new DatabaseSync(file);
const DB={prepare(sql){return {bind(...args){return {
  async all(){return {results:db.prepare(sql).all(...args)}},
  async run(){return {meta:{changes:db.prepare(sql).run(...args).changes}}}
}}}}};
const env={INFORMATION_PAYWALL:'enabled',INFORMATION_ACCESS_DB:DB};
const request=(pathname,owner='SYNTHETIC-BUYER')=>handler.fetch(new Request('https://local.invalid'+pathname,{headers:owner?{'oai-authenticated-user-id':owner}:{}}),env);
const paidAt=new Date(Date.now()-60000).toISOString();
const order={product:offer.product,orderId:'SYNTHETIC-ORDER',owner:'SYNTHETIC-BUYER',providerProductId:'NOT-A-PROVIDER-PRODUCT',checkoutId:'SYNTHETIC-CHECKOUT',mode:'test',amountMinor:offer.amountMinor,currency:offer.currency};
const payment={...order,paymentId:'SYNTHETIC-PAYMENT',recurring:false,status:'succeeded',paidAt};
try {
  db.exec(fs.readFileSync('db/information-access.sql','utf8'));
  for(const pathname of ['/offer.html','/terms.html','/privacy.html','/refunds.html','/support.html']) {
    const response=await request(pathname,null);assert.equal(response.status,200);
    assert.doesNotMatch(await response.text(),/SALES CLOSED/);
  }
  assert.equal((await request('/api/access/information',null)).status,401);
  const unpaidPreview=await request('/hospitals/chfu');assert.equal(unpaidPreview.status,200);
  const unpaidPreviewBody=await unpaidPreview.text();assert.match(unpaidPreviewBody,/href="\/access\.html"/);assert.doesNotMatch(unpaidPreviewBody,/ch\.shmu\.edu\.cn/);
  for(const status of ['failed','pending','cancelled'])assert.equal(matchInformationPayment({...payment,status},order),null);
  assert.equal((await request('/api/access/information')).status,403);
  assert.throws(()=>matchInformationPayment({...payment,amountMinor:offer.amountMinor-1},order));
  assert.throws(()=>matchInformationPayment({...payment,owner:'OTHER-ACCOUNT'},order));
  const record=matchInformationPayment(payment,order);
  await saveVerifiedAccessEvent(DB,'synthetic-success',record);
  await saveVerifiedAccessEvent(DB,'synthetic-success',record);
  assert.equal(db.prepare('SELECT count(*) AS n FROM information_access_events').get().n,1);
  let response=await request('/api/access/information');assert.equal(response.status,200);
  const result=await response.json();assert.equal(result.hospitals.length,30);
  assert.equal(Date.parse(result.entitlement.expiresAt)-Date.parse(paidAt),offer.durationHours*3600000);
  assert.equal((await request('/api/access/information','OTHER-ACCOUNT')).status,403);
  const paidChfu=await request('/hospitals/chfu');assert.equal(paidChfu.status,200);
  assert.equal(paidChfu.headers.get('Cache-Control'),'no-store');
  assert.equal(paidChfu.headers.get('X-Robots-Tag'),'noindex, nofollow');
  assert.match(await paidChfu.text(),/ch\.shmu\.edu\.cn/);
  db.close();db=new DatabaseSync(file);
  assert.equal((await request('/api/access/information')).status,200);
  await saveVerifiedAccessEvent(DB,'synthetic-refund-pending',matchInformationPayment({...payment,refundPending:true},order));
  assert.equal((await request('/api/access/information')).status,403);
  await saveVerifiedAccessEvent(DB,'synthetic-refunded',matchInformationPayment({...payment,refunded:true},order));
  await saveVerifiedAccessEvent(DB,'synthetic-late-success',record);
  db.close();db=new DatabaseSync(file);
  for(const pathname of ['/api/access/information','/app.js','/source-manifest.json'])assert.equal((await request(pathname)).status,403);
  const refundedChfu=await request('/hospitals/chfu');assert.equal(refundedChfu.status,200);assert.doesNotMatch(await refundedChfu.text(),/ch\.shmu\.edu\.cn/);
  const expiredPayment={...record,paymentId:'SYNTHETIC-EXPIRED',paidAt:new Date(Date.now()-offer.durationHours*3600000-1000).toISOString()};
  await saveVerifiedAccessEvent(DB,'synthetic-expired',expiredPayment);
  assert.equal((await request('/api/access/information')).status,403);
  console.log('PASS: LOCAL commerce integration: offer disclosure → denied/failed payment → USD5 matched fixture → duplicate-safe grant → 168-hour access → account isolation → SQLite reopen → pending/refunded revocation → late-event and expiry denial. No provider signature, sandbox, hosted account, money movement or human delivery proven.');
} finally {db.close();fs.rmSync(dir,{recursive:true});}
