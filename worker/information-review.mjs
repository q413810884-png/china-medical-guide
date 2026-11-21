// Read-only reconciliation. Provider status never creates a fresh access period.
import {inspectInformationDodoPayment,inspectInformationDodoCheckout} from './dodo-provider.mjs';
import {evaluateAccess} from './access.mjs';
export async function reviewInformationTestPayment({order,paymentId,records,env,fetcher=fetch,now=Date.now(),entitlementForPayment}) {
  if(!order)throw Error('Owned test order required');
  const result={mode:'TEST ONLY',orderId:order.orderId,checkedAt:new Date(now).toISOString(),writesPerformed:false};
  if(order.state!=='checkout_ready'||!order.checkoutId)return {...result,outcome:'checkout_needs_review',action:'Inspect the provider checkout result before creating another request.'};
  paymentId=paymentId||order.paymentId;
  if(!paymentId){const checkout=await inspectInformationDodoCheckout({order,env,fetcher});paymentId=checkout.paymentId;if(!paymentId)return {...result,outcome:'checkout_payment_unavailable',action:'The saved checkout has no payment reference in this provider response. This does not prove cancellation, no charge or an expired link. Do not create another request; confirm the session with the provider dashboard.'};}
  const provider=await inspectInformationDodoPayment({paymentId,order,env,fetcher});
  const local=records.filter(r=>r.paymentId===paymentId&&r.owner===order.owner&&r.product===order.product);
  const entitlement=entitlementForPayment?await entitlementForPayment(paymentId):evaluateAccess(local,order.owner,now),hasPaid=local.some(r=>r.status==='paid');
  const hasRevocation=local.some(r=>['refunded','refund_pending','access_revoked'].includes(r.status));
  const snapshot={...result,provider,entitlement};
  if(provider.disputed)return {...snapshot,outcome:'dispute_review',action:'Review the dispute in the provider dashboard. Replay the relevant signed notification if local revocation is missing. Do not restore access automatically.'};
  if(provider.refunded)return {...snapshot,outcome:entitlement.active?'refund_callback_missing':'refund_reconciled',action:entitlement.active?'Replay this payment’s signed refund notification and confirm access is revoked.':'Access is closed. Test refund status does not prove real funds arrived.'};
  if(provider.refundPending)return {...snapshot,outcome:entitlement.active?'refund_callback_missing':'refund_pending',action:'Check the refund result and replay the signed notification if necessary. Do not promise a refund arrival date.'};
  if(provider.refundFailed&&hasRevocation&&entitlement.active)return {...snapshot,outcome:'refund_failure_remaining_access_restored',action:'The failed refund was verified and only the original access period remaining was restored. This is not a successful refund and does not restart seven days.'};
  if(provider.refundFailed&&hasRevocation)return {...snapshot,outcome:'refund_failed_manual_resolution',action:'Confirm the failed refund in the provider dashboard, then arrange an authorized refund retry or reviewed service compensation. Preserve the original payment time; never reset seven days or mark the customer refunded.'};
  if(hasRevocation)return {...snapshot,outcome:'revocation_requires_manual_review',action:'Review the stored revocation against provider evidence. An old paid status cannot automatically restore access.'};
  if(provider.status==='succeeded'&&!hasPaid)return {...snapshot,outcome:'success_callback_missing',action:'Replay the original signed payment.succeeded notification. Use its original success time, not this check time. Do not ask the customer to pay again.'};
  if(provider.status==='succeeded')return {...snapshot,outcome:entitlement.active?'payment_reconciled':'access_expired',action:entitlement.active?'Provider payment and local access agree.':'The original access period has ended. This check does not extend it.'};
  return {...snapshot,outcome:entitlement.active?'payment_state_mismatch':'payment_not_succeeded',action:'Check the provider payment state. Do not grant access or request another payment until the result is clear.'};
}
