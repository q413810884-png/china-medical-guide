// DOM simulation for failures/idempotency only. Browser evidence is separate.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync('public/purchase.js','utf8');
class Element{
 constructor(){this.children=[];this.events={};this.hidden=false;this.disabled=false;this.checked=false;this.textContent='';}
 addEventListener(name,fn){this.events[name]=fn;}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=items;}
 focus(){this.focused=true;}
 async trigger(name){return this.events[name]?.();}
}
const flush=async()=>{for(let i=0;i<4;i++)await new Promise(resolve=>setImmediate(resolve));};
function fixture({status=200,amount=500,initialOrders=[],expiredIds=[],active=false,transportFails=false,storage=new Map(),returned=false,reason=null,statusFailures=0}={}){
 const ids=['purchaseAccess','purchaseConfirm','purchaseBegin','purchaseStatus','purchaseOrders','accessSalesStatus','purchaseTerms','checkAccess','purchaseAvailabilityRetry','retryPurchaseAvailability'];
 const nodes=Object.fromEntries(ids.map(id=>[id,new Element()]));nodes.purchaseAccess.hidden=true;nodes.purchaseAvailabilityRetry.hidden=true;
 const state={status,amount,reason,orders:initialOrders,active,transportFails,posts:[],statusReads:0,storage,accessChecks:0,timers:[],visibility:'visible',statusFailures};nodes.checkAccess.click=()=>state.accessChecks++;const events={};
 const fetcher=async(path,options)=>{
  const response=(status,data)=>({status,headers:{get:()=> 'application/json'},json:async()=>structuredClone(data)});
  if(path.endsWith('/status')){state.statusReads++;if(state.statusFailures>0){state.statusFailures--;throw Error('SYNTHETIC status interruption');}return response(state.status,state.status===503?{code:'sales_closed'}:{purchaseAvailable:true,canCreateCheckout:!state.active&&state.orders.every(order=>expiredIds.includes(order.orderId)),reason:state.reason,expiredCheckoutOrderIds:expiredIds,entitlement:{active:state.active,expiresAt:new Date(Date.now()+3600000).toISOString()},offer:{product:'all-information-seven-days',currency:'USD',amountMinor:state.amount,durationHours:168,autoRenew:false}});}
  if(path.endsWith('/orders'))return response(200,{orders:state.orders});
  assert(path.endsWith('/checkouts'));state.posts.push(JSON.parse(options.body));if(state.transportFails)throw Error('SYNTHETIC network interruption');
  const order={orderId:crypto.randomUUID(),requestId:state.posts.at(-1).requestId,state:'checkout_ready',checkoutURL:'https://checkout.dodopayments.com/SYNTHETIC',paymentLinked:false};state.orders=[order];return response(200,{order});
 };
 vm.runInNewContext(source,{document:{get visibilityState(){return state.visibility;},getElementById:id=>nodes[id],createElement:()=>new Element(),addEventListener(name,fn){events[name]=fn;}},sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)},location:{href:"https://test.site/access.html"+(returned?"?returned=1&status=succeeded":"")},AbortController,setTimeout:(fn,ms)=>{if(ms===5000){state.timers.push(fn);return 0;}return setTimeout(fn,ms);},clearTimeout,crypto,URL,Date,fetch:fetcher});
 return {nodes,state,events};
}
const f=fixture();await flush();assert.equal(f.nodes.purchaseAccess.hidden,false);assert.equal(f.nodes.purchaseBegin.disabled,true);assert.equal(f.state.posts.length,0);
await f.nodes.purchaseBegin.trigger('click');assert.equal(f.state.posts.length,0);
f.nodes.purchaseConfirm.checked=true;await f.nodes.purchaseConfirm.trigger('change');assert.equal(f.nodes.purchaseBegin.disabled,false);
await Promise.all([f.nodes.purchaseBegin.trigger('click'),f.nodes.purchaseBegin.trigger('click')]);assert.equal(f.state.posts.length,1);assert.equal(f.nodes.purchaseBegin.disabled,true);
assert.equal(f.state.posts[0].requestId,f.state.orders[0].requestId);
const link=f.nodes.purchaseOrders.children[0].children.find(e=>e.href);assert.equal(link.href,'https://checkout.dodopayments.com/SYNTHETIC');
const reloaded=fixture({initialOrders:f.state.orders,storage:f.state.storage});await flush();assert.equal(reloaded.nodes.purchaseBegin.disabled,true);assert.equal(reloaded.state.posts.length,0);
const expiredOrder=f.state.orders[0];
const expired=fixture({initialOrders:[expiredOrder],expiredIds:[expiredOrder.orderId],storage:new Map(f.state.storage)});
await flush();
assert.match(expired.nodes.purchaseOrders.children[0].children[1].textContent,/expired without a reported payment/);
assert(!expired.nodes.purchaseOrders.children[0].children.some(element=>element.href));
assert.equal(expired.nodes.purchaseBegin.disabled,true);
assert.equal(expired.state.posts.length,0);
expired.nodes.purchaseConfirm.checked=true;
await expired.nodes.purchaseConfirm.trigger('change');
assert.equal(expired.nodes.purchaseBegin.disabled,false);
await expired.nodes.purchaseBegin.trigger('click');
assert.equal(expired.state.posts.length,1);
assert.notEqual(expired.state.posts[0].requestId,expiredOrder.requestId);
for(const [reason,expected] of [
 ['saved_checkout_provider_payment_found',/found a payment reference/],
 ['saved_checkout_provider_payment_unreported',/has not reported a payment reference/],
 ['saved_checkout_requires_review_or_resume',/Do not create a second request/],
]){
 const pending=fixture({initialOrders:f.state.orders,reason});await flush();
 assert.match(pending.nodes.purchaseStatus.textContent,expected);
 assert.equal(pending.nodes.purchaseBegin.disabled,true);
 await pending.nodes.purchaseBegin.trigger('click');
 assert.equal(pending.state.posts.length,0);
}
const paid=fixture({active:true,initialOrders:[{...f.state.orders[0],paymentLinked:true}]});await flush();assert.equal(paid.nodes.purchaseBegin.disabled,true);assert(!paid.nodes.purchaseOrders.children[0].children.some(e=>e.href));
const interrupted=fixture({transportFails:true});await flush();interrupted.nodes.purchaseConfirm.checked=true;await interrupted.nodes.purchaseConfirm.trigger('change');await interrupted.nodes.purchaseBegin.trigger('click');
assert.equal(interrupted.state.posts.length,1);assert.equal(interrupted.nodes.purchaseBegin.disabled,true);assert(interrupted.state.storage.size);assert.match(interrupted.nodes.purchaseStatus.textContent,/do not pay again/);
await interrupted.nodes.purchaseBegin.trigger('click');assert.equal(interrupted.state.posts.length,1);
for(const config of [{status:503},{status:401},{amount:590}]){const x=fixture(config);await flush();assert.equal(x.nodes.purchaseAccess.hidden,true);assert.equal(x.nodes.purchaseBegin.disabled,true);assert.equal(x.state.posts.length,0);if(config.status)assert.equal(x.nodes.purchaseAvailabilityRetry.hidden,true,'closed or unauthenticated status must not show retry notice');}
const hostile=fixture({initialOrders:[{...f.state.orders[0],checkoutURL:'https://untrusted.invalid'}]});await flush();assert(!hostile.nodes.purchaseOrders.children[0].children.some(e=>e.href));
console.log(JSON.stringify({result:'PASS',scope:'DOM simulation only',verified:['no automatic checkout','scope confirmation required','double click one request','saved checkout reload does not create another order','paid access hides payment link','network uncertainty preserves request and blocks retry','closed/anonymous/wrong-price/unsafe-link fail closed'],notProven:['browser pointer interaction','real checkout/payment']}));

const returning=fixture({returned:true});await flush();assert.equal(returning.state.posts.length,0);assert.equal(returning.state.accessChecks,0);assert.equal(returning.state.timers.length,1);
returning.state.active=true;await returning.state.timers.shift()();await flush();assert.equal(returning.state.accessChecks,1);assert.equal(returning.state.posts.length,0);assert.equal(returning.state.timers.length,0);
await returning.events.visibilitychange();await flush();assert.equal(returning.state.accessChecks,1);
const delayed=fixture({returned:true});await flush();for(let i=0;i<6;i++){const tick=delayed.state.timers.shift();assert(tick);await tick();await flush();}assert.equal(delayed.state.timers.length,0);assert.equal(delayed.state.accessChecks,0);assert.equal(delayed.state.posts.length,0);assert.match(delayed.nodes.purchaseStatus.textContent,/not proof of payment/);
console.log('PASS: provider return polls only server status with bounded retries; URL success grants nothing; delayed verified access opens once without another checkout. DOM simulation only.');

const simultaneous=fixture();await flush();const readsBefore=simultaneous.state.statusReads;for(let i=0;i<8;i++)simultaneous.events.visibilitychange();await flush();assert.equal(simultaneous.state.statusReads,readsBefore+1);assert.equal(simultaneous.state.posts.length,0);assert.equal(simultaneous.nodes.purchaseAccess.hidden,false);
console.log('PASS: overlapping visibility refreshes share one status request and create no checkout.');


const firstStatusInterrupted=fixture({returned:true,statusFailures:1});
await flush();
assert.equal(firstStatusInterrupted.state.statusReads,1);
assert.equal(firstStatusInterrupted.state.accessChecks,0);
assert.equal(firstStatusInterrupted.state.timers.length,1,'provider return retries an interrupted first status read');
firstStatusInterrupted.state.active=true;
await firstStatusInterrupted.state.timers.shift()();
assert.equal(firstStatusInterrupted.state.accessChecks,1);
assert.equal(firstStatusInterrupted.state.posts.length,0);

const backgrounded=fixture({returned:true});
await flush();
backgrounded.state.visibility='hidden';
const foregroundReads=backgrounded.state.statusReads;
await backgrounded.state.timers.shift()();
assert.equal(backgrounded.state.statusReads,foregroundReads);
assert.equal(backgrounded.state.timers.length,0,'hidden document stops the retry timer without spending a status read');
backgrounded.state.visibility='visible';
await backgrounded.events.visibilitychange();
await flush();
assert.equal(backgrounded.state.timers.length,1);
for(let attempt=0;attempt<5;attempt++){
 const tick=backgrounded.state.timers.shift();
 assert(tick);
 await tick();
}
backgrounded.state.active=true;
const finalTick=backgrounded.state.timers.shift();
assert(finalTick,'background did not spend the sixth verification attempt');
await finalTick();
assert.equal(backgrounded.state.accessChecks,1);
assert.equal(backgrounded.state.posts.length,0);
assert.equal(backgrounded.state.timers.length,0);
console.log('PASS: failed first return check retries; hidden time spends no check; foreground confirmation opens access without a new checkout.');


const firstOpenInterrupted=fixture({statusFailures:1});
await flush();
assert.equal(firstOpenInterrupted.nodes.purchaseAccess.hidden,true);
assert.equal(firstOpenInterrupted.nodes.purchaseAvailabilityRetry.hidden,false,'first unavailable status must be visible outside the purchase panel');
assert.equal(firstOpenInterrupted.state.posts.length,0);
await firstOpenInterrupted.nodes.retryPurchaseAvailability.trigger('click');
await flush();
assert.equal(firstOpenInterrupted.nodes.purchaseAvailabilityRetry.hidden,true);
assert.equal(firstOpenInterrupted.nodes.purchaseAccess.hidden,false);
assert.equal(firstOpenInterrupted.nodes.purchaseBegin.disabled,true);
assert.equal(firstOpenInterrupted.state.statusReads,2);
assert.equal(firstOpenInterrupted.nodes.purchaseConfirm.focused,true);
assert.equal(firstOpenInterrupted.state.posts.length,0);
console.log('PASS: first availability failure offers a read-only retry; checkout still requires confirmation.');

// Criterion 2 & 3: retry -> sales_closed hides retry notice; concurrent retry clicks share one in-flight read
const interruptedThenClosed=fixture({statusFailures:1});
await flush();
assert.equal(interruptedThenClosed.nodes.purchaseAvailabilityRetry.hidden,false);
interruptedThenClosed.state.status=503;
await interruptedThenClosed.nodes.retryPurchaseAvailability.trigger('click');
await flush();
assert.equal(interruptedThenClosed.nodes.purchaseAccess.hidden,true);
assert.equal(interruptedThenClosed.nodes.purchaseAvailabilityRetry.hidden,true,'sales_closed after retry must hide retry notice');
assert.equal(interruptedThenClosed.state.posts.length,0);

const concurrentRetry=fixture({statusFailures:1});
await flush();
const readsAtFailure=concurrentRetry.state.statusReads;
await Promise.all([
 concurrentRetry.nodes.retryPurchaseAvailability.trigger('click'),
 concurrentRetry.nodes.retryPurchaseAvailability.trigger('click'),
 concurrentRetry.nodes.retryPurchaseAvailability.trigger('click')
]);
await flush();
assert.equal(concurrentRetry.state.statusReads,readsAtFailure+1,'repeated retry clicks while in flight must share one read');
assert.equal(concurrentRetry.nodes.purchaseAvailabilityRetry.hidden,true);
assert.equal(concurrentRetry.nodes.purchaseAccess.hidden,false);
assert.equal(concurrentRetry.nodes.purchaseBegin.disabled,true);
assert.equal(concurrentRetry.state.posts.length,0);
console.log('PASS: sales_closed hides retry prompt and concurrent retry clicks share one read-only status check.');
