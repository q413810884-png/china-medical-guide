// Local operator workflow. Only synthetic requests and public administrative information.
import fs from 'node:fs';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
import {recordDigest} from './content-audit.mjs';

const source = fs.readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const hospitals = vm.runInNewContext(source.slice(0, source.indexOf('function chinaDay')) + ';data');
const questionSource = source.slice(source.indexOf('const liaisonQuestions='), source.indexOf('function buildLiaisonDraft'));
const questions = vm.runInNewContext(questionSource + ';liaisonQuestions');
const today = new Date().toISOString().slice(0, 10);
const [action, input, output, ...selected] = process.argv.slice(2);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value && value <= today;
const publicURL = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
};
function fail(message) { throw new Error(message); }
let localDatabase;
async function localOrder(id, requirePayment = false) {
  const {DatabaseSync} = await import('node:sqlite');
  localDatabase = new DatabaseSync('.local-demo/test.sqlite', {readOnly:true});
  localDatabase.exec('BEGIN');
  // Require the local preview's migration marker before reading synthetic orders.
  localDatabase.prepare('SELECT name FROM local_migrations LIMIT 1').get();
  const order = localDatabase.prepare('SELECT * FROM demo_orders WHERE id = ? AND owner = ?').get(id, 'LOCAL-TEST-IDENTITY');
  if (!order || !order.snapshot || order.archived) fail('Active local test order with preserved snapshot required.');
  if (Date.now() >= Date.parse(order.created) + 30 * 86400000) fail('Test order expired.');
  if (order.payment === 'simulated_refunded' || (requirePayment && order.payment !== 'simulated_paid')) fail('Test order has no active simulated payment.');
  return order;
}

try {
  if (!output) fail('Usage: node scripts/liaison-review.mjs create HOSPITAL OUTPUT.json QUESTION... | render REVIEW.json OUTPUT.txt');
  let text;
  if (action === 'create' || action === 'from-order') {
    const order = action === 'from-order' ? await localOrder(input) : null;
    const hospital = order ? JSON.parse(order.snapshot) : hospitals.find(item => item.id === input);
    if (!hospital || !selected.length || selected.some(id => !Object.hasOwn(questions, id))) fail('Choose a listed hospital and supported administrative questions.');
    const record = JSON.parse(JSON.stringify(hospital));
    text = JSON.stringify({
      schemaVersion: 1,
      mode: 'SYNTHETIC_LOCAL_REVIEW',
      requestId: randomUUID(),
      localOrderId: order?.id || null,
      createdUTC: today,
      hospital: record,
      snapshotSHA256: recordDigest(record),
      reviewedBy: '',
      reviewedUTC: '',
      items: [...new Set(selected)].map(id => ({
        id, question: questions[id], status: 'pending', response: '',
        evidenceURL: '', evidenceCheckedUTC: '', limitations: '', nextStep: ''
      }))
    }, null, 2) + '\n';
  } else if (action === 'render') {
    if (selected.length) fail('Unexpected arguments.');
    const review = JSON.parse(fs.readFileSync(input, 'utf8'));
    if (review.schemaVersion !== 1 || review.mode !== 'SYNTHETIC_LOCAL_REVIEW') fail('Only the local synthetic review format is accepted.');
    if (!/^[0-9a-f-]{36}$/i.test(review.requestId) || !validDate(review.createdUTC)) fail('Invalid request identity/date.');
    if (!review.hospital || !hospitals.some(h => h.id === review.hospital.id)
      || recordDigest(review.hospital) !== review.snapshotSHA256) fail('Preserved hospital snapshot changed.');
    if (!nonempty(review.reviewedBy) || !validDate(review.reviewedUTC) || review.reviewedUTC < review.createdUTC) fail('Reviewer alias and valid review date required.');
    if (!Array.isArray(review.items) || !review.items.length) fail('Questions are required.');
    const order = review.localOrderId ? await localOrder(review.localOrderId, true) : null;
    if (order && recordDigest(JSON.parse(order.snapshot)) !== review.snapshotSHA256) fail('Review snapshot does not match the linked order.');
    const ids = new Set();
    const lines = [
      'TEST DELIVERY — SYNTHETIC LOCAL REQUEST',
      'Administrative public-information review. No payment or hospital contact occurred.',
      'This file has not been sent to a customer. Human sign-off must assess factual accuracy.',
      'Request ' + review.requestId,
      'Local order ' + (order ? order.id + ' revision ' + order.revision : 'Unlinked synthetic request'),
      'Hospital ' + review.hospital.name,
      'Snapshot ' + review.snapshotSHA256,
      'Snapshot source ' + review.hospital.source,
      'Snapshot review date ' + review.hospital.checked,
      'Reviewed by ' + review.reviewedBy + ' on ' + review.reviewedUTC + ' (UTC)', ''
    ];
    for (const item of review.items) {
      if (!Object.hasOwn(questions, item.id) || ids.has(item.id) || item.question !== questions[item.id]) fail('Invalid or duplicate question.');
      ids.add(item.id);
      if (!['answered', 'partial', 'unavailable'].includes(item.status)) fail('Resolve pending questions as answered or unavailable.');
      if (![item.response, item.limitations, item.nextStep].every(nonempty)) fail('Each item needs a response, limitations and next step.');
      if (['answered','partial'].includes(item.status) && (!publicURL(item.evidenceURL) || !validDate(item.evidenceCheckedUTC))) fail('Answered or partial items need an HTTPS source and checked date.');
      if (item.evidenceURL && !publicURL(item.evidenceURL)) fail('Invalid evidence URL.');
      if (item.evidenceCheckedUTC && (!validDate(item.evidenceCheckedUTC) || item.evidenceCheckedUTC > review.reviewedUTC)) fail('Invalid evidence date.');
      lines.push(item.question, 'Status ' + item.status, item.response,
        'Evidence ' + (item.evidenceURL || 'Unavailable'),
        'Evidence checked ' + (item.evidenceCheckedUTC || 'Unconfirmed') + ' (UTC)',
        'Limits ' + item.limitations, 'Next step ' + item.nextStep, '');
      if (item.evidenceCheckedUTC && (Date.parse(today) - Date.parse(item.evidenceCheckedUTC)) / 86400000 > 7) {
        lines.push('Evidence review overdue. Reconfirm before use.', '');
      }
    }
    lines.push('No diagnosis, treatment recommendation, appointment or entry permission is established.');
    text = lines.join('\n') + '\n';
  } else fail('Unknown action.');
  // Exclusive creation preserves existing review and delivery artifacts on retries.
  fs.writeFileSync(output, text, {flag: 'wx'});
  console.log('Created ' + output);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (localDatabase) localDatabase.close();
}
