import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
const db=new DatabaseSync(':memory:');
try{
 const current=fs.readFileSync('db/information-access.sql','utf8');
 const legacy=current.replace(", 'access_revoked'",'');db.exec(legacy);
 const row=['event-old','payment-old','a','all-information-seven-days','paid','2026-11-20T00:00:00Z'];
 db.prepare('INSERT INTO information_access_events VALUES (?,?,?,?,?,?)').run(...row);
 assert.throws(()=>db.prepare('INSERT INTO information_access_events VALUES (?,?,?,?,?,?)').run('r',row[1],row[2],row[3],'access_revoked',row[5]));
 const before=db.prepare('SELECT * FROM information_access_events').all();
 db.exec('BEGIN');try{db.exec(fs.readFileSync('db/migrate-access-revocation.sql','utf8'));db.exec('COMMIT')}catch(error){db.exec('ROLLBACK');throw error;}
 assert.deepEqual(db.prepare('SELECT * FROM information_access_events').all(),before);
 db.prepare('INSERT INTO information_access_events VALUES (?,?,?,?,?,?)').run('r',row[1],row[2],row[3],'access_revoked',row[5]);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n,2);
 db.exec('BEGIN');assert.throws(()=>db.exec(fs.readFileSync('db/migrate-access-revocation.sql','utf8')+'INVALID SQL'));db.exec('ROLLBACK');
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n,2);
 assert(db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='information_access_owner'").get());
 console.log('PASS: legacy access migration preserves rows/index, enables revocation and rolls back failed migration. Temporary in-memory SQLite only; hosted migration NOT_RUN.');
}finally{db.close()}
