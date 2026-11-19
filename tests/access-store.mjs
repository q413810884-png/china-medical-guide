import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createAccessStore} from '../worker/access-store.mjs';
import {evaluateAccess} from '../worker/access.mjs';
import builtHandler from '../dist/server/index.js';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'careatlas-access-'));
const filename=path.join(dir,'access.sqlite');
let db=new DatabaseSync(filename);
try {
 db.exec(fs.readFileSync('db/information-access.sql','utf8'));
 const insert=db.prepare('INSERT INTO information_access_events VALUES (?, ?, ?, ?, ?, ?)');
 const values=['event1','payment1','a','all-information-seven-days','paid',new Date().toISOString()];
 insert.run(...values);assert.throws(()=>insert.run(...values));
 const adapter={prepare(sql){return {bind(...args){return {async all(){return {results:db.prepare(sql).all(...args)}}}}}}};
 const store=createAccessStore(adapter);
 const request=()=>new Request('https://test.site/api/access/information',{headers:{'oai-authenticated-user-id':'a'}});
 const environment={INFORMATION_ACCESS_DB:adapter};
 assert.equal((await builtHandler.fetch(request(),{})).status,503);
 const allowed=await builtHandler.fetch(request(),environment);
 assert.equal(allowed.status,200);
 assert.equal((await allowed.json()).hospitals.length,25);
 const protectedEnv={...environment,INFORMATION_PAYWALL:'enabled'};
 const landing=await builtHandler.fetch(new Request('https://test.site/'),protectedEnv);
 assert.equal(landing.status,200);const landingBody=await landing.text();
 assert.match(landingBody,/Seven-day information access/);assert.match(landingBody,/href="\/access.html"/);
 assert.doesNotMatch(landingBody,/src="\/app.js"/);assert.doesNotMatch(landingBody,/69156699/);
 const paths=['/app.js','/methodology.html','/journey.html','/preparation.html','/hainan.html','/records-outline.txt','/budget-outline.txt','/source-manifest.json','/hospitals/pumch'];
 const protectedRequest=path=>new Request('https://test.site'+path,{headers:{'oai-authenticated-user-id':'a'}});
 for(const path of paths){
  const response=await builtHandler.fetch(protectedRequest(path),protectedEnv);
  assert.equal(response.status,200,path);assert.equal(response.headers.get('Cache-Control'),'no-store',path);
  if(path==='/preparation.html'){
   const body=await response.text();assert.match(body,/pkuih.edu.cn\/en\/care\/referral.html/);
   assert.match(body,/does not accept medical records/);assert.doesNotMatch(body,/<form|<input|<textarea/i);
  }
 }
 assert.equal(evaluateAccess(await store.forOwner('a'),'a').active,true);
 assert.equal(evaluateAccess(await store.forOwner('b'),'b').active,false);
 insert.run('refund1','payment1','a',values[3],'refunded',values[5]);
 db.close();db=new DatabaseSync(filename);
 assert.equal(evaluateAccess(await createAccessStore(adapter).forOwner('a'),'a').active,false);
 assert.equal((await builtHandler.fetch(request(),environment)).status,403);
 for(const path of paths)assert.equal((await builtHandler.fetch(protectedRequest(path),protectedEnv)).status,403,path);
 const deniedPage=await builtHandler.fetch(protectedRequest('/hospitals/pumch'),protectedEnv);
 assert.match(await deniedPage.text(),/href="\/access.html"/);
 console.log('PASS: disk SQLite access schema, duplicate event rejection, owner isolation and refund revocation after database close/reopen. Hosted persistence not tested.');
} finally {db.close();fs.rmSync(dir,{recursive:true})}
