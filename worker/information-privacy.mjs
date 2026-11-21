// Operator preparation only. No hosted endpoint or deletion authority.
// Caller must resolve/verify the account independently; never pass an unverified
// browser-supplied owner. Provider records and backups are outside this export.
export async function exportInformationRecords(DB,{owner,mode='test'}={}){
 if(typeof owner!=='string'||!owner.trim()||owner.length>200)throw Error('Verified account required');
 if(!['test','live'].includes(mode))throw Error('Invalid privacy namespace');
 const prefix=mode==='test'?'information_test':'information';
 const read=async(sql)=>{
  const result=await DB.prepare(sql).bind(owner).all();
  if(!Array.isArray(result.results))throw Error('Account export incomplete');
  return result.results;
 };
 const orders=await read(`SELECT id,product,mode,amount_minor,currency,state,checkout_id,payment_id,created_at,updated_at FROM ${prefix}_checkout_orders WHERE owner=? ORDER BY created_at,id`);
 const accessEvents=await read(`SELECT event_id,payment_id,product,status,paid_at,refund_id FROM ${prefix}_access_events WHERE owner=? ORDER BY paid_at,event_id`);
 // Never dump arbitrary record_json: internal snapshots may acquire new fields.
 const refundRecoveries=await read(`SELECT recovery_id,payment_id FROM ${prefix}_refund_recoveries WHERE owner=? ORDER BY recovery_id`);
 return {scope:'website account records only',mode,orders,accessEvents,refundRecoveries,
  excluded:['checkout URLs','internal request keys','other accounts','provider-held data','platform logs','mailbox messages','backups'],
  deletionPerformed:false};
}
