// Scoped recovery evidence; TEST remains the default. No mutation or deletion of original access events.
import {evaluateInformationRecoveredAccess} from './information-refund-recovery.mjs';
export function createInformationRefundStore(DB,{mode='test'}={}){
 if(!['test','live'].includes(mode))throw Error('Unsupported refund namespace');
 const eventTable=mode==='test'?'information_test_access_events':'information_access_events',recoveryTable=mode==='test'?'information_test_refund_recoveries':'information_refund_recoveries',recoveryMode=mode==='test'?'TEST_REFUND_RECOVERY_V1':'LIVE_REFUND_RECOVERY_V1';
 const eventColumns="json_object('eventId',event_id,'paymentId',payment_id,'owner',owner,'product',product,'status',status,'paidAt',paid_at,'refundId',refund_id)";
 return {
  async forOwner(owner){
   // One SELECT supplies a consistent snapshot of events and recovery evidence.
   const rows=await DB.prepare(`SELECT (SELECT json_group_array(${eventColumns}) FROM ${eventTable} WHERE owner=?) AS events,(SELECT json_group_array(json(record_json)) FROM ${recoveryTable} WHERE owner=?) AS recoveries`).bind(owner,owner).all();
   return {events:JSON.parse(rows.results[0].events),recoveries:JSON.parse(rows.results[0].recoveries)};
  },
  async entitlement(owner,now,paymentId=null){const s=await this.forOwner(owner);return evaluateInformationRecoveredAccess(paymentId?s.events.filter(e=>e.paymentId===paymentId):s.events,paymentId?s.recoveries.filter(r=>r.paymentId===paymentId):s.recoveries,owner,now,mode);},
  async associateRefund(eventId,record,refundId){
   if(record.status!=='refund_pending'||!refundId)return;
   await DB.prepare(`UPDATE ${eventTable} SET refund_id=? WHERE event_id=? AND owner=? AND payment_id=? AND status=? AND (refund_id IS NULL OR refund_id=?)`).bind(refundId,eventId,record.owner,record.paymentId,'refund_pending',refundId).run();
   const rows=await DB.prepare(`SELECT refund_id FROM ${eventTable} WHERE event_id=? AND owner=? AND payment_id=?`).bind(eventId,record.owner,record.paymentId).all();
   if(rows.results[0]?.refund_id!==refundId)throw Error('Refund reference conflict; original event preserved');
  },
  async append(recovery,events){
   if(recovery?.mode!==recoveryMode||!Array.isArray(events))throw Error('Invalid scoped recovery');
   const expected=events.filter(e=>e.owner===recovery.owner&&e.paymentId===recovery.paymentId&&e.product==='all-information-seven-days').map(e=>[e.eventId,e.paymentId,e.owner,e.product,e.status,e.paidAt,e.refundId??null]);
   const encoded=JSON.stringify(expected);
   // Compare all source tuples INSIDE the write, not in a separate JS precheck.
   // Concurrent revocation/refund rows make this INSERT a no-op.
   const result=await DB.prepare(`INSERT INTO ${recoveryTable}(recovery_id,owner,payment_id,record_json)
    SELECT ?,?,?,? WHERE
    (SELECT COUNT(*) FROM ${eventTable} WHERE owner=? AND payment_id=? AND product='all-information-seven-days')=json_array_length(?)
    AND NOT EXISTS(SELECT 1 FROM ${eventTable} e WHERE e.owner=? AND e.payment_id=? AND e.product='all-information-seven-days'
     AND NOT EXISTS(SELECT 1 FROM json_each(?) j WHERE e.event_id=json_extract(j.value,'$[0]') AND e.payment_id=json_extract(j.value,'$[1]') AND e.owner=json_extract(j.value,'$[2]') AND e.product=json_extract(j.value,'$[3]') AND e.status=json_extract(j.value,'$[4]') AND e.paid_at=json_extract(j.value,'$[5]') AND e.refund_id IS json_extract(j.value,'$[6]')))
    ON CONFLICT(recovery_id) DO NOTHING`).bind(recovery.id,recovery.owner,recovery.paymentId,JSON.stringify(recovery),recovery.owner,recovery.paymentId,encoded,recovery.owner,recovery.paymentId,encoded).run();
   return {inserted:result.meta?.changes===1};
  }
 };
}
