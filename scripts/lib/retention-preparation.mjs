// Pure scheduling only. No database, mailbox, deletion or provider access.
const timestamp=value=>{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value))return NaN;
 const n=Date.parse(value);return Number.isFinite(n)&&new Date(n).toISOString()===value.replace(/(?<=:\d{2})Z$/,'.000Z')?n:NaN;
};
function addMonths(time,months){
 const d=new Date(time),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months);
 const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d.toISOString();
}
export function prepareRetention({kind,accessEndedAt=null,refundResolvedAt=null,disputeResolvedAt=null,closedAt=null,reviewVerified=false,refundPending=null,disputePending=null,legalHold=null},now=Date.now()){
 const blocked=reason=>({eligible:false,deleteAfter:null,reason,automaticDeletion:false});
 if(!Number.isFinite(now)||!['website-order','support-email'].includes(kind))throw Error('Invalid retention input');
 if(reviewVerified!==true||legalHold!==false)return blocked('verified_review_and_hold_clearance_required');
 if(kind==='website-order'&&(refundPending!==false||disputePending!==false))return blocked('unresolved_or_unknown_payment_state');
 const required=kind==='website-order'?accessEndedAt:closedAt;
 if(!Number.isFinite(timestamp(required)))return blocked('verified_closure_required');
 const values=kind==='website-order'?[accessEndedAt,refundResolvedAt,disputeResolvedAt]:[closedAt];
 if(values.some(v=>v!==null&&!Number.isFinite(timestamp(v))))return blocked('invalid_timestamp');
 const latest=Math.max(...values.filter(v=>v!==null).map(timestamp));
 if(latest>now)return blocked('period_or_case_not_finished');
 const deleteAfter=kind==='website-order'?addMonths(latest,24):new Date(latest+90*86400000).toISOString();
 return {eligible:now>=Date.parse(deleteAfter),deleteAfter,reason:now>=Date.parse(deleteAfter)?'due_for_scoped_deletion_review':'retention_period_not_finished',automaticDeletion:false};
}
