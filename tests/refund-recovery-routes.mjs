// Loopback HTTP provider + actual sandbox handler + SQLite. No hosted identity/payment.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createInformationTestRoutes} from '../worker/information-test-routes.mjs';
import {createInformationRefundStore} from '../worker/information-refund-store.mjs';
import {prepareInformationRefundRecovery} from '../worker/information-refund-recovery.mjs';
const db=new DatabaseSync(':memory:');
// This regression audits the specifically authorized TEST change, not latest.
const migrationTarget='0005_useful_groot.sql';
const migrationFiles=fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort();
assert(migrationFiles.includes(migrationTarget));
for(const name of migrationFiles.filter(name=>name<migrationTarget))db.exec(fs.readFileSync('drizzle/'+name,'utf8'));
db.prepare('INSERT INTO demo_orders(id,owner,hospital,payment,service,revision,created) VALUES (?,?,?,?,?,?,?)').run('LEGACY-DEMO','legacy-owner','pumch','unpaid','not_started',0,'2026-11-20');
for(const [id,status] of [['legacy-paid','paid'],['legacy-pending','refund_pending'],['legacy-revoked','access_revoked']])db.prepare('INSERT INTO information_test_access_events VALUES (?,?,?,?,?,?)').run(id,'pay_LEGACY','legacy-owner','all-information-seven-days',status,'2026-11-20T10:00:00.000Z');
const legacyColumns='event_id,payment_id,owner,product,status,paid_at';
const legacyBefore=JSON.stringify(db.prepare('SELECT '+legacyColumns+' FROM information_test_access_events ORDER BY event_id').all()),demoBefore=JSON.stringify(db.prepare('SELECT * FROM demo_orders').all());
const migrationSQL=fs.readFileSync('drizzle/'+migrationTarget,'utf8');assert.doesNotMatch(migrationSQL,/\b(DROP|DELETE|UPDATE|REPLACE)\b/i);db.exec(migrationSQL);
assert.equal(JSON.stringify(db.prepare('SELECT '+legacyColumns+' FROM information_test_access_events ORDER BY event_id').all()),legacyBefore);
assert.equal(JSON.stringify(db.prepare('SELECT * FROM demo_orders').all()),demoBefore);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_test_access_events WHERE refund_id IS NULL').get().n,3);
const DB={prepare(sql){return {bind(...args){return {async all(){return {results:db.prepare(sql).all(...args)};},async first(){return db.prepare(sql).get(...args)||null;},async run(){return {meta:{changes:db.prepare(sql).run(...args).changes}};}};}};}};
let clock=Date.parse('2026-11-21T01:00:00Z'),refunds=[],disputes=[],metadata,reads=0;
const owner='LOCAL-REFUND-OWNER',email='synthetic@example.com',signing='SYNTHETIC-ONLY-REFUND-KEY';
const env={DB,DODO_INFORMATION_TEST_ENABLED:'true',DODO_INFORMATION_MODE:'test',DODO_INFORMATION_API_KEY:'dodo_test_SYNTHETIC_LOCAL_REFUND_KEY',DODO_INFORMATION_PRODUCT_ID:'pdt_LOCAL',DODO_INFORMATION_BUSINESS_ID:'bus_LOCAL',DODO_INFORMATION_BRAND_ID:'brand_LOCAL',DODO_INFORMATION_WEBHOOK_SECRET:'whsec_'+btoa(signing),DODO_INFORMATION_TEST_USER_EMAIL:email,DODO_INFORMATION_TEST_REFUND_RECOVERY_ENABLED:'true'};
const product={product_id:'pdt_LOCAL',business_id:'bus_LOCAL',brand_id:'brand_LOCAL',is_recurring:false,price:{type:'one_time_price',price:500,currency:'USD',tax_inclusive:false,pay_what_you_want:false,purchasing_power_parity:false,discount:0,discount_bps:0}};
const createdAt=new Date(clock-3000).toISOString();
const payment=()=>({payment_id:'pay_LOCAL',business_id:'bus_LOCAL',brand_id:'brand_LOCAL',metadata,product_cart:[{product_id:'pdt_LOCAL',quantity:1}],checkout_session_id:'cks_LOCAL',total_amount:550,tax:50,currency:'USD',subscription_id:null,subscription_ids:[],status:'succeeded',created_at:createdAt,refund_status:null,refunds,disputes});
const provider=http.createServer(async(req,res)=>{
 let data;
 if(req.url==='/products/pdt_LOCAL'){assert.equal(req.method,'GET');data=product;}
 else if(req.url==='/checkouts'){assert.equal(req.method,'POST');let body='';for await(const c of req)body+=c;metadata=JSON.parse(body).metadata;data={session_id:'cks_LOCAL',checkout_url:'https://test.checkout.dodopayments.com/LOCAL'};}
 else {assert.equal(req.url,'/payments/pay_LOCAL');assert.equal(req.method,'GET');reads++;data=payment();}
 res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(data));
});
await new Promise(resolve=>provider.listen(0,'127.0.0.1',resolve));
const fetcher=(url,options)=>{assert(url.startsWith('https://test.dodopayments.com/'));return fetch('http://127.0.0.1:'+provider.address().port+new URL(url).pathname,options);};
let routes=createInformationTestRoutes([{id:'LOCAL-HOSPITAL'}],{fetcher,now:()=>clock});
const call=(path,body,overrides={})=>routes.fetch(new Request('https://local.invalid/api/information-test/'+path,{method:body?'POST':'GET',headers:{'oai-authenticated-user-id':owner,'oai-authenticated-user-email':email,Origin:'https://local.invalid','Content-Type':'application/json',...overrides},...(body?{body:JSON.stringify(body)}:{})}),env);
async function webhook(id,type,refundId){
 const raw=JSON.stringify({business_id:'bus_LOCAL',type,timestamp:new Date(clock-1000).toISOString(),data:{payment_id:'pay_LOCAL',...(refundId?{refund_id:refundId}:{})}}),stamp=String(clock/1000);
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(signing),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const sig=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(id+'.'+stamp+'.'+raw)))));
 return routes.fetch(new Request('https://local.invalid/api/information-test/dodo-webhook',{method:'POST',headers:{'Content-Type':'application/json','webhook-id':id,'webhook-timestamp':stamp,'webhook-signature':'v1,'+sig},body:raw}),env);
}
const recoveryCount=()=>db.prepare('SELECT COUNT(*) AS n FROM information_test_refund_recoveries').get().n;
try{
 const created=await call('checkouts',{requestId:crypto.randomUUID()});assert.equal(created.status,200);const orderId=(await created.json()).order.id;
 assert.equal((await webhook('paid-1','payment.succeeded')).status,200);
 const originalExpiry=(await (await call('access')).json()).entitlement.expiresAt;
 refunds=[{refund_id:'ref_ONE',status:'pending'}];
 // A replayed payment notification rereads current pending-refund state. Do not
 // assume that Dodo emits a refund.pending event without platform evidence.
 assert.equal((await webhook('pending-1','payment.succeeded')).status,200);
 assert.equal((await call('access')).status,403);
 assert.equal(db.prepare("SELECT refund_id FROM information_test_access_events WHERE status='refund_pending' AND owner=?").get(owner).refund_id,'ref_ONE');
 if(process.argv.includes('--browser')){
  // Simulate a lost failed-refund notification: provider says failed, local
  // access still closed until the operator uses the actual recovery control.
  refunds=[{refund_id:'ref_ONE',status:'failed'}];
  const app=http.createServer(async(req,res)=>{
   try{
    if(['/payment-test.html','/payment-test.js','/style.css'].includes(req.url)){
     let body=fs.readFileSync('public'+req.url,'utf8');
     if(req.url.endsWith('.html'))body=body.replace('<main','<p>LOCAL SYNTHETIC ACCOUNT · loopback provider fixture · no Dodo payment</p><main');
     res.writeHead(200,{'content-type':req.url.endsWith('.html')?'text/html':req.url.endsWith('.js')?'text/javascript':'text/css'});res.end(body);return;
    }
    let body='';for await(const chunk of req)body+=chunk;
    const headers=new Headers(req.headers);headers.set('oai-authenticated-user-id',owner);headers.set('oai-authenticated-user-email',email);
    const response=await routes.fetch(new Request('http://'+req.headers.host+req.url,{method:req.method,headers,...(req.method==='POST'?{body}:{})}),env);
    res.writeHead(response?.status||404,response?Object.fromEntries(response.headers):{});res.end(response?await response.text():'Not found');
   }catch{res.writeHead(500);res.end('Local fixture error');}
  });
  await new Promise(resolve=>app.listen(4191,'127.0.0.1',resolve));
  console.log('LOCAL fixture ready http://127.0.0.1:4191/payment-test.html · original expiry '+originalExpiry);
  try{await new Promise(resolve=>process.once('SIGINT',resolve));}finally{await new Promise(resolve=>app.close(resolve));}
 }else{
 assert.equal((await call('recover-refund',{orderId})).status,409);assert.equal(recoveryCount(),0);
 assert.equal((await call('recover-refund',{orderId},{Origin:'https://other.invalid'})).status,403);
 assert.equal((await call('recover-refund',{orderId},{'oai-authenticated-user-id':'other-owner'})).status,404);
 assert.equal((await call('recover-refund',{orderId,paymentId:'pay_OTHER'})).status,400);
 clock+=3600000;refunds=[{refund_id:'ref_ONE',status:'failed'}];
 assert.equal((await webhook('failed-1','refund.failed','ref_ONE')).status,200);
 const recovered=await call('access');assert.equal(recovered.status,200);assert.equal((await recovered.json()).entitlement.expiresAt,originalExpiry);assert.equal(recoveryCount(),1);
 assert.equal((await webhook('failed-1','refund.failed','ref_ONE')).status,200);assert.equal(recoveryCount(),1);
 assert.equal((await call('recover-refund',{orderId})).status,200);assert.equal(recoveryCount(),1);
 const review=await (await call('review',{orderId})).json();assert.equal(review.outcome,'refund_failure_remaining_access_restored');assert.equal(review.entitlement.expiresAt,originalExpiry);assert.equal(review.writesPerformed,false);
 routes=createInformationTestRoutes([{id:'LOCAL-HOSPITAL'}],{fetcher,now:()=>clock});
 assert.equal((await call('access')).status,200); // Reconstruct handler, same DB evidence.
 assert.equal((await webhook('late-old-success','payment.succeeded')).status,200);
 assert.equal((await call('access')).status,200);assert.equal((await (await call('access')).json()).entitlement.expiresAt,originalExpiry);
 clock=Date.parse(originalExpiry);assert.equal((await call('access')).status,403);
 clock-=1000;assert.equal((await call('access')).status,200);
 refunds.push({refund_id:'ref_TWO',status:'pending'});
 assert.equal((await webhook('pending-2','payment.succeeded')).status,200);
 assert.equal((await call('access')).status,403);
 assert.equal((await call('recover-refund',{orderId})).status,409);
 // Exercise the D1-shaped atomic INSERT against an actual changed SQLite source.
 refunds=refunds.map(r=>({...r,status:'failed'}));
 const store=createInformationRefundStore(DB),savedOrder=(await import('../worker/information-orders.mjs')).createInformationOrderStore(DB);
 const order=await savedOrder.forOwner(orderId,owner),snapshot=await store.forOwner(owner);
 const candidate=await prepareInformationRefundRecovery({order,events:snapshot.events,paymentId:'pay_LOCAL',env,fetcher,now:clock});assert.equal(candidate.outcome,'restore_remaining');
 refunds.push({refund_id:'ref_THREE',status:'pending'});await webhook('pending-3','payment.succeeded');
 assert.equal((await store.append(candidate.recovery,snapshot.events)).inserted,false);assert.equal(recoveryCount(),1);assert.equal((await call('access')).status,403);
 refunds=[{refund_id:'ref_ONE',status:'succeeded'}];await webhook('success-refund','refund.succeeded','ref_ONE');
 assert.equal((await call('access')).status,403);
 refunds=[{refund_id:'ref_ONE',status:'failed'}];await webhook('late-failure','refund.failed','ref_ONE');
 assert.equal((await call('access')).status,403);assert.equal(recoveryCount(),1);
 assert.equal(JSON.stringify(db.prepare('SELECT '+legacyColumns+' FROM information_test_access_events WHERE owner=? ORDER BY event_id').all('legacy-owner')),legacyBefore);
 assert.equal(JSON.stringify(db.prepare('SELECT * FROM demo_orders').all()),demoBefore);
 assert.equal((await call('recover-refund',{orderId},{'oai-authenticated-user-id':''})).status,401);
 assert.equal((await call('recover-refund',{orderId},{'oai-authenticated-user-email':'other@example.com'})).status,403);
 db.exec('DROP TABLE information_test_refund_recoveries');assert.equal((await call('access')).status,503);
 env.DODO_INFORMATION_TEST_REFUND_RECOVERY_ENABLED='false';assert.equal((await call('access')).status,403);
 console.log(JSON.stringify({result:'PASS',scope:'LOCAL handler + loopback provider HTTP + SQLite; not hosted D1/Dodo',reads,recoveryRowsBeforeSchemaFailure:1,originalExpiry,verified:['signed notification observes pending -> denied -> failed refund -> remaining access','duplicate and late success do not extend or revoke recovery','handler reconstruction','expiry','same-origin/order binding','new pending refund blocks','atomic stale insert rejected','successful refund wins over late failure','review reports restored state','missing recovery schema fails closed; disabled flag retains legacy behavior']}));
 }
}finally{await new Promise(resolve=>provider.close(resolve));db.close();}
