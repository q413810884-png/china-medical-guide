// LOCAL DEVELOPMENT ONLY. Never deployed. Synthetic identity, local SQLite, no hosted credentials.
import http from 'node:http';import fs from 'node:fs';import {DatabaseSync} from 'node:sqlite';import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['scripts/build-worker.mjs']);const builtHandler=(await import('../dist/server/index.js')).default;
const handler={fetch(request,env){return builtHandler.fetch(request,{...env,INFORMATION_PAYWALL:process.env.LOCAL_INFORMATION_PAYWALL==='1'?'enabled':undefined})}};
// Keep legacy fixtures intact; acceptance runs can explicitly select a new local
// database. Only a basename is accepted, so this cannot target a hosted database
// or an arbitrary file outside the ignored local development directory.
const databaseName=process.env.LOCAL_PREVIEW_DB_NAME||'test.sqlite';
if(!/^[A-Za-z0-9_-]+\.sqlite$/.test(databaseName))throw Error('LOCAL_PREVIEW_DB_NAME must be a local .sqlite basename');
fs.mkdirSync('.local-demo',{recursive:true});const sqlite=new DatabaseSync('.local-demo/'+databaseName);
sqlite.exec('BEGIN IMMEDIATE');
try{
 sqlite.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
 for(const name of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()){
  if(!sqlite.prepare('SELECT name FROM local_migrations WHERE name=?').get(name)){
   sqlite.exec(fs.readFileSync('drizzle/'+name,'utf8'));
   sqlite.prepare('INSERT INTO local_migrations VALUES (?)').run(name);
  }
 }
 sqlite.exec('COMMIT');
}catch(error){sqlite.exec('ROLLBACK');sqlite.close();throw new Error('Local preview migration failed; existing data was not reset. Use a new LOCAL_PREVIEW_DB_NAME for isolated acceptance.',{cause:error});}
const DB={async batch(statements){sqlite.exec('BEGIN');try{const result=statements.map(s=>s.syncRun());sqlite.exec('COMMIT');return result}catch(e){sqlite.exec('ROLLBACK');throw e}},prepare(sql){return {bind(...args){return {syncRun(){return {meta:{changes:sqlite.prepare(sql).run(...args).changes}}},async first(){return sqlite.prepare(sql).get(...args)||null},async all(){return {results:sqlite.prepare(sql).all(...args)}},async run(){return {meta:{changes:sqlite.prepare(sql).run(...args).changes}}}}}}}};
sqlite.exec(fs.readFileSync('db/information-access.sql','utf8'));
const server=http.createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);const headers=new Headers(req.headers);headers.delete('oai-authenticated-user-id');if(process.env.LOCAL_ACCESS_ANONYMOUS!=='1')headers.set('oai-authenticated-user-id','LOCAL-TEST-IDENTITY');const method=req.method;const response=await handler.fetch(new Request('http://'+req.headers.host+req.url,{method,headers,body:method==='GET'||method==='HEAD'?undefined:Buffer.concat(chunks)}),{DB,INFORMATION_ACCESS_DB:DB});res.writeHead(response.status,Object.fromEntries(response.headers));let body=await response.text();if(['/demo.html','/access.html'].includes(req.url.split('?')[0]))body=body.replace('<main', '<p style="background:#fff0ba;padding:12px">LOCAL TEST: synthetic identity and local SQLite, not hosted authentication/database.</p><main');res.end(body)}catch{res.writeHead(500);res.end('Local preview failed')}});server.listen(Number(process.env.PORT)||4173,'127.0.0.1');
