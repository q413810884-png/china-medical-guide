// Checkout links are navigation only. Access comes from server-verified events.
(()=>{
 const panel=document.getElementById('purchaseAccess'),confirm=document.getElementById('purchaseConfirm'),begin=document.getElementById('purchaseBegin'),status=document.getElementById('purchaseStatus'),ordersView=document.getElementById('purchaseOrders');
 const retryNotice=document.getElementById('purchaseAvailabilityRetry'),retryAvailability=document.getElementById('retryPurchaseAvailability');
 const key='careatlas-information-purchase-request';
 const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
 let requestId=null,busy=false,allowed=false,blocked=true,orders=[],expiredOrders=new Set(),active=false,accessOpened=false,refreshInFlight=null;
 try{const saved=sessionStorage.getItem(key);if(uuid(saved))requestId=saved;}catch{}
 const request=async(path,body)=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{const response=await fetch('/api/information/'+path,{credentials:'same-origin',cache:'no-store',signal:controller.signal,...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
   if(!response.headers.get('content-type')?.includes('application/json'))throw Error('unverified');
   return {status:response.status,data:await response.json()};
  }finally{clearTimeout(timer);}
 };
 const update=()=>{ordersView.hidden=!allowed||busy;begin.disabled=busy||!allowed||blocked||active||!confirm.checked;confirm.disabled=busy||active;};
 const linkURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='checkout.dodopayments.com'&&!u.username&&!u.password&&!u.port&&!u.hash?u.href:null;}catch{return null;}};
 function render(reason){
  ordersView.replaceChildren();
  for(const order of orders){
   const article=document.createElement('article'),title=document.createElement('h3'),state=document.createElement('p');
   title.textContent='Order '+order.orderId;
   state.textContent='Checkout is not proof of payment.';
   if(order.state==='needs_review')state.textContent='Payment result needs operator review. Do not create another request.';
   if(order.paymentLinked)state.textContent='Payment reference saved. Check access before attempting another purchase.';
   else if(expiredOrders.has(order.orderId))state.textContent='This checkout expired without a reported payment.';
   article.append(title,state);
   const url=linkURL(order.checkoutURL);
   if(url&&!active&&!order.paymentLinked&&order.state==='checkout_ready'&&!expiredOrders.has(order.orderId)&&reason!=='saved_checkout_provider_payment_found'){
    const link=document.createElement('a');link.href=url;link.textContent='Continue to secure checkout';link.target='_blank';link.rel='noopener noreferrer';article.append(link);
   }
   ordersView.append(article);
  }
 }
 async function refresh(){
  if(refreshInFlight)return refreshInFlight;
  retryAvailability.disabled=true;
  refreshInFlight=refreshOnce();
  try{
   await refreshInFlight;
   retryNotice.hidden=true;
  }catch(error){
   retryNotice.hidden=false;
   throw error;
  }finally{
   retryAvailability.disabled=false;
   refreshInFlight=null;
  }
 }
 retryAvailability.addEventListener('click',async()=>{
  if(busy||retryAvailability.disabled)return;
  try{
   await refresh();
   if(!panel.hidden&&!confirm.disabled)confirm.focus();
   else document.getElementById('accessSignIn')?.focus();
  }catch{/* The recovery control remains available for another read. */}
 });
 async function refreshOnce(){
  allowed=false;blocked=true;update();
  const access=await request('status');
  if(access.status===503&&access.data.code==='sales_closed'){panel.hidden=true;document.getElementById('accessSalesStatus').textContent='New purchases are currently unavailable. Existing buyers can still check access. Review your existing order before trying again.';return;}
  if(access.status===401){panel.hidden=true;return;}
  const offer=access.data.offer,entitlement=access.data.entitlement;
  if(access.status!==200||access.data.purchaseAvailable!==true||offer?.product!=='all-information-seven-days'||offer.amountMinor!==500||offer.currency!=='USD'||offer.durationHours!==168||offer.autoRenew!==false||typeof entitlement?.active!=='boolean'||typeof access.data.canCreateCheckout!=='boolean')throw Error('unverified');
  const expired=access.data.expiredCheckoutOrderIds??[];
  if(!Array.isArray(expired)||expired.some(id=>!uuid(id)))throw Error('unverified');
  expiredOrders=new Set(expired);
  active=entitlement.active;
  if(!active)accessOpened=false;
  if(active&&(!Number.isFinite(Date.parse(entitlement.expiresAt))||Date.parse(entitlement.expiresAt)<=Date.now()))throw Error('unverified');
  const saved=await request('orders');
  if(saved.status!==200||!Array.isArray(saved.data.orders))throw Error('unverified');
  orders=saved.data.orders;
  if(orders.some(o=>!uuid(o.orderId)||!uuid(o.requestId)||!['created','checkout_creating','checkout_ready','needs_review'].includes(o.state)||typeof o.paymentLinked!=='boolean'))throw Error('unverified');
  panel.hidden=false;allowed=true;render(access.data.reason);
  document.getElementById('purchaseTerms').textContent='USD 5 plus applicable taxes shown by the payment provider, for 168 consecutive hours from verified successful payment. No automatic renewal.';
  document.getElementById('accessSalesStatus').textContent='One purchase provides seven days of access after server-verified successful payment. Use the same signed-in account.';
  const unresolved=orders.find(o=>(!o.paymentLinked||o.state!=='checkout_ready')&&!(o.state==='checkout_ready'&&!o.paymentLinked&&expiredOrders.has(o.orderId)));
  blocked=!!unresolved||access.data.canCreateCheckout!==true;
  if(unresolved?.state==='created'){
   requestId=unresolved.requestId;blocked=false;
   try{sessionStorage.setItem(key,requestId);}catch{}
  }else if(!unresolved&&!active){requestId=null;try{sessionStorage.removeItem(key);}catch{}}
  status.textContent=active?'Access is active. Check your access below; no new payment is needed.':unresolved?(unresolved.state==='created'?'Resume this saved request after confirming the terms. No checkout was sent yet.':'Use the saved checkout or contact support to review it. Do not create a second request.'):blocked?'Your previous payment needs verification before another purchase. Check access or contact support; do not pay again.':'Confirm the scope and terms to prepare checkout. This does not charge your card.';
  if(!active&&unresolved?.state==='checkout_ready'){
   if(access.data.reason==='saved_checkout_provider_payment_found')
    status.textContent='The payment provider found a payment reference for this checkout. Contact support to verify the result before paying again.';
   else if(access.data.reason==='saved_checkout_provider_payment_unreported')
    status.textContent='The provider has not reported a payment reference for this checkout. If your saved link cannot open, contact support to check the original request.';
  }
  update();
  const check=document.getElementById('checkAccess');
  if(active&&!accessOpened&&check&&!check.disabled){accessOpened=true;check.click();}
 }
 confirm.addEventListener('change',update);
 begin.addEventListener('click',async()=>{
  if(begin.disabled||busy)return;
  busy=true;update();
  if(!requestId){requestId=crypto.randomUUID();try{sessionStorage.setItem(key,requestId);}catch{}}
  try{
   const result=await request('checkouts',{requestId});
   await refresh();
   if(result.status!==200){status.textContent=result.data.code==='checkout_not_attempted'?'Checks failed before checkout was sent. Resume the same saved request after the issue is corrected.':'Checkout is not confirmed. Review your saved order; do not create another request or pay again to fix this.';return;}
   status.textContent='Checkout saved. Continue using the secure checkout link. Returning here does not itself confirm payment; use Check my access.';
  }catch{allowed=false;blocked=true;status.textContent='Connection or payment state could not be verified. Your request may be saved. Reload to inspect it; do not pay again to resolve this error.';}
  finally{busy=false;update();}
 });
 // Returning from a provider is navigation only. Poll server state, never URL claims.
 const isReturn=typeof location!=='undefined'&&new URL(location.href).searchParams.get('returned')==='1';
 let returnChecks=0,returnTimer=null;
 const canCheckReturn=()=>isReturn&&!active&&returnChecks<6&&document.visibilityState==='visible';
 function scheduleReturnCheck(){
  if(canCheckReturn()&&returnTimer===null)returnTimer=setTimeout(checkReturn,5000);
 }
 async function checkReturn(){
  returnTimer=null;
  if(!canCheckReturn())return;
  if(busy){scheduleReturnCheck();return;}
  returnChecks++;
  try{await refresh();}catch{allowed=false;blocked=true;update();}
  scheduleReturnCheck();
  if(!active&&returnChecks===6&&!panel.hidden)status.textContent='Payment has not been confirmed yet. Check your saved order or contact support; do not pay again. A return from checkout is not proof of payment.';
 }
 refresh().catch(()=>{
  allowed=false;blocked=true;update();
  if(!panel.hidden)status.textContent='Purchases are unavailable. Check your original order or contact support; do not pay again.';
 }).finally(scheduleReturnCheck);
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible')return;
  if(busy){scheduleReturnCheck();return;}
  return refresh().catch(()=>{
   allowed=false;blocked=true;update();
   status.textContent='Payment state could not be verified. Check your saved order before trying again.';
  }).finally(scheduleReturnCheck);
 });
})();
