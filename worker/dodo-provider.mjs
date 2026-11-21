// Server-only adapter. Explicit sandbox configuration required; test mode only.
// A valid notification is a trigger, never the authority for amount or payment state.
import {matchInformationPayment} from './payment-match.mjs';
const API_ORIGIN='https://test.dodopayments.com';
const identifier=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'[A-Za-z0-9_-]{1,160}$').test(value);
export function informationDodoTestConfig(env,{requireWebhook=true}={}) {
  if(env.DODO_INFORMATION_TEST_ENABLED!=='true'||env.DODO_INFORMATION_MODE!=='test')throw Error('Information payment sandbox is disabled');
  if(!/^dodo_test_[A-Za-z0-9._-]{16,}$/.test(env.DODO_INFORMATION_API_KEY||'')||
    !identifier(env.DODO_INFORMATION_PRODUCT_ID,'pdt_')||
    typeof env.DODO_INFORMATION_BUSINESS_ID!=='string'||!env.DODO_INFORMATION_BUSINESS_ID||
    typeof env.DODO_INFORMATION_BRAND_ID!=='string'||!env.DODO_INFORMATION_BRAND_ID||
    (requireWebhook&&!/^whsec_[A-Za-z0-9+/=]{16,}$/.test(env.DODO_INFORMATION_WEBHOOK_SECRET||'')))throw Error('Information payment sandbox configuration is incomplete');
  return {apiOrigin:API_ORIGIN,productId:env.DODO_INFORMATION_PRODUCT_ID,businessId:env.DODO_INFORMATION_BUSINESS_ID,brandId:env.DODO_INFORMATION_BRAND_ID,mode:'test'};
}
export async function verifyInformationDodoWebhook(raw,headers,secret,now=Date.now()) {
  if(typeof raw!=='string'||new TextEncoder().encode(raw).length>262144)throw Error('Invalid webhook body');
  const id=headers.get('webhook-id')||'',stamp=headers.get('webhook-timestamp')||'',signatures=headers.get('webhook-signature')||'';
  if(!/^[A-Za-z0-9_-]{1,200}$/.test(id)||!/^\d{9,11}$/.test(stamp)||!Number.isFinite(now)||Math.abs(now/1000-Number(stamp))>300||signatures.length>4096)throw Error('Invalid or stale webhook headers');
  if(!/^whsec_[A-Za-z0-9+/=]{16,}$/.test(secret||''))throw Error('Invalid webhook signing key');
  let bytes;try{bytes=Uint8Array.from(atob(secret.slice(6)),c=>c.charCodeAt(0));}catch{throw Error('Invalid webhook signing key');}
  if(bytes.length<16)throw Error('Invalid webhook signing key');
  const key=await crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-256'},false,['verify']);
  const message=new TextEncoder().encode(id+'.'+stamp+'.'+raw);
  let verified=false;
  for(const part of signatures.split(' ')) {
    const split=part.indexOf(',');if(part.slice(0,split)!=='v1')continue;
    let signature;try{signature=Uint8Array.from(atob(part.slice(split+1)),c=>c.charCodeAt(0));}catch{continue;}
    if(signature.length===32&&await crypto.subtle.verify('HMAC',key,signature,message))verified=true;
  }
  if(!verified)throw Error('Invalid webhook signature');
  let event;try{event=JSON.parse(raw);}catch{throw Error('Invalid webhook JSON');}
  if(!event||typeof event!=='object'||Array.isArray(event)||typeof event.type!=='string'||!event.data||typeof event.data!=='object'||Array.isArray(event.data))throw Error('Invalid webhook event');
  return {...event,webhookId:id};
}
// Read a saved checkout only to discover a reference. Never grant from session status.
export async function inspectInformationDodoCheckout({order,env,fetcher=fetch}) {
  const config=informationDodoTestConfig(env,{requireWebhook:false});
  if(!order||order.mode!=='test'||order.product!=='all-information-seven-days'||order.providerProductId!==config.productId||order.providerBrandId!==config.brandId||!identifier(order.checkoutId,'cks_'))throw Error('Stored checkout reference mismatch');
  const response=await fetcher(API_ORIGIN+'/checkouts/'+encodeURIComponent(order.checkoutId),{method:'GET',redirect:'manual',headers:{Authorization:'Bearer '+env.DODO_INFORMATION_API_KEY,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
  if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('Checkout provider read failed');
  const text=await response.text();if(new TextEncoder().encode(text).length>1048576)throw Error('Checkout provider response too large');
  let data;try{data=JSON.parse(text);}catch{throw Error('Invalid checkout provider response');}
  if(!data||typeof data!=='object'||!Object.hasOwn(data,'payment_id')||(data.payment_id!==null&&!identifier(data.payment_id,'pay_')))throw Error('Invalid checkout provider response');
  if(data.id!==order.checkoutId)throw Error('Checkout does not match saved session');
  return {checkoutId:order.checkoutId,paymentId:data.payment_id};
}
async function readPayment(paymentId,env,fetcher) {
  if(!identifier(paymentId,'pay_'))throw Error('Invalid payment reference');
  const response=await fetcher(API_ORIGIN+'/payments/'+encodeURIComponent(paymentId),{
    method:'GET',redirect:'manual',headers:{Authorization:'Bearer '+env.DODO_INFORMATION_API_KEY,Accept:'application/json'},signal:AbortSignal.timeout(15000)
  });
  if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('Payment provider read failed');
  const text=await response.text();if(new TextEncoder().encode(text).length>1048576)throw Error('Payment provider response too large');
  let payment;try{payment=JSON.parse(text);}catch{throw Error('Invalid payment provider response');}
  if(!payment||payment.payment_id!==paymentId)throw Error('Unexpected payment provider response');
  return payment;
}
export function validateInformationDodoPayment(payment,order,config) {
  if(payment.business_id!==config.businessId||payment.brand_id!==config.brandId)throw Error('Payment business or brand mismatch');
  const metadata=payment.metadata||{};
  if(metadata.information_product!=='all-information-seven-days'||typeof metadata.order_id!=='string'||!metadata.order_id)throw Error('Payment is not a website information order');
  if(!order||order.orderId!==metadata.order_id||order.owner!==metadata.owner||order.providerProductId!==config.productId||order.mode!==config.mode||order.amountMinor!==500||order.currency!=='USD')throw Error('Stored information order mismatch');
  if(order.paymentId&&order.paymentId!==payment.payment_id)throw Error('Stored payment binding needs review');
  const cart=payment.product_cart;
  if(!Array.isArray(cart)||cart.length!==1||cart[0].product_id!==order.providerProductId||cart[0].quantity!==1||payment.checkout_session_id!==order.checkoutId||
    payment.subscription_id||!Array.isArray(payment.subscription_ids)||payment.subscription_ids.length||!Number.isSafeInteger(payment.total_amount)||
    (payment.tax!==null&&payment.tax!==undefined&&(!Number.isSafeInteger(payment.tax)||payment.tax<0))||payment.total_amount-(payment.tax??0)!==order.amountMinor||payment.currency!==order.currency)
    throw Error('Payment does not match checkout, product or amount');
  if(!Array.isArray(payment.refunds)||!Array.isArray(payment.disputes))throw Error('Payment refund/dispute state is incomplete');
  if((payment.refund_status!=null&&!['full','partial'].includes(payment.refund_status))||
    payment.refunds.some(r=>!r||!['succeeded','pending','review','failed'].includes(r.status)))throw Error('Unknown refund state requires review');
  const refunded=['full','partial'].includes(payment.refund_status)||payment.refunds.some(r=>r.status==='succeeded');
  const refundPending=payment.refunds.some(r=>['pending','review'].includes(r.status));
  const disputed=payment.disputes.some(d=>!['dispute_won','dispute_cancelled'].includes(d.dispute_status));
  return {refunded,refundPending,disputed};
}
// Account-bound review reuses the same provider/order validation as callbacks.
// It never creates a payment, changes a refund or writes access records.
export async function inspectInformationDodoPayment({paymentId,order,env,fetcher=fetch}) {
  const config=informationDodoTestConfig(env),payment=await readPayment(paymentId,env,fetcher);
  const state=validateInformationDodoPayment(payment,order,config);
  return {paymentId:payment.payment_id,status:payment.status,amountMinor:payment.total_amount,taxMinor:payment.tax??0,currency:payment.currency,
    ...state,refundFailed:payment.refunds.some(r=>r.status==='failed')};
}
export async function reconcileInformationDodoWebhook({raw,headers,env,loadOrder,findPaidAt,fetcher=fetch,now=Date.now()}) {
  const config=informationDodoTestConfig(env);
  const event=await verifyInformationDodoWebhook(raw,headers,env.DODO_INFORMATION_WEBHOOK_SECRET,now);
  if(event.business_id!==config.businessId)throw Error('Webhook business mismatch');
  if(!/^(payment|refund|dispute)\.[a-z_]+$/.test(event.type))return {ignored:true,eventId:event.webhookId};
  const payment=await readPayment(event.data.payment_id,env,fetcher);
  const metadata=payment.metadata||{};
  const order=await loadOrder(metadata.order_id);
  const {refunded,refundPending,disputed}=validateInformationDodoPayment(payment,order,config);
  const cart=payment.product_cart;
  if(!refunded&&!refundPending&&!disputed&&payment.status!=='succeeded')
    return {eventId:event.webhookId,paymentId:payment.payment_id,orderId:order.orderId,record:null};
  // Never use payment.created_at (creation, not successful payment) or a later
  // payment.updated_at/refund time as the start of a fresh seven-day period.
  let paidAt=await findPaidAt(payment.payment_id,order.owner);
  if(!paidAt&&event.type==='payment.succeeded')paidAt=event.timestamp;
  const start=Date.parse(paidAt),created=Date.parse(payment.created_at);
  if(!Number.isFinite(start)||!Number.isFinite(created)||start<created||start>now)
    return {eventId:event.webhookId,paymentId:payment.payment_id,reviewRequired:true,reason:'Verified original success time is not available; no access event produced.'};
  const record=matchInformationPayment({paymentId:payment.payment_id,orderId:order.orderId,owner:metadata.owner,providerProductId:cart[0].product_id,checkoutId:payment.checkout_session_id,amountMinor:payment.total_amount-(payment.tax??0),currency:payment.currency,mode:config.mode,recurring:false,status:payment.status,paidAt,refunded,refundPending,disputed},order);
  const pendingRefunds=payment.refunds.filter(r=>['pending','review'].includes(r.status));
  const candidateRefund=pendingRefunds.find(r=>r.refund_id===event.data.refund_id)||(pendingRefunds.length===1?pendingRefunds[0]:null);
  const refundId=typeof candidateRefund?.refund_id==='string'&&/^[A-Za-z0-9_-]{1,164}$/.test(candidateRefund.refund_id)?candidateRefund.refund_id:null;
  return {eventId:event.webhookId,paymentId:payment.payment_id,orderId:order.orderId,record,eventType:event.type,refundId};
}
