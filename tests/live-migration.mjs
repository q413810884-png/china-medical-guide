// Exact generated proposal; temporary SQLite only, no hosted schema execution.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync(':memory:');
try{
 for(const name of fs.readdirSync('drizzle').filter(n=>/^000[0-5]_.*\.sql$/.test(n)).sort())db.exec(fs.readFileSync('drizzle/'+name,'utf8'));
 db.prepare('INSERT INTO demo_orders VALUES(?,?,?,?,?,?,?,?,?,?)').run('old','OWNER','pumch','unpaid','not_started',0,'2026-11-21',0,'old-key','{"synthetic":true}');
 db.prepare('INSERT INTO deleted_test_requests VALUES(?,?,?)').run('old-receipt','2026-11-21','2027-01-01');
 db.prepare('INSERT INTO information_test_checkout_orders VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run('old-test','OWNER','old-key','all-information-seven-days','test','pdt_TEST','brand_TEST',500,'USD','created',null,null,null,'2026-11-21','2026-11-21');
 db.prepare('INSERT INTO information_test_access_events VALUES(?,?,?,?,?,?,?)').run('old-event','pay_TEST','OWNER','all-information-seven-days','paid','2026-11-21',null);
 const recovery={mode:'TEST_REFUND_RECOVERY_V1',id:'old-recovery',owner:'OWNER',paymentId:'pay_TEST'};
 db.prepare('INSERT INTO information_test_refund_recoveries VALUES(?,?,?,?)').run(recovery.id,recovery.owner,recovery.paymentId,JSON.stringify(recovery));
 const names=['demo_orders','deleted_test_requests','information_test_checkout_orders','information_test_access_events','information_test_refund_recoveries'];
 const snapshot=()=>names.map(name=>({name,rows:db.prepare('SELECT * FROM '+name).all(),schema:db.prepare("SELECT name,sql FROM sqlite_master WHERE tbl_name=? ORDER BY name").all(name)}));
 const before=snapshot(),sql=fs.readFileSync('drizzle/0006_eager_mimic.sql','utf8');
 assert.doesNotMatch(sql,/\b(DROP|ALTER|DELETE|UPDATE|INSERT|REPLACE)\b/i);
 db.exec('BEGIN');assert.throws(()=>db.exec(sql+'; INVALID SQL'));db.exec('ROLLBACK');assert.deepEqual(snapshot(),before);
 assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='information_checkout_orders'").get().n,0);
 db.exec(sql);assert.deepEqual(snapshot(),before);
 const newNames=['information_checkout_orders','information_access_events','information_refund_recoveries'];
 for(const name of newNames)assert.equal(db.prepare('SELECT COUNT(*) AS n FROM '+name).get().n,0);
 const row=['new-live','OWNER','old-key','all-information-seven-days','live','pdt_LIVE','brand_LIVE',500,'USD','created',null,null,null,'2026-11-21','2026-11-21'];
 const insert=db.prepare('INSERT INTO information_checkout_orders VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');insert.run(...row);
 for(const [index,value] of [[4,'test'],[7,590],[8,'EUR'],[9,'checkout_ready'],[3,'other-product']]){const bad=[...row];bad[0]=crypto.randomUUID();bad[2]=crypto.randomUUID();bad[index]=value;assert.throws(()=>insert.run(...bad),/CHECK/);}
 const duplicate=[...row];duplicate[0]='another-id';assert.throws(()=>insert.run(...duplicate),/UNIQUE/);
 for(const json of ['{}','not-json',JSON.stringify({...recovery,mode:'TEST_REFUND_RECOVERY_V1'})])assert.throws(()=>db.prepare('INSERT INTO information_refund_recoveries VALUES(?,?,?,?)').run(recovery.id,recovery.owner,recovery.paymentId,json));
 assert.deepEqual(snapshot(),before);
 console.log(JSON.stringify({result:'PASS',scope:'LOCAL exact generated 0006 migration + SQLite',verified:['three new empty LIVE tables','all five existing table rows/schema/indexes preserved','failed transaction rolls back','TEST mode/wrong price/currency/product/binding rejected','duplicate order request rejected','TEST recovery JSON rejected in LIVE table'],notProven:['hosted D1 migration','production rollout','real payment']}));
}finally{db.close();}
