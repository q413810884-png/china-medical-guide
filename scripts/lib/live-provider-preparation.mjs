// PREPARATION ONLY: candidate build remains closed; hosted activation not approved.
// No default fetch: caller must provide transport. This is not a
// checkout order store, live launch switch, or evidence of merchant approval.
import {informationDodoCatalogMatches} from '../../worker/dodo-checkout.mjs';
import {validateInformationDodoPayment,verifyInformationDodoWebhook} from '../../worker/dodo-provider.mjs';
import {matchInformationPayment} from '../../worker/payment-match.mjs';
const liveAPI='https://live.dodopayments.com';
const reference=(v,prefix)=>typeof v==='string'&&new RegExp('^'+prefix+'[A-Za-z0-9_-]{1,160}$').test(v);
export function createPreparedLiveInformationProvider({env,offer,fetcher}) {
 if(typeof fetcher!=='function')throw Error('An explicit isolated transport is required');
 if(env.DODO_INFORMATION_LIVE_ENABLED!=='true'||env.DODO_INFORMATION_LIVE_MERCHANT_APPROVED!=='true'||
   offer?.liveSalesApproved!==true||offer.launchTermsApproved!==true||typeof offer.operatorDisplayName!=='string'||!offer.operatorDisplayName.trim()||
   typeof offer.supportEmail!=='string'||!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(offer.supportEmail)||offer.humanSupportOwnerConfirmed!==true)
  throw Error('Live commercial approval and operator configuration are incomplete');
 if(offer.product!=='all-information-seven-days'||offer.amountMinor!==500||offer.currency!=='USD'||offer.durationHours!==168||offer.autoRenew!==false)throw Error('Live offer differs from approved terms');
 if(!/^dodo_live_[A-Za-z0-9._-]{16,}$/.test(env.DODO_INFORMATION_LIVE_API_KEY||'')||
   !reference(env.DODO_INFORMATION_LIVE_PRODUCT_ID,'pdt_')||env.DODO_INFORMATION_LIVE_PRODUCT_ID===env.DODO_INFORMATION_PRODUCT_ID||
   !/^[A-Za-z0-9_-]{1,164}$/.test(env.DODO_INFORMATION_LIVE_BUSINESS_ID||'')||!/^[A-Za-z0-9_-]{1,164}$/.test(env.DODO_INFORMATION_LIVE_BRAND_ID||'')||
   !/^whsec_[A-Za-z0-9+/=]{16,}$/.test(env.DODO_INFORMATION_LIVE_WEBHOOK_SECRET||''))throw Error('Dedicated live credentials/configuration required');
 const cfg={mode:'live',productId:env.DODO_INFORMATION_LIVE_PRODUCT_ID,businessId:env.DODO_INFORMATION_LIVE_BUSINESS_ID,brandId:env.DODO_INFORMATION_LIVE_BRAND_ID};
 async function providerJSON(path,options={}){
  const response=await fetcher(liveAPI+path,{...options,redirect:'manual',headers:{Authorization:'Bearer '+env.DODO_INFORMATION_LIVE_API_KEY,Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{})},signal:options.signal??AbortSignal.timeout(15000)});
  if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('Live provider request could not be verified');
  const reader=response.body?.getReader();if(!reader)throw Error('Missing live provider response');
  const parts=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1048576){await reader.cancel();throw Error('Live provider response too large');}parts.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length;}
  try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw Error('Invalid live provider response');}
 }
 const validOrder=order=>order&&order.mode==='live'&&order.product===offer.product&&order.providerProductId===cfg.productId&&order.providerBrandId===cfg.brandId&&order.amountMinor===500&&order.currency==='USD'&&reference(order.orderId,'')&&typeof order.owner==='string'&&order.owner.length>0;
 const validSavedOrder=order=>validOrder(order)&&order.state==='checkout_ready'&&reference(order.checkoutId,'cks_');
 async function readValidated(paymentId,order){
  if(!reference(paymentId,'pay_')||!validSavedOrder(order))throw Error('Invalid saved live order');
  const payment=await providerJSON('/payments/'+encodeURIComponent(paymentId));
  if(payment?.payment_id!==paymentId)throw Error('Unexpected live payment reference');
  const flags=validateInformationDodoPayment(payment,order,cfg);
  return {payment,flags};
 }
 return {
  identity:Object.freeze({mode:'live',providerProductId:cfg.productId,providerBrandId:cfg.brandId}),
  async createClaimedCheckout(order){
   // The future caller must first acquire a durable, exclusive database claim.
   // This adapter does NOT provide durable idempotency or automatic retries.
   if(!validOrder(order)||order.state!=='checkout_creating'||order.checkoutId||order.paymentId)throw Error('Exclusive saved live checkout claim required');
   try{const product=await providerJSON('/products/'+encodeURIComponent(cfg.productId));if(!informationDodoCatalogMatches(product,cfg))throw Error('Live catalog mismatch');}
   catch{throw Object.assign(Error('Live catalog preflight failed; checkout POST not attempted'),{checkoutNotAttempted:true});}
   try{
    const data=await providerJSON('/checkouts',{method:'POST',body:JSON.stringify({product_cart:[{product_id:cfg.productId,quantity:1}],billing_currency:'USD',feature_flags:{allow_currency_selection:false,allow_discount_code:false,require_terms_acceptance:true},return_url:'https://careatlas-china-liyue.exquisitegem1.chatgpt.site/access.html?returned=1',metadata:{information_product:order.product,order_id:order.orderId,owner:order.owner}})});
    const u=new URL(data.checkout_url);
    if(!reference(data.session_id,'cks_')||u.protocol!=='https:'||u.hostname!=='checkout.dodopayments.com'||u.port||u.username||u.password||u.hash)throw Error('Invalid live checkout response');
    return {checkoutId:data.session_id,checkoutURL:u.href,mode:'live'};
   }catch{throw Object.assign(Error('Live checkout result uncertain; do not retry without persisted-state review'),{providerWriteMayHaveOccurred:true});}
  },
  async inspectPayment(paymentId,order){
   const {payment,flags}=await readValidated(paymentId,order);
   return {paymentId:payment.payment_id,status:payment.status,...flags,refundFailed:payment.refunds.some(r=>r.status==='failed')};
  },
  async inspectCheckout(order,{signal}={}){
   if(!validSavedOrder(order))throw Error('Saved live checkout required');
   const session=await providerJSON('/checkouts/'+encodeURIComponent(order.checkoutId),{signal});
   const paymentId=session?.payment_id??null,paymentStatus=session?.payment_status??null;
   if(session?.id!==order.checkoutId||!Number.isFinite(Date.parse(session.created_at))||
      !Object.hasOwn(session,'payment_id')||!Object.hasOwn(session,'payment_status')||
      (paymentId!==null&&!reference(paymentId,'pay_'))||
      (paymentStatus!==null&&typeof paymentStatus!=='string')||
      (paymentId===null&&(order.paymentId||paymentStatus!==null)))
    throw Error('Checkout session could not be matched');
   return {checkoutId:session.id,createdAt:session.created_at,paymentId,paymentStatus};
  },
  async inspectRefundEvidence(paymentId,order){
   const {payment,flags}=await readValidated(paymentId,order);
   // Sanitized authoritative snapshot for the internal recovery policy only.
   return {provider:{status:payment.status,...flags,refundFailed:payment.refunds.some(r=>r.status==='failed')},payment:{created_at:payment.created_at,refunds:payment.refunds.map(r=>({refund_id:r.refund_id,status:r.status})),disputes:payment.disputes.map(r=>({dispute_status:r.dispute_status}))}};
  },
  async reconcileWebhook({raw,headers,loadOrder,findPaidAt,now=Date.now()}){
   const event=await verifyInformationDodoWebhook(raw,headers,env.DODO_INFORMATION_LIVE_WEBHOOK_SECRET,now);
   if(event.business_id!==cfg.businessId)throw Error('Live webhook business mismatch');
   if(!/^(payment|refund|dispute)\.[a-z_]+$/.test(event.type))return {ignored:true,eventId:event.webhookId};
   if(!reference(event.data?.payment_id,'pay_'))throw Error('Invalid live payment reference');
   const payment=await providerJSON('/payments/'+encodeURIComponent(event.data.payment_id));
   if(payment?.payment_id!==event.data.payment_id)throw Error('Unexpected live payment reference');
   const order=await loadOrder(payment.metadata?.order_id);
   if(!validSavedOrder(order))throw Error('Invalid saved live order');
   const flags=validateInformationDodoPayment(payment,order,cfg);
   if(!flags.refunded&&!flags.refundPending&&!flags.disputed&&payment.status!=='succeeded')return {eventId:event.webhookId,record:null};
   let paidAt=await findPaidAt(payment.payment_id,order.owner);
   if(!paidAt&&event.type==='payment.succeeded')paidAt=event.timestamp;
   const start=Date.parse(paidAt),created=Date.parse(payment.created_at);
   if(!Number.isFinite(start)||!Number.isFinite(created)||start<created||start>now)return {eventId:event.webhookId,reviewRequired:true};
   const pending=payment.refunds.filter(r=>r.status==='pending');
   const refundId=pending.length===1&&reference(pending[0].refund_id,'')?pending[0].refund_id:null;
   return {eventId:event.webhookId,orderId:order.orderId,refundId,record:matchInformationPayment({paymentId:payment.payment_id,orderId:order.orderId,owner:order.owner,providerProductId:cfg.productId,checkoutId:order.checkoutId,amountMinor:payment.total_amount-(payment.tax??0),currency:payment.currency,mode:'live',recurring:false,status:payment.status,paidAt,...flags},order)};
  }
 };
}
