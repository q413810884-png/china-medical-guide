// Maintenance helper is source-only, NOT imported into the hosted Worker.
// Default is inspection only. No schedule or production cleanup calls this function.
export async function inspectOrPurgeExpiredReceipts(DB,now,{dryRun=true}={}){
 const cutoff=now.toISOString();if(dryRun)return DB.prepare('SELECT COUNT(*) AS n FROM deleted_test_requests WHERE expires_at <= ?').bind(cutoff).first();
 return DB.prepare('DELETE FROM deleted_test_requests WHERE expires_at <= ?').bind(cutoff).run();
}
