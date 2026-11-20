import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {renderServicePages, serviceLaunchGaps} from '../scripts/service-pages.mjs';
const offer=JSON.parse(fs.readFileSync('content/service-offer.json','utf8'));
const source=fs.readFileSync('public/app.js','utf8');
const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const pages=renderServicePages(offer,hospitals);
assert.equal(Object.keys(pages).length,5);
assert.match(pages['/offer.html'].body,/30 hospital records across 12 cities; 25 records with a separate booking guide; 9 hospitals with 58 selected fee evidence items/);
assert.match(pages['/offer.html'].body,/USD 5/);
assert.match(pages['/offer.html'].body,/168 consecutive hours/);
assert.match(pages['/refunds.html'].body,/two China business days/);
assert.match(pages['/refunds.html'].body,/Revoking access does not prove money was returned/);
assert.match(pages['/support.html'].body,/does not send a message automatically/);
assert.match(pages['/support.html'].body,/mailto:/);
assert.match(pages['/privacy.html'].body,/retention and processing terms must be confirmed/);
assert.equal(serviceLaunchGaps(offer).length,5);
for (const [path, page] of Object.entries(pages)) {
  assert.match(page.body,/SALES CLOSED/);
  assert.match(page.body,/noindex,nofollow/);
  assert.doesNotMatch(page.body,/<form|<input|type="file"|<button|href="[^"]*checkout/i);
  for(const target of Object.keys(pages))assert.ok(page.body.includes('href="'+target+'"'),path+' missing policy navigation');
}
assert.throws(()=>renderServicePages({...offer,liveSalesApproved:true},hospitals),/sales-disabled/);
assert.throws(()=>renderServicePages({...offer,amountMinor:300},hospitals),/approved preview/);
assert.throws(()=>renderServicePages({...offer,supportEmail:'address@example.com\r\nBcc: other@example.com'},hospitals),/Invalid support/);
const unconfigured=renderServicePages({...offer,supportEmail:null,humanSupportOwnerConfirmed:false},hospitals);
assert.match(unconfigured['/support.html'].body,/cannot receive a request/);
assert.doesNotMatch(unconfigured['/support.html'].body,/mailto:/);
const hostile=renderServicePages({...offer,operatorDisplayName:'<script>alert(1)</script>'},hospitals);
assert.doesNotMatch(hostile['/privacy.html'].body,/<script>/);
assert.match(hostile['/privacy.html'].body,/&lt;script&gt;/);
const worker=(await import('../dist/server/index.js?service-check='+Date.now())).default;
for (const env of [{},{INFORMATION_PAYWALL:'enabled'}]) {
  for(const path of Object.keys(pages)) {
    const response=await worker.fetch(new Request('https://careatlas.example'+path),env);
    assert.equal(response.status,200);
    assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
    assert.match(await response.text(),/SALES CLOSED/);
  }
}
console.log('PASS: preview offer/policies match approved test terms and actual coverage, reject live mode, disclose missing support, escape text and remain accessible before authentication/payment. No live sale or legal clearance.');
