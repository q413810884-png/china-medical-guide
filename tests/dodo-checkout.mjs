import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {beginInformationDodoCheckout,verifyInformationDodoCatalog} from '../worker/dodo-checkout.mjs';
import {createInformationOrderStore} from '../worker/information-orders.mjs';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'careatlas-checkout-flow-')),db=new DatabaseSync(path.join(dir,'test.sqlite'));
const DB={
  prepare(sql) {
    return {bind(...args) {
      return {
        async first(){return db.prepare(sql).get(...args)||null;},
        async all(){return {results:db.prepare(sql).all(...args)};},
        async run(){return {meta:{changes:db.prepare(sql).run(...args).changes}};}
      };
    }};
  }
};
const env={DODO_INFORMATION_TEST_ENABLED:'true',DODO_INFORMATION_MODE:'test',DODO_INFORMATION_API_KEY:'dodo_test_SYNTHETIC_NOT_A_REAL_API_KEY',DODO_INFORMATION_PRODUCT_ID:'pdt_SYNTHETIC_INFORMATION',DODO_INFORMATION_BUSINESS_ID:'bus_SYNTHETIC',DODO_INFORMATION_BRAND_ID:'brand_SYNTHETIC'};
const product={product_id:env.DODO_INFORMATION_PRODUCT_ID,business_id:env.DODO_INFORMATION_BUSINESS_ID,brand_id:env.DODO_INFORMATION_BRAND_ID,is_recurring:false,price:{type:'one_time_price',price:500,currency:'USD',tax_inclusive:false,pay_what_you_want:false,purchasing_power_parity:false,discount:0,discount_bps:0}};
let reads=0,posts=0,failPost=false,failRead=false,sessionId='cks_SYNTHETIC';
const fetcher=async(url,options)=>{
  assert.ok(url.startsWith('https://test.dodopayments.com/'));
  assert.equal(options.redirect,'manual');
  if(url.endsWith('/products/'+env.DODO_INFORMATION_PRODUCT_ID)){reads++;if(failRead)throw Error('Synthetic catalog transport failure');return Response.json(product);}
  assert.equal(url,'https://test.dodopayments.com/checkouts');assert.equal(options.method,'POST');posts++;
  const body=JSON.parse(options.body);assert.equal(body.billing_currency,'USD');assert.deepEqual(body.product_cart,[{product_id:env.DODO_INFORMATION_PRODUCT_ID,quantity:1}]);
  assert.equal(body.feature_flags.allow_discount_code,false);assert.equal(body.metadata.information_product,'all-information-seven-days');assert.equal(body.metadata.owner,'SYNTHETIC-OWNER');
  assert.equal(new URL(body.return_url).pathname,'/payment-test.html');
  if(failPost)throw Error('Synthetic lost response after provider may have created a session');
  return Response.json({session_id:sessionId,checkout_url:'https://test.checkout.dodopayments.com/SYNTHETIC'});
};
try {
  let redirectCalls=0;
  await assert.rejects(()=>verifyInformationDodoCatalog({env,fetcher:async(url,options)=>{redirectCalls++;assert.equal(options.redirect,'manual');return new Response(null,{status:302,headers:{Location:'https://untrusted.invalid'}});}}),/request failed/);
  assert.equal(redirectCalls,1);
  db.exec(fs.readFileSync('db/information-checkouts.sql','utf8')); 
  const store=createInformationOrderStore(DB),requestId=crypto.randomUUID(),args={store,owner:'SYNTHETIC-OWNER',requestId,env,fetcher};
  const results=await Promise.all([beginInformationDodoCheckout(args),beginInformationDodoCheckout(args)]);
  assert.equal(posts,1);assert.equal(reads,1);assert.ok(results.some(r=>r.order.state==='checkout_ready'));
  const again=await beginInformationDodoCheckout(args);assert.equal(again.reused,true);assert.equal(posts,1);
  assert.equal((await store.listForOwner(args.owner)).length,1);assert.equal((await store.listForOwner('OTHER')).length,0);
  await store.attachPayment(again.order.orderId,args.owner,'pay_SYNTHETIC_COMPLETE');
  failPost=true;const ambiguous={...args,requestId:crypto.randomUUID()};
  await assert.rejects(()=>beginInformationDodoCheckout(ambiguous),/do not create another/);
  const count=posts,review=await beginInformationDodoCheckout(ambiguous);assert.equal(review.reviewRequired,true);assert.equal(posts,count);
  const before=posts;product.price.price=590;
  const preflight={...args,owner:'SYNTHETIC-CATALOG-OWNER',requestId:crypto.randomUUID()};
  await assert.rejects(()=>beginInformationDodoCheckout(preflight),/before a checkout request was sent/);assert.equal(posts,before);
  const failedPreflight=(await store.listForOwner(preflight.owner))[0];assert.equal(failedPreflight.state,'created');assert.equal(failedPreflight.checkoutId,null);
  await assert.rejects(()=>beginInformationDodoCheckout({...preflight,requestId:crypto.randomUUID()}),error=>error.code==='checkout_requires_review');
  product.price.price=500;failRead=true;await assert.rejects(()=>beginInformationDodoCheckout(preflight),/before a checkout request was sent/);assert.equal(posts,before);assert.equal((await store.listForOwner(preflight.owner)).length,1);
  failRead=false;failPost=false;sessionId='cks_PREFLIGHT_RECOVERED';
  const recovered=await beginInformationDodoCheckout({...preflight,fetcher:async(url,options)=>{if(options.method==='POST'){posts++;return Response.json({session_id:sessionId,checkout_url:'https://test.checkout.dodopayments.com/PREFLIGHT'});}return fetcher(url,options);}});
  assert.equal(recovered.order.orderId,failedPreflight.orderId);assert.equal(recovered.order.state,'checkout_ready');assert.equal(posts,before+1);
  assert.equal((await store.listForOwner(preflight.owner)).length,1);
  assert.equal((await store.releasePreflightClaim(recovered.order.orderId,preflight.owner)).changed,false);
  assert.equal((await store.releasePreflightClaim(review.order.orderId,args.owner)).changed,false);

  await assert.rejects(()=>beginInformationDodoCheckout({...args,env:{...env,DODO_INFORMATION_MODE:'live'}}),/disabled/);
  console.log('PASS: local gateway integration: canonical catalog checked, concurrent request creates one fixture checkout, retry reuses persisted session, cross-account lists isolated, ambiguous timeout blocks blind recreation and catalog/live-mode changes rejected. HTTP substitutes only; no provider payment.');
} finally {db.close();fs.rmSync(dir,{recursive:true});}
