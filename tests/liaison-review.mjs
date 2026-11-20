import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {spawnSync} from 'node:child_process';
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'liaison-review-'));
const script = fileURLToPath(new URL('../scripts/liaison-review.mjs', import.meta.url));
const reviewFile = path.join(directory, 'review.json');
const reportFile = path.join(directory, 'delivery.txt');
const run = (...args) => spawnSync(process.execPath, [script, ...args], {encoding:'utf8'});
try {
  assert.equal(run('create','pkuph',reviewFile,'fees','availability','fees').status,0);
  const review = JSON.parse(fs.readFileSync(reviewFile,'utf8'));
  assert.equal(review.items.length,2);
  assert.notEqual(run('render',reviewFile,reportFile).status,0);
  assert(!fs.existsSync(reportFile));
  review.reviewedBy='synthetic-reviewer';
  review.reviewedUTC=new Date().toISOString().slice(0,10);
  Object.assign(review.items[0], {
    status:'answered',response:'Synthetic fee answer for workflow testing.',
    evidenceURL:review.hospital.source,evidenceCheckedUTC:review.reviewedUTC,
    limitations:'Synthetic answer; actual price applicability requires review.',nextStep:'Verify official fee scope.'
  });
  Object.assign(review.items[1], {
    status:'unavailable',response:'No appointment availability confirmed.',
    limitations:'No hospital contacted.',nextStep:'Obtain authorization before outreach.'
  });
  const save = () => fs.writeFileSync(reviewFile,JSON.stringify(review));
  save();
  assert.equal(run('render',reviewFile,reportFile).status,0);
  const delivered=fs.readFileSync(reportFile,'utf8');
  assert.match(delivered,/Status answered/);
  assert.match(delivered,/Status unavailable/);
  assert.match(delivered,/TEST DELIVERY/);
  assert.notEqual(run('render',reviewFile,reportFile).status,0);
  assert.equal(fs.readFileSync(reportFile,'utf8'),delivered);
  review.items[0].status='partial';review.items[0].evidenceURL='';save();
  assert.notEqual(run('render',reviewFile,path.join(directory,'partial-no-source.txt')).status,0);
  review.items[0].evidenceURL=review.hospital.source;save();
  assert.equal(run('render',reviewFile,path.join(directory,'partial.txt')).status,0);
  assert.match(fs.readFileSync(path.join(directory,'partial.txt'),'utf8'),/Status partial/);
  review.items[0].evidenceCheckedUTC='2999-01-01';save();
  assert.notEqual(run('render',reviewFile,path.join(directory,'future.txt')).status,0);
  review.items[0].evidenceCheckedUTC=review.reviewedUTC;
  review.hospital.price='changed';save();
  assert.notEqual(run('render',reviewFile,path.join(directory,'changed.txt')).status,0);
  // Connect the operator workflow to a real local SQLite order and its state.
  fs.mkdirSync(path.join(directory,'.local-demo'));
  const db = new DatabaseSync(path.join(directory,'.local-demo/test.sqlite'));
  db.exec('CREATE TABLE local_migrations (name TEXT PRIMARY KEY)');
  const migrations = fileURLToPath(new URL('../drizzle/',import.meta.url));
  for (const name of fs.readdirSync(migrations).filter(name=>name.endsWith('.sql')).sort()) {
    db.exec(fs.readFileSync(path.join(migrations,name),'utf8'));
  }
  // Recover the preserved original snapshot from a fresh intake.
  const cleanFile=path.join(directory,'clean.json');
  assert.equal(run('create','pkuph',cleanFile,'fees').status,0);
  const clean=JSON.parse(fs.readFileSync(cleanFile,'utf8'));
  db.prepare('INSERT INTO demo_orders (id,owner,hospital,payment,service,revision,created,snapshot) VALUES (?,?,?,?,?,?,?,?)')
    .run('linked-order','LOCAL-TEST-IDENTITY','pkuph','unpaid','not_started',0,new Date().toISOString(),JSON.stringify(clean.hospital));
  const linkedFile=path.join(directory,'linked.json');
  const localRun=(...args)=>spawnSync(process.execPath,[script,...args],{cwd:directory,encoding:'utf8'});
  assert.equal(localRun('from-order','linked-order',linkedFile,'fees').status,0);
  const linked=JSON.parse(fs.readFileSync(linkedFile,'utf8'));
  linked.reviewedBy='test-operator';linked.reviewedUTC=review.reviewedUTC;
  linked.items[0]={...review.items[0],evidenceCheckedUTC:review.reviewedUTC};
  fs.writeFileSync(linkedFile,JSON.stringify(linked));
  assert.notEqual(localRun('render',linkedFile,path.join(directory,'unpaid.txt')).status,0);
  db.prepare("UPDATE demo_orders SET payment='simulated_paid',revision=1 WHERE id=?").run('linked-order');
  const linkedOutput=path.join(directory,'linked.txt');
  assert.equal(localRun('render',linkedFile,linkedOutput).status,0);
  assert.match(fs.readFileSync(linkedOutput,'utf8'),/Local order linked-order revision 1/);
  db.prepare("UPDATE demo_orders SET payment='simulated_refunded',revision=2 WHERE id=?").run('linked-order');
  assert.notEqual(localRun('render',linkedFile,path.join(directory,'refunded.txt')).status,0);
  assert(!fs.existsSync(path.join(directory,'refunded.txt')));
  db.close();
  console.log('PASS: local request creation, pending rejection, mixed outcome delivery, preserved output on retry, future evidence and altered snapshot rejection. Synthetic local workflow only.');
} finally {
  fs.rmSync(directory,{recursive:true,force:true});
}
