import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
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
  review.items[0].evidenceCheckedUTC='2999-01-01';save();
  assert.notEqual(run('render',reviewFile,path.join(directory,'future.txt')).status,0);
  review.items[0].evidenceCheckedUTC=review.reviewedUTC;
  review.hospital.price='changed';save();
  assert.notEqual(run('render',reviewFile,path.join(directory,'changed.txt')).status,0);
  console.log('PASS: local request creation, pending rejection, mixed outcome delivery, preserved output on retry, future evidence and altered snapshot rejection. Synthetic local workflow only.');
} finally {
  fs.rmSync(directory,{recursive:true,force:true});
}
