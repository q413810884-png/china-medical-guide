// Internal adapter. No public endpoint accepts payment state from a browser.
function checkedAccessTable(table) {
 if(!['information_access_events','information_test_access_events'].includes(table))throw Error('Unsupported access-event namespace');
 return table;
}
export function createAccessStore(DB,table='information_access_events') {
  table=checkedAccessTable(table);
  return { async forOwner(owner) {
    const result = await DB.prepare(`SELECT payment_id AS paymentId, owner, product, status, paid_at AS paidAt FROM ${table} WHERE owner = ?`).bind(owner).all();
    return result.results;
  }, async paidAtForPayment(paymentId,owner) {
    if(typeof paymentId!=='string'||!paymentId||typeof owner!=='string'||!owner)throw Error('Payment and owner required');
    const result=await DB.prepare(`SELECT MIN(paid_at) AS paidAt FROM ${table} WHERE payment_id = ? AND owner = ?`).bind(paymentId,owner).all();
    return result.results[0]?.paidAt||null;
  }};
}

export async function saveVerifiedAccessEvent(DB,eventId,record,table='information_access_events'){
 table=checkedAccessTable(table);
 if(typeof eventId!=='string'||!eventId||eventId.length>200||!record||
 !['paid','refunded','refund_pending','access_revoked'].includes(record.status)||
 record.product!=='all-information-seven-days'||
 !['owner','paymentId'].every(key=>typeof record[key]==='string'&&record[key].length>0)||
 !Number.isFinite(Date.parse(record.paidAt)))throw Error('Invalid verified access event');
 const values=[eventId,record.paymentId,record.owner,record.product,record.status,new Date(record.paidAt).toISOString()];
 await DB.prepare(`INSERT INTO ${table} (event_id,payment_id,owner,product,status,paid_at) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM ${table} WHERE payment_id = ? AND owner != ?) ON CONFLICT(event_id) DO NOTHING`).bind(...values,record.paymentId,record.owner).run();
 const result=await DB.prepare(`SELECT event_id,payment_id,owner,product,status,paid_at FROM ${table} WHERE event_id = ?`).bind(eventId).all();
 const row=result.results[0];
 if(!row||['event_id','payment_id','owner','product','status','paid_at'].some((key,index)=>row[key]!==values[index]))throw Error('Conflicting payment event; access record was not replaced');
 return {saved:true,eventId};
}
