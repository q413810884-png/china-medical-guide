// Local-only fixture writer. Never accepts a database path or customer identity.
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
const action=process.argv[2];
const fixtureName=process.argv[3]||'default';
if(!/^[a-z0-9-]{1,40}$/.test(fixtureName))throw Error('Use a short synthetic fixture name');
if(!['paid','refunded'].includes(action))throw Error('Usage: node scripts/access-fixture.mjs paid|refunded');
const db=new DatabaseSync('.local-demo/test.sqlite');
try{
 db.exec(fs.readFileSync('db/information-access.sql','utf8'));
 const payment=fixtureName==='default'?'LOCAL-ACCESS-FIXTURE':'LOCAL-ACCESS-FIXTURE-'+fixtureName;
 if(action==='paid'){
  const existing=db.prepare('SELECT event_id FROM information_access_events WHERE payment_id=?').get(payment);
  if(existing)throw Error('Fixture already exists; no reset or renewal performed.');
 }
 const prior=db.prepare("SELECT paid_at FROM information_access_events WHERE payment_id=? AND status='paid'").get(payment);
 if(action==='refunded'&&!prior)throw Error('Create the paid fixture first');
 db.prepare('INSERT OR IGNORE INTO information_access_events VALUES (?, ?, ?, ?, ?, ?)').run(payment+'-'+action,payment,'LOCAL-TEST-IDENTITY','all-information-seven-days',action,prior?.paid_at||new Date().toISOString());
 console.log('LOCAL SYNTHETIC FIXTURE: '+action+'. No payment provider contacted.');
}finally{db.close()}
