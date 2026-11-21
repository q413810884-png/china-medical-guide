import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';import assert from 'node:assert/strict';
import {saveVerifiedAccessEvent,createAccessStore} from '../worker/access-store.mjs';
import {evaluateAccess} from '../worker/access.mjs';
import os from 'node:os';import path from 'node:path';
const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'careatlas-events-')),filename=path.join(temporary,'events.sqlite');
let db=new DatabaseSync(filename);
try{
 db.exec(fs.readFileSync('db/information-access.sql','utf8'));
 const adapter={prepare(sql){
  return {bind(...args){
   return {async all(){return {results:db.prepare(sql).all(...args)}},async run(){return db.prepare(sql).run(...args)}};
  }};
 }};
 const paid={paymentId:'p',owner:'a',product:'all-information-seven-days',status:'paid',paidAt:'2026-11-20T00:00:00Z'};
 await Promise.all([saveVerifiedAccessEvent(adapter,'event1',paid),saveVerifiedAccessEvent(adapter,'event1',paid)]);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM information_access_events').get().n,1);
 await assert.rejects(()=>saveVerifiedAccessEvent(adapter,'event1',{...paid,owner:'other'}),/Conflicting/);
 await assert.rejects(()=>saveVerifiedAccessEvent(adapter,'different-event',{...paid,owner:'other'}),/Conflicting/);
 assert.equal(db.prepare("SELECT COUNT(*) AS n FROM information_access_events WHERE owner='other'").get().n,0);
 const store=createAccessStore(adapter),now=Date.parse('2026-11-20T01:00:00Z');
 assert.equal(evaluateAccess(await store.forOwner('a'),'a',now).active,true);
 await saveVerifiedAccessEvent(adapter,'dispute1',{...paid,status:'access_revoked'});
 await saveVerifiedAccessEvent(adapter,'late-paid',paid);
 db.close();db=new DatabaseSync(filename);
 assert.equal(evaluateAccess(await store.forOwner('a'),'a',now).active,false);
 assert.equal((await store.forOwner('other')).length,0);
 console.log('PASS: disk SQLite event persistence after reopen, duplicate retries, cross-owner/conflicting payload rejection and no resurrection after dispute. No provider webhook.');
}finally{db.close();fs.rmSync(temporary,{recursive:true})}
