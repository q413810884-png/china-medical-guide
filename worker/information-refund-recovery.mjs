// Shared recovery policy. TEST callers remain default and separately gated.
// Recovery records are server/operator-owned evidence, never browser input.
import {inspectInformationDodoPayment} from './dodo-provider.mjs';
import {evaluateAccess, ACCESS_DURATION_MS} from './access.mjs';
async function recoveryDigest(value){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)));return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');}
const bound=(events,owner,paymentId)=>events.filter(e=>e.owner===owner&&e.paymentId===paymentId&&e.product==='all-information-seven-days').sort((a,b)=>String(a.eventId).localeCompare(String(b.eventId)));
export function informationRecoverySnapshot(events,owner,paymentId){
 const rows=bound(events,owner,paymentId),paid=rows.filter(e=>e.status==='paid').map(e=>Date.parse(e.paidAt));
 // Duplicate old success notifications must not invalidate or extend a recovery.
 return JSON.stringify({start:paid.length?Math.min(...paid):null,events:rows.filter(e=>e.status!=='paid').map(e=>[e.eventId,e.paymentId,e.owner,e.product,e.status,e.paidAt,e.refundId??null])});
}
const reference=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{1,164}$/.test(value);
export async function prepareInformationRefundRecovery({order,events,paymentId,env,fetcher,now=Date.now()}) {
 if(typeof fetcher!=='function')throw Error('Explicit isolated provider transport required');
 if(!Array.isArray(events)||!Number.isFinite(now))throw Error('Invalid local recovery input');
 let payment;
 // Capture exactly the same response that the existing complete order/payment
 // validator reads. No second, potentially different provider snapshot is used.
 const capture=async(url,options)=>{
  const response=await fetcher(url,options),text=await response.text();
  if(new TextEncoder().encode(text).length>1048576)throw Error('Provider response too large');
  if(response.ok&&response.headers.get('content-type')?.includes('application/json'))payment=JSON.parse(text);
  return new Response(text,{status:response.status,headers:response.headers});
 };
 const provider=await inspectInformationDodoPayment({order,paymentId,env,fetcher:capture});
 return prepareVerifiedInformationRefundRecovery({order,events,paymentId,provider,payment,now});
}

// Internal only: caller must verify provider snapshot against the saved order.
export async function prepareVerifiedInformationRefundRecovery({order,events,paymentId,provider,payment,now=Date.now(),mode='test'}) {
 if(!['test','live'].includes(mode)||order?.mode!==mode||order.paymentId!==paymentId||!Array.isArray(events)||!Number.isFinite(now))throw Error('Invalid recovery namespace or payment binding');
 const recoveryMode=mode==='test'?'TEST_REFUND_RECOVERY_V1':'LIVE_REFUND_RECOVERY_V1';
 const manual=reason=>({mode:recoveryMode,outcome:'manual_review',reason,writesPerformed:false});
 if(provider.status!=='succeeded'||provider.refunded||provider.refundPending||!provider.refundFailed||payment.disputes.length)return manual('Payment/refund/dispute conditions do not permit recovery');
 const records=bound(events,order.owner,paymentId),paid=records.filter(e=>e.status==='paid'),pending=records.filter(e=>e.status==='refund_pending');
 if(!paid.length||!pending.length)return manual('Original success and identified pending-refund evidence required');
 if(records.some(e=>['refunded','access_revoked'].includes(e.status)))return manual('Permanent revocation cannot be undone');
 if(records.some(e=>!['paid','refund_pending','failed'].includes(e.status)))return manual('Unknown local state requires review');
 if(records.some(e=>!reference(e.eventId))||new Set(records.map(e=>e.eventId)).size!==records.length)return manual('Missing or duplicate event identities');
 if(!Number.isFinite(Date.parse(payment.created_at)))return manual('Payment creation time is invalid');
 const starts=paid.map(e=>Date.parse(e.paidAt));
 if(starts.some(t=>!Number.isFinite(t)||t<Date.parse(payment.created_at)||t>now))return manual('Original success time is invalid');
 const start=Math.min(...starts),expiresAt=new Date(start+ACCESS_DURATION_MS).toISOString();
 if(now>=start+ACCESS_DURATION_MS)return manual('Original access period ended; no fresh seven-day period');
 const refundIds=payment.refunds.map(r=>r.refund_id);
 if(refundIds.some(id=>!reference(id))||new Set(refundIds).size!==refundIds.length)return manual('Unambiguous provider refund identities required');
 const failed=new Set(payment.refunds.filter(r=>r.status==='failed').map(r=>r.refund_id));
 if(pending.some(e=>!reference(e.refundId)||!failed.has(e.refundId)))return manual('Every pending refund must match its own verified failed refund');
 const snapshot=informationRecoverySnapshot(events,order.owner,paymentId);
 const identity={owner:order.owner,paymentId,orderId:order.orderId,snapshot};
 return {mode:recoveryMode,outcome:'restore_remaining',writesPerformed:false,recovery:{
  ...identity,id:mode+'_recovery_'+await recoveryDigest(identity),mode:recoveryMode,
  paidAt:new Date(start).toISOString(),expiresAt,verifiedAt:new Date(now).toISOString(),
  pendingEventIds:pending.map(e=>e.eventId).sort(),refundIds:[...new Set(pending.map(e=>e.refundId))].sort()
 }};
}

export function evaluateInformationRecoveredAccess(events,recoveries,owner,now=Date.now(),mode='test') {
 if(!['test','live'].includes(mode))throw Error('Invalid recovery namespace');
 const recoveryMode=mode==='test'?'TEST_REFUND_RECOVERY_V1':'LIVE_REFUND_RECOVERY_V1';
 const suppressed=new Set();
 for(const r of recoveries){
  if(r.mode!==recoveryMode||r.owner!==owner||!Array.isArray(r.pendingEventIds)||!r.pendingEventIds.length||!Number.isFinite(Date.parse(r.verifiedAt))||Date.parse(r.verifiedAt)>now)continue;
  const records=bound(events,owner,r.paymentId),starts=records.filter(e=>e.status==='paid').map(e=>Date.parse(e.paidAt));
  if(!starts.length||starts.some(t=>!Number.isFinite(t))||new Date(Math.min(...starts)).toISOString()!==r.paidAt||Date.parse(r.expiresAt)!==Math.min(...starts)+ACCESS_DURATION_MS||now>=Date.parse(r.expiresAt))continue;
  if(informationRecoverySnapshot(events,owner,r.paymentId)!==r.snapshot||records.some(e=>['refunded','access_revoked'].includes(e.status)))continue;
  const pending=records.filter(e=>e.status==='refund_pending');
  if(pending.length!==r.pendingEventIds.length||pending.some(e=>!r.pendingEventIds.includes(e.eventId)))continue;
  for(const e of pending)suppressed.add(e);
 }
 // Object identity avoids suppressing an event belonging to another payment.
 return evaluateAccess(events.filter(e=>!suppressed.has(e)),owner,now);
}
