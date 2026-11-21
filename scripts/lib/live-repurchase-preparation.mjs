// OFFLINE preparation. Official checkout-session guide reviewed 2026-11-21:
// https://docs.dodopayments.com/developer-resources/checkout-session
// Links are single-use, default expiry 24h. Do not infer from order age alone.
import {ACCESS_DURATION_MS} from '../../worker/access.mjs';
export function createPreparedPreviousPurchaseReview({provider,findPaidAt,now=()=>Date.now()}){
 if(provider?.identity?.mode!=='live'||typeof provider.inspectCheckout!=='function'||typeof findPaidAt!=='function')throw Error('Verified provider/session and payment history readers required');
 return async(orders,owner)=>{
  if(!Array.isArray(orders)||!owner)return false;
  for(const order of orders){
   if(order.owner!==owner||order.mode!=='live'||order.state!=='checkout_ready'||!order.paymentId)return false;
   const session=await provider.inspectCheckout(order);
   if(session.paymentId!==order.paymentId||session.paymentStatus!=='succeeded')return false;
   const evidence=await provider.inspectRefundEvidence(order.paymentId,order);
   const p=evidence.provider;
   if(p.status!=='succeeded'||p.refunded||p.refundPending||evidence.payment.disputes.length)return false;
   const start=Date.parse(await findPaidAt(order.paymentId,owner)),created=Date.parse(session.createdAt),paymentCreated=Date.parse(evidence.payment.created_at),current=now();
   if(!Number.isFinite(start)||!Number.isFinite(created)||!Number.isFinite(current)||!Number.isFinite(paymentCreated)||created>start||start<paymentCreated||
     current<start+ACCESS_DURATION_MS||current<created+24*60*60*1000+5*60*1000)return false;
  }
  return true;
 };
}
