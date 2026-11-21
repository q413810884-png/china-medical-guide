import fs from 'node:fs';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync(':memory:');
try {
  // Keep auditing the original authorized migration, including after new ones exist.
  const files=fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')&&n<='0004_heavy_leopardon.sql').sort();
  const migration=files.at(-1);assert.equal(migration,'0004_heavy_leopardon.sql');
  for(const file of files.slice(0,-1))db.exec(fs.readFileSync('drizzle/'+file,'utf8'));
  db.prepare('INSERT INTO demo_orders (id,owner,hospital,payment,service,revision,created,archived,request_key,snapshot) VALUES (?,?,?,?,?,?,?,?,?,?)').run('BASELINE','SYNTHETIC','pumch','unpaid','not_started',0,'2026-11-20T00:00:00Z',0,'BASELINE-REQUEST','{"synthetic":true}');
  db.prepare('INSERT INTO deleted_test_requests VALUES (?,?,?)').run('BASELINE-FINGERPRINT','2026-11-20T00:00:00Z','2027-01-20T00:00:00Z');
  const originalRows={orders:db.prepare('SELECT * FROM demo_orders').all(),receipts:db.prepare('SELECT * FROM deleted_test_requests').all()};
  const originalSchema=db.prepare("SELECT name,sql FROM sqlite_master WHERE name IN ('demo_orders','deleted_test_requests','demo_order_owner_request') ORDER BY name").all();
  const sql=fs.readFileSync('drizzle/'+migration,'utf8');assert.doesNotMatch(sql,/\b(DROP|ALTER|DELETE|UPDATE|INSERT|REPLACE)\b/i);
  db.exec(sql);
  assert.deepEqual(db.prepare('SELECT * FROM demo_orders').all(),originalRows.orders);
  assert.deepEqual(db.prepare('SELECT * FROM deleted_test_requests').all(),originalRows.receipts);
  assert.deepEqual(db.prepare("SELECT name,sql FROM sqlite_master WHERE name IN ('demo_orders','deleted_test_requests','demo_order_owner_request') ORDER BY name").all(),originalSchema);
  for(const table of ['information_test_checkout_orders','information_test_access_events'])assert.equal(db.prepare('SELECT count(*) AS n FROM '+table).get().n,0);
  assert.throws(()=>db.prepare('INSERT INTO information_test_checkout_orders (id,owner,request_key,product,mode,provider_product_id,provider_brand_id,amount_minor,currency,state,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run('FAIL','SYNTHETIC','FAIL','all-information-seven-days','live','pdt_TEST','brand_TEST',500,'USD','created','2026-11-20','2026-11-20'),/CHECK/);
  console.log('PASS: generated additive migration creates only two sandbox tables/indices, preserves legacy rows/schema and rejects live-mode orders. In-memory SQLite only; hosted application must be verified separately.');
}finally{db.close();}
