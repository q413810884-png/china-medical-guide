// PREPARATION ONLY: candidate build remains closed; hosted activation not approved.
import {createInformationOrderStore} from '../../worker/information-orders.mjs';
import {reviewUnpaidCheckouts} from './live-unpaid-checkouts.mjs';
export function createPreparedLiveCheckoutCoordinator({DB,provider,entitlementForOwner,reviewPreviousPayments=async()=>false,now=Date.now}) {
 if(provider?.identity?.mode!=='live'||typeof entitlementForOwner!=='function')throw Error('Approved live provider and verified access reader required');
 const store=createInformationOrderStore(DB,{mode:'live'});
 const stop=(code,message)=>Object.assign(Error(message),{status:409,code});
 return {store,async begin({owner,requestId}){
  const orders=await store.listForOwner(owner),entitlement=await entitlementForOwner(owner);
  if(!entitlement||typeof entitlement.active!=='boolean')throw Error('Access must be verified before creating a checkout');
  if(entitlement.active)throw stop('access_already_active','Access is active; use it instead of reopening a payment link');
  const existing=orders.find(order=>order.requestId===requestId);
  if(existing&&existing.state!=='created'){
   if(existing.state==='checkout_ready'){
    const review=await reviewUnpaidCheckouts({orders:[existing],provider,now});
    if(review.expired.length)throw stop('checkout_expired_new_request_required','This checkout expired. Confirm the terms to start a new request.');
    return {order:existing,reused:true};
   }
   return {order:existing,pending:existing.state==='checkout_creating',reviewRequired:existing.state==='needs_review'};
  }
  const {expired,blockingOrderId}=await reviewUnpaidCheckouts({orders,provider,now,skipRequestId:requestId});
  if(blockingOrderId)throw stop('checkout_requires_review','Use or review the existing access/order before another checkout');
  // The caller must reread the bound session/payment and original paid history.
  // Missing review stays closed; never infer safety from local order age.
  const previous=orders.filter(o=>o.requestId!==requestId&&o.paymentId);
  if(previous.length&&await reviewPreviousPayments(previous,owner)!==true)throw stop('prior_payment_requires_review','Previous payment/session closure needs verified review');
  const order=await store.create({owner,requestId,providerProductId:provider.identity.providerProductId,providerBrandId:provider.identity.providerBrandId,expired});
  if(order.state==='checkout_ready')return {order,reused:true};
  if(order.state==='needs_review')return {order,reviewRequired:true};
  const claim=await store.claimCheckout(order.orderId,owner,undefined,expired);
  if(!claim.claimed&&claim.order?.state==='created')throw stop('checkout_requires_review','The previous checkout changed. Verify the saved payment before trying again.');
  if(!claim.claimed)return {order:claim.order,pending:claim.order?.state==='checkout_creating',reused:claim.order?.state==='checkout_ready'};
  let stage='provider';
  try{
   const checkout=await provider.createClaimedCheckout(claim.order);stage='persistence';
   return {order:await store.attachCheckout({id:order.orderId,owner,...checkout}),reused:false};
  }catch(error){
   if(stage==='provider'&&error.checkoutNotAttempted===true){const released=await store.releasePreflightClaim(order.orderId,owner);if(released.changed)throw Object.assign(Error('Provider preflight failed before POST; resume this same saved request'),{status:503,code:'checkout_not_attempted'});}
   await store.requireReview(order.orderId,owner);
   throw Object.assign(Error('Checkout outcome uncertain; inspect the saved order before retrying'),{status:503,code:'checkout_requires_review'});
  }
 }};
}
