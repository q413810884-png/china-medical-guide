// Internal adapter. No public endpoint accepts payment state from a browser.
export function createAccessStore(DB) {
  return { async forOwner(owner) {
    const result = await DB.prepare('SELECT payment_id AS paymentId, owner, product, status, paid_at AS paidAt FROM information_access_events WHERE owner = ?').bind(owner).all();
    return result.results;
  }};
}

export async function saveVerifiedAccessEvent(DB,eventId,record){
 if(typeof eventId!=='string'||!eventId||eventId.length>200||!record||
 !['paid','refunded','refund_pending','access_revoked'].includes(record.status)||
 record.product!=='all-information-seven-days'||
 !['owner','paymentId'].every(key=>typeof record[key]==='string'&&record[key].length>0)||
 !Number.isFinite(Date.parse(record.paidAt)))throw Error('Invalid verified access event');
 const values=[eventId,record.paymentId,record.owner,record.product,record.status,new Date(record.paidAt).toISOString()];
 await DB.prepare('INSERT INTO information_access_events (event_id,payment_id,owner,product,status,paid_at) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM information_access_events WHERE payment_id = ? AND owner != ?) ON CONFLICT(event_id) DO NOTHING').bind(...values,record.paymentId,record.owner).run();
 const result=await DB.prepare('SELECT event_id,payment_id,owner,product,status,paid_at FROM information_access_events WHERE event_id = ?').bind(eventId).all();
 const row=result.results[0];
 if(!row||['event_id','payment_id','owner','product','status','paid_at'].some((key,index)=>row[key]!==values[index]))throw Error('Conflicting payment event; access record was not replaced');
 return {saved:true,eventId};
}
