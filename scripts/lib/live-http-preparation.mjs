// PREPARATION ONLY: candidate build remains closed; hosted activation not approved.
// resolveOwner must come from a verified server-side session integration.
// No caller-controlled owner/header/body is treated as authentication here.
import {createAccessStore} from '../../worker/access-store.mjs';
import {createPreparedPreviousPurchaseReview} from './live-repurchase-preparation.mjs';
import {createPreparedLiveDelivery} from './live-delivery-preparation.mjs';
import {createPreparedLiveCheckoutCoordinator} from './live-checkout-preparation.mjs';
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
async function text(request,max){
 if(Number(request.headers.get('content-length'))>max)throw Object.assign(Error('Request too large'),{status:413});
 const reader=request.body?.getReader();if(!reader)return '';
 const parts=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Object.assign(Error('Request too large'),{status:413});}parts.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length;}return new TextDecoder().decode(bytes);
}
export function createPreparedLiveHTTP({DB,provider,readInformation,resolveOwner,origin,now}){
 if(typeof resolveOwner!=='function'||new URL(origin).origin!==origin||new URL(origin).protocol!=='https:')throw Error('Verified session resolver and fixed HTTPS origin required');
 const delivery=createPreparedLiveDelivery({DB,provider,readInformation,now});
 const history=createAccessStore(DB);
 const reviewPreviousPayments=createPreparedPreviousPurchaseReview({provider,findPaidAt:(id,owner)=>history.paidAtForPayment(id,owner),now});
 const checkout=createPreparedLiveCheckoutCoordinator({DB,provider,entitlementForOwner:owner=>delivery.status(owner),reviewPreviousPayments});
 const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}});
 const view=o=>({orderId:o.orderId,requestId:o.requestId,state:o.state,createdAt:o.createdAt,checkoutURL:o.state==='checkout_ready'&&!o.paymentId?o.checkoutURL:null,paymentLinked:!!o.paymentId});
 return {async fetch(request){
  try{
   const url=new URL(request.url),path=url.pathname;
   if(url.origin!==origin)return json({error:'Unexpected origin'},400);
   const methods={'/api/information/webhook':'POST','/api/information/checkouts':'POST','/api/information/recover-refund':'POST','/api/information/orders':'GET','/api/information/status':'GET','/api/information/access':'GET'};
   if(!methods[path])return json({error:'Not found'},404);
   if(request.method!==methods[path])return json({error:'Method not allowed'},405);
   if(path==='/api/information/webhook'){
    const result=await delivery.receive({raw:await text(request,262144),headers:request.headers});
    return json(result,result.reviewRequired?409:200);
   }
   const owner=await resolveOwner(request);
   if(typeof owner!=='string'||!owner.trim())return json({error:'Sign in required'},401);
   if(request.method==='POST'){
    if(request.headers.get('origin')!==origin||request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return json({error:'Same-origin JSON required'},403);
    let body;try{body=JSON.parse(await text(request,1000));}catch(error){if(error.status)throw error;return json({error:'Invalid JSON'},400);}
    const key=path.endsWith('/checkouts')?'requestId':'orderId';
    if(!body||Array.isArray(body)||typeof body!=='object'||Object.keys(body).length!==1||!uuid(body[key]))return json({error:'Only the saved request/order identifier is accepted'},400);
    if(key==='orderId'){
     if(!await checkout.store.forOwner(body.orderId,owner))return json({error:'Order not found'},404);
     const result=await delivery.recoverRefund({owner,orderId:body.orderId});
     return json(result,result.outcome==='remaining_access_restored'?200:409);
    }
    const result=await checkout.begin({owner,requestId:body.requestId});
    return json({order:view(result.order),reused:!!result.reused,pending:!!result.pending,reviewRequired:!!result.reviewRequired},result.pending||result.reviewRequired?409:200);
   }
   if(path.endsWith('/orders'))return json({orders:(await checkout.store.listForOwner(owner)).map(view)});
   if(path.endsWith('/status')){
    const entitlement=await delivery.status(owner),orders=await checkout.store.listForOwner(owner);
    let canCreateCheckout=!entitlement.active,reason=entitlement.active?'access_already_active':null;
    const unresolved=orders.find(order=>order.state!=='checkout_ready'||!order.paymentId);
    if(canCreateCheckout&&unresolved){
     canCreateCheckout=false;
     reason='saved_checkout_requires_review_or_resume';
     if(unresolved.state==='checkout_ready'){
      try{
       const session=await provider.inspectCheckout(unresolved,{signal:AbortSignal.timeout(2500)});
       reason=session.paymentId?'saved_checkout_provider_payment_found':'saved_checkout_provider_payment_unreported';
      }catch{
       // A read failure preserves the existing checkout hold and guidance.
      }
     }
    }
    if(canCreateCheckout&&orders.some(o=>o.paymentId)){
     try{if(await reviewPreviousPayments(orders.filter(o=>o.paymentId),owner)!==true){canCreateCheckout=false;reason='prior_payment_requires_review';}}
     catch{canCreateCheckout=false;reason='prior_payment_verification_unavailable';}
    }
    return json({entitlement,purchaseAvailable:true,canCreateCheckout,reason,offer:{product:'all-information-seven-days',currency:'USD',amountMinor:500,durationHours:168,autoRenew:false}});
   }
   const result=await delivery.deliver(owner);return json(result,result.status);
  }catch(error){
   if(error.status&&[409,413,503].includes(error.status))return json({error:error.status===413?'Request too large':'Inspect saved order/access before retrying',...(error.code?{code:error.code}:{})},error.status);
   // Provider/DB/session errors fail closed without exposing credentials or PII.
   return json({error:'Payment or access could not be verified; inspect saved state before retrying'},503);
  }
 }};
}
