// LOCAL integration with synthetic approved config/events. No real funds/gateway.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHandler} from '../worker/handler.mjs';
import {evaluateAccess} from '../worker/access.mjs';
import {createAccessStore,saveVerifiedAccessEvent} from '../worker/access-store.mjs';
import {createInformationOrderStore} from '../worker/information-orders.mjs';
import {createInformationRefundStore} from '../worker/information-refund-store.mjs';
import {prepareVerifiedInformationRefundRecovery} from '../worker/information-refund-recovery.mjs';
import {createInformationLiveRoutes} from '../worker/information-live-routes.mjs';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0006_eager_mimic.sql','utf8'));
const DB={prepare(sql){return {bind(...args){return {async first(){return db.prepare(sql).get(...args)||null;},async all(){return {results:db.prepare(sql).all(...args)};},async run(){return {meta:{changes:db.prepare(sql).run(...args).changes}};}};}};}};
let clock=Date.parse('2026-11-21T04:00:00Z'),calls=0,checkoutSequence=0;
const start=new Date(clock-1000).toISOString();
const offer={...JSON.parse(fs.readFileSync('content/service-offer.json','utf8')),liveSalesApproved:true,operatorDisplayName:'SYNTHETIC TEST OPERATOR'};
const env={DB,DODO_INFORMATION_LIVE_ROLLOUT:'public',INFORMATION_PAYWALL:'enabled',DODO_INFORMATION_LIVE_ENABLED:'true',DODO_INFORMATION_LIVE_MERCHANT_APPROVED:'true',DODO_INFORMATION_LIVE_API_KEY:'dodo_live_SYNTHETIC_NO_NETWORK_KEY',DODO_INFORMATION_LIVE_PRODUCT_ID:'pdt_SYNTHETIC_LIVE',DODO_INFORMATION_LIVE_BUSINESS_ID:'bus_SYNTHETIC',DODO_INFORMATION_LIVE_BRAND_ID:'brand_SYNTHETIC',DODO_INFORMATION_LIVE_WEBHOOK_SECRET:'whsec_'+btoa('SYNTHETIC-SIGNING-NOT-A-REAL-SECRET'),ACCESS_STORE:{async forOwner(){return [{paymentId:'legacy-bypass',owner:'OWNER',product:'all-information-seven-days',status:'paid',paidAt:start}];}}};
const hospitals=[{id:'synthetic',name:'SYNTHETIC PRIVATE DIRECTORY'}];
const assets={'/index.html':{type:'text/html',body:'<head></head><main>PRIVATE-CONDITION-APP</main>'},'/app.js':{type:'text/javascript',body:'PRIVATE-DIRECTORY-DATA'},'/demo.js':{type:'text/javascript',body:'PRIVATE-DEMO-DIRECTORY-DATA'},'/demo.html':{type:'text/html',body:'<head></head><main>PRIVATE-DEMO</main>'}};
const handler=createHandler(assets,hospitals,()=>'<main>PRIVATE-HOSPITAL-DETAIL</main>',evaluateAccess,createAccessStore,null,h=>createInformationLiveRoutes(h,offer,{now:()=>clock,fetcher:async(url,options)=>{
 calls++;
 if(!process.argv.includes('--browser'))throw Error('No remote transport in this test');
 const reply=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
 if(url.endsWith('/products/'+env.DODO_INFORMATION_LIVE_PRODUCT_ID))return reply({product_id:env.DODO_INFORMATION_LIVE_PRODUCT_ID,business_id:env.DODO_INFORMATION_LIVE_BUSINESS_ID,brand_id:env.DODO_INFORMATION_LIVE_BRAND_ID,is_recurring:false,price:{type:'one_time_price',price:500,currency:'USD',tax_inclusive:false,pay_what_you_want:false,purchasing_power_parity:false,discount:0,discount_bps:0}});
 if(url.endsWith('/checkouts')&&options.method==='POST'){checkoutSequence++;return reply({session_id:'cks_BROWSER_'+checkoutSequence,checkout_url:'https://checkout.dodopayments.com/SYNTHETIC_BROWSER_'+checkoutSequence});}
 throw Error('Unsupported synthetic provider read');
 }}));
const call=(path,owner='OWNER',configuration=env)=>handler.fetch(new Request('https://careatlas-china-liyue.exquisitegem1.chatgpt.site'+path,{headers:owner?{'oai-authenticated-user-id':owner}:{}}),configuration);
const protectedPaths=['/app.js','/demo.js','/demo.html','/hospitals/synthetic','/api/access/information','/api/access/status','/api/information/access'];
try{
 for(const path of protectedPaths)assert.equal((await call(path)).status,403,path);
 const store=createInformationOrderStore(DB,{mode:'live'});
 let order=await store.create({owner:'OWNER',requestId:crypto.randomUUID(),providerProductId:env.DODO_INFORMATION_LIVE_PRODUCT_ID,providerBrandId:env.DODO_INFORMATION_LIVE_BRAND_ID});
 await store.claimCheckout(order.orderId,'OWNER');await store.attachCheckout({id:order.orderId,owner:'OWNER',checkoutId:'cks_SYNTHETIC',checkoutURL:'https://checkout.dodopayments.com/SYNTHETIC'});
 order=await store.attachPayment(order.orderId,'OWNER','pay_SYNTHETIC');
 const paid={owner:'OWNER',paymentId:'pay_SYNTHETIC',product:'all-information-seven-days',status:'paid',paidAt:start};
 await saveVerifiedAccessEvent(DB,'event-paid',paid);
 for(const path of protectedPaths){const response=await call(path);assert.equal(response.status,200,path);assert.equal(response.headers.get('cache-control'),'no-store',path);}
 assert.match(await (await call('/')).text(),/PRIVATE-CONDITION-APP/);
 const oldStatus=(await (await call('/api/access/status')).json()).entitlement;
 const liveStatus=(await (await call('/api/information/status')).json()).entitlement;
 assert.deepEqual(oldStatus,liveStatus);
 // Closing/limiting new sales keeps already paid delivery available.
 for(const rollout of [undefined,'closed','typo','acceptance']){
  const paused={...env,DODO_INFORMATION_LIVE_ROLLOUT:rollout};
  assert.equal((await call('/api/information/status','OWNER',paused)).status,503);
  assert.equal((await call('/api/access/information','OWNER',paused)).status,200);
 }
 const accepted={...env,DODO_INFORMATION_LIVE_ROLLOUT:'acceptance',DODO_INFORMATION_LIVE_ACCEPTANCE_EMAIL:'synthetic@example.com'};
 const route=createInformationLiveRoutes(hospitals,offer,{fetcher:async()=>{throw Error('No provider requests expected');},now:()=>clock});
 const r=new Request('https://careatlas-china-liyue.exquisitegem1.chatgpt.site/api/information/status',{headers:{'oai-authenticated-user-id':'OWNER','oai-authenticated-user-email':'SYNTHETIC@example.com'}});
 assert.equal((await route.fetch(r,accepted)).status,200);
 assert.equal((await route.fetch(new Request('https://careatlas-china-liyue.exquisitegem1.chatgpt.site/api/information/status',{headers:{'oai-authenticated-user-id':'OTHER','oai-authenticated-user-email':'other@example.com'}}),accepted)).status,503);

 assert.deepEqual((await (await call('/api/access/information')).json()).hospitals,hospitals);
 for(const path of protectedPaths)assert.equal((await call(path,'OTHER')).status,403,path);
 assert.doesNotMatch(await (await call('/','OTHER')).text(),/PRIVATE-CONDITION-APP/);
 const pending={...paid,status:'refund_pending'};await saveVerifiedAccessEvent(DB,'event-pending',pending);
 const refunds=createInformationRefundStore(DB,{mode:'live'});await refunds.associateRefund('event-pending',pending,'ref_SYNTHETIC');
 for(const path of protectedPaths)assert.equal((await call(path)).status,403,path);
 assert.doesNotMatch(await (await call('/')).text(),/PRIVATE-CONDITION-APP/);
 const snapshot=await refunds.forOwner('OWNER');
 const prepared=await prepareVerifiedInformationRefundRecovery({mode:'live',order,events:snapshot.events,paymentId:'pay_SYNTHETIC',now:clock,provider:{status:'succeeded',refunded:false,refundPending:false,refundFailed:true},payment:{created_at:new Date(clock-2000).toISOString(),refunds:[{refund_id:'ref_SYNTHETIC',status:'failed'}],disputes:[]}});
 assert.equal(prepared.outcome,'restore_remaining');await refunds.append(prepared.recovery,snapshot.events);
 for(const path of protectedPaths)assert.equal((await call(path)).status,200,path);
 assert.deepEqual((await (await call('/api/access/status')).json()).entitlement,oldStatus);
 assert.match(await (await call('/')).text(),/PRIVATE-CONDITION-APP/);
 clock=Date.parse(oldStatus.expiresAt);for(const path of protectedPaths)assert.equal((await call(path)).status,403,path);clock-=1000;
 await saveVerifiedAccessEvent(DB,'event-refunded',{...paid,status:'refunded'});
 for(const path of protectedPaths)assert.equal((await call(path)).status,403,path);
 for(const path of protectedPaths)assert.equal((await call(path,'OWNER',{...env,DB:null})).status,503,path);
 for(const path of protectedPaths)assert.equal((await call(path,'OWNER',{...env,INFORMATION_PAYWALL:undefined})).status,503,path);
 assert.equal(calls,0); // Entitlement reads alone never call the payment provider.
 console.log(JSON.stringify({result:'PASS',scope:'LOCAL handler + exact LIVE schema + synthetic events/config',verified:['homepage/raw data/detail/access APIs share refund-aware entitlement','legacy store cannot bypass LIVE policy','refund failure recovery reaches existing access page API without resetting expiry','other owner/expiry/refund denied everywhere','missing DB/paywall configuration fails closed','no external network'],notProven:['hosted activation/identity gateway','real payment or buyer delivery']}));
 if(process.argv.includes('--browser')){
  // Synthetic local controls only. No fixture route is part of the Worker build.
  clock=Date.now();db.exec('DELETE FROM information_access_events; DELETE FROM information_refund_recoveries; DELETE FROM information_checkout_orders;');
  let browserOrder,browserPaid;
  for(const file of ['access.html','access.js','purchase.js','style.css'])assets['/'+file]={type:file.endsWith('.html')?'text/html;charset=utf-8':file.endsWith('.js')?'text/javascript':'text/css',body:fs.readFileSync('public/'+file,'utf8')};
  const server=http.createServer(async(req,res)=>{
   try{
    if(req.method==='POST'&&req.url.startsWith('/__fixture/')){
     if(req.url==='/__fixture/paid'){
      browserOrder=(await store.listForOwner('OWNER'))[0];if(!browserOrder)throw Error('No saved browser checkout');
      browserOrder=await store.attachPayment(browserOrder.orderId,'OWNER','pay_BROWSER');browserPaid={...paid,paymentId:'pay_BROWSER',paidAt:new Date(clock).toISOString()};await saveVerifiedAccessEvent(DB,'browser-paid',browserPaid);
     }
     else if(req.url==='/__fixture/pending'){if(!browserPaid)throw Error('No paid fixture');const event={...browserPaid,status:'refund_pending'};await saveVerifiedAccessEvent(DB,'browser-pending',event);await refunds.associateRefund('browser-pending',event,'ref_BROWSER');}
     else if(req.url==='/__fixture/recover'){const snap=await refunds.forOwner('OWNER');const decision=await prepareVerifiedInformationRefundRecovery({mode:'live',order:browserOrder,events:snap.events,paymentId:'pay_BROWSER',now:clock,provider:{status:'succeeded',refunded:false,refundPending:false,refundFailed:true},payment:{created_at:new Date(Date.parse(browserPaid.paidAt)-1000).toISOString(),refunds:[{refund_id:'ref_BROWSER',status:'failed'}],disputes:[]}});if(!decision.recovery)throw Error('Fixture recovery unavailable');await refunds.append(decision.recovery,snap.events);}
     else if(req.url==='/__fixture/expire')clock=Date.parse(browserPaid.paidAt)+168*3600000;
     else {res.writeHead(404);res.end();return;}
     res.writeHead(200,{'Content-Type':'application/json'});res.end('{"mode":"LOCAL SYNTHETIC FIXTURE"}');return;
    }
    const chunks=[];for await(const chunk of req)chunks.push(chunk);const body=Buffer.concat(chunks);
    const headers=new Headers(req.headers);headers.set('oai-authenticated-user-id','OWNER');
    if(headers.get('origin')==='http://127.0.0.1:'+server.address().port)headers.set('origin','https://careatlas-china-liyue.exquisitegem1.chatgpt.site');
    const request=new Request('https://careatlas-china-liyue.exquisitegem1.chatgpt.site'+req.url,{method:req.method,headers,...(body.length?{body}: {})});
    const response=await handler.fetch(request,env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());
   }catch{res.writeHead(503);res.end('LOCAL fixture unavailable');}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  console.log(JSON.stringify({browserFixture:'LOCAL ONLY: synthetic session/payment state',url:'http://127.0.0.1:'+server.address().port+'/access.html'}));
  await new Promise(resolve=>process.once('SIGINT',()=>server.close(resolve)));
 }
}finally{db.close();}
