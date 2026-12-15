import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {renderServicePages, serviceLaunchGaps} from '../scripts/service-pages.mjs';
const actualOffer=JSON.parse(fs.readFileSync('content/service-offer.json','utf8'));
// Retain legacy preview rendering coverage separately from published policies.
const offer={...actualOffer,mode:'preview',approvedUse:'preview-and-test-only',liveSalesApproved:false,salesRollout:undefined,policyPublication:undefined};
const source=fs.readFileSync('public/app.js','utf8');
const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const pages=renderServicePages(offer,hospitals);
assert.ok(serviceLaunchGaps(offer).some(g=>g.includes('legal operator identity')));
assert.ok(!serviceLaunchGaps({...offer,operatorIdentityVerified:true}).some(g=>g.includes('legal operator identity')));
assert.equal(Object.keys(pages).length,5);
assert.match(pages['/offer.html'].body,/30 hospital records across 12 cities; 28 records with a separate booking guide; 9 hospitals with 58 selected fee evidence items/);
assert.match(pages['/offer.html'].body,/USD 5/);
assert.match(pages['/offer.html'].body,/168 consecutive hours/);
assert.match(pages['/refunds.html'].body,/two China business days/);
assert.match(pages['/refunds.html'].body,/Revoking access does not prove money was returned/);
assert.match(pages['/support.html'].body,/does not send a message automatically/);
assert.match(pages['/support.html'].body,/mailto:/);
assert.match(pages['/support.html'].body,/do not send requests or create website tickets/);
assert.match(pages['/privacy.html'].body,/does not automatically delete records/);
assert.match(pages['/privacy.html'].body,/account-linked records, not anonymous statistics/);
assert.match(pages['/privacy.html'].body,/merchant-verification documents are not part/);
assert.match(pages['/privacy.html'].body,/Live sales remain closed until these details are established/);
for (const path of ['/support.html','/privacy.html','/refunds.html']) {
  const links=[...pages[path].body.matchAll(/href="(mailto:[^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
  for(const link of links.filter(l=>l.includes('?'))) {
    const parsed=new URL(link);
    assert.equal(parsed.pathname,offer.supportEmail);
    assert.match(parsed.searchParams.get('body'),/Do not include medical records/);
    assert.ok(parsed.searchParams.get('subject').startsWith('China Medical Guide'));
  }
}
assert.match(pages['/privacy.html'].body,/retention and processing terms must be confirmed/);
assert.match(pages['/privacy.html'].body,/processed in browser memory/);
assert.match(pages['/privacy.html'].body,/Leaving the page clears the entry/);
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
const paymentTestHTML=await(await worker.fetch(new Request('https://careatlas.example/payment-test.html'),{})).text();
assert.match(paymentTestHTML,/payment-test\.js\?v=[0-9a-f]{12}/);
const accessHTML=await(await worker.fetch(new Request('https://careatlas.example/access.html'),{})).text();assert.match(accessHTML,/href="\/signin-with-chatgpt\?return_to=%2Faccess.html" target="_top"/);assert.match(pages['/offer.html'].body,/same ChatGPT account/);assert.match(pages['/offer.html'].body,/mobile sign-in and account recovery have not completed commercial acceptance/);

const sitemap=await (await worker.fetch(new Request('https://careatlas.example/sitemap.xml'),{})).text();
const publicPaths=[...sitemap.matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map(m=>m[1]);
assert.equal(publicPaths.length,49);
assert(publicPaths.includes('/beijing-hospital-appointment-foreign-passport.html'));
assert(publicPaths.includes('/shanghai-hospital-appointment-foreign-passport.html'));
for(const path of publicPaths){
  const response=await worker.fetch(new Request('https://careatlas.example'+path),{});assert.equal(response.status,200);
  const html=await response.text();
  for(const target of Object.keys(pages))assert.ok(html.includes('href="'+target+'"'),path+' missing policy link '+target);
  assert.match(html,/style\.css\?v=[0-9a-f]{12}/);
}
for (const env of [{},{INFORMATION_PAYWALL:'enabled'}]) {
  for(const path of Object.keys(pages)) {
    const response=await worker.fetch(new Request('https://careatlas.example'+path),env);
    assert.equal(response.status,200);
    assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
    assert.doesNotMatch(await response.text(),/SALES CLOSED/);
  }
}
console.log('PASS: preview offer/policies match approved test terms and actual coverage, reject live mode, disclose missing support, escape text and remain accessible before authentication/payment. No live sale or legal clearance.');

assert.match(pages["/offer.html"].body,/Owner-approved planned launch price/);
assert.match(pages["/offer.html"].body,/Applicable taxes will be shown before payment/);
assert.match(pages["/refunds.html"].body,/restore only the original 168-hour period remaining/);
assert.match(pages["/refunds.html"].body,/currently TEST-only/);
const previewOffer=renderServicePages({...offer,launchTermsApproved:false},hospitals);
assert.match(previewOffer["/offer.html"].body,/approved for preview and testing only/);

assert.match(pages['/privacy.html'].body,/Public service name: 中国医疗指南 \/ China Medical Guide/);assert.match(pages['/terms.html'].body,/Individually operated information-query service/);
const liveFixture={...offer,salesRollout:'public',mode:'live',approvedUse:'live',liveSalesApproved:true,livePolicyReview:{approved:true,operatorDisclosureApproved:true,reviewedDate:'2026-11-22',version:'SYNTHETIC-REVIEW',sections:{terms:'SYNTHETIC TERMS',privacy:'SYNTHETIC PRIVACY',refunds:'SYNTHETIC REFUNDS',support:'SYNTHETIC SUPPORT'}}};
const livePages=renderServicePages(liveFixture,hospitals);
assert.equal(Object.keys(livePages).length,5);
assert.match(livePages['/offer.html'].body,/USD 5 plus applicable taxes/);
assert.match(livePages['/offer.html'].body,/168 consecutive hours/);
assert.match(livePages['/privacy.html'].body,/SYNTHETIC PRIVACY/);
assert.doesNotMatch(livePages['/offer.html'].body,/SALES CLOSED|PLANNED LAUNCH TERMS/);
assert.throws(()=>renderServicePages({...liveFixture,livePolicyReview:null},hospitals),/incomplete/);
assert.throws(()=>renderServicePages({...liveFixture,amountMinor:300},hospitals),/incomplete/);
assert.throws(()=>renderServicePages({...liveFixture,livePolicyReview:{...liveFixture.livePolicyReview,sections:{...liveFixture.livePolicyReview.sections,privacy:''}}},hospitals),/missing/);
assert.match(renderServicePages({...liveFixture,livePolicyReview:{...liveFixture.livePolicyReview,sections:{...liveFixture.livePolicyReview.sections,privacy:'<script>bad()</script>'}}},hospitals)['/privacy.html'].body,/&lt;script&gt;/);

const published=renderServicePages(actualOffer,hospitals);
for(const path of ['/terms.html','/privacy.html','/refunds.html','/support.html']){assert.doesNotMatch(published[path].body,/SALES CLOSED/);assert.doesNotMatch(published[path].body,/SYNTHETIC/);}
assert.match(published['/terms.html'].body,/Li Yue/);assert.match(published['/privacy.html'].body,/24 calendar months/);assert.match(published['/privacy.html'].body,/90 days/);assert.match(published['/refunds.html'].body,/not a waiver/);assert.equal(actualOffer.salesRollout,'public');
assert.throws(()=>renderServicePages({...actualOffer,livePolicyReview:{...actualOffer.livePolicyReview,approved:false}},hospitals),/incomplete/);

for(const page of Object.values(renderServicePages({...actualOffer,salesRollout:'acceptance'},hospitals)))assert.match(page.body,/SALES CLOSED/);
