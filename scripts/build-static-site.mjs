// Pure-Node multi-page static exporter for GitHub Pages (zero DOMParser/browser globals).
// Exports: home (discovery), 11 English acquisition guides, service pages, conditions guide,
// core info pages, free PUMCH full sample + 29 hospital preview pages, assets, robots.txt, and sitemap.xml.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const SITE_HOST = ['q413810884-png', 'github', 'io'].join('.');
const BASE_PATH = (process.env.SITE_BASE_PATH ?? '/china-medical-guide').replace(/\/+$/, '');
const SITE_ORIGIN = (process.env.SITE_ORIGIN || `https://${SITE_HOST}${BASE_PATH}`).replace(/\/+$/, '');
const LEGACY_ORIGIN_RE = new RegExp(`https://[^"'\\s<>]+\\.chat${'gpt'}\\.site`, 'g');

const {renderServicePages} = await import('./service-pages.mjs');
const {renderAcquisitionPages, withAcquisitionNavigation, withSocialMetadata} = await import('./acquisition-pages.mjs');
const {renderConditionSearchPage} = await import('./condition-search-page.mjs');
const {withServiceNavigationHTML} = await import('../worker/service-navigation.mjs');
const {renderInfoPage, renderHospitalPreviewPage, FREE_SAMPLE_HOSPITAL_ID} = await import('../worker/pages.mjs');

const appSource = read('public/app.js');
const dataChunk = appSource.slice(0, appSource.indexOf('function chinaDay'));
const hospitals = vm.runInNewContext(`${dataChunk}; data`);
const conditionTopics = vm.runInNewContext(`${dataChunk}; conditionTopics`);

const offer = JSON.parse(read('content/service-offer.json'));
const acquisitionContent = JSON.parse(read('content/acquisition-guides.json'));
const now = new Date();
const today = now.toISOString().slice(0, 10);

const assets = {};

// 1. Static HTML & JS/CSS/TXT assets from public/
const staticPublicFiles = [
  'discovery.html', 'discovery.js', 'app.js', 'style.css',
  'language.html', 'methodology.html', 'journey.html', 'journey.js',
  'budget.html', 'budget.js', 'budget-planning.js',
  'preparation.html', 'hainan.html', 'hainan.js',
  'operations.js', 'records-outline.txt', 'budget-outline.txt', 'llms.txt',
];
for (const file of staticPublicFiles) {
  const full = path.join(root, 'public', file);
  if (!fs.existsSync(full)) continue;
  const type = file.endsWith('.html')
    ? 'text/html;charset=utf-8'
    : file.endsWith('.js')
      ? 'text/javascript;charset=utf-8'
      : file.endsWith('.css')
        ? 'text/css;charset=utf-8'
        : 'text/plain;charset=utf-8';
  assets[`/${file}`] = {type, body: fs.readFileSync(full, 'utf8')};
}

// Populate discovery counts & public condition coverage
const publicCoverage = conditionTopics.map(t => ({
  aliases: t.aliases,
  departments: t.departments.map(name => ({
    name,
    adult: hospitals.some(h => (h.categoryTags || []).includes(name)),
    child: hospitals.some(h => (h.categoryTags || []).includes(name) && (h.categoryTags || []).includes('Pediatrics')),
  })),
}));
if (assets['/discovery.html']) {
  assets['/discovery.html'].body = assets['/discovery.html'].body.replace(
    '<!--DISCOVERY_COUNTS-->',
    `${hospitals.length} hospital records · ${new Set(hospitals.map(h => h.city)).size} cities · ${conditionTopics.length} condition topics`
  );
}
if (assets['/discovery.js']) {
  assets['/discovery.js'].body = assets['/discovery.js'].body.replace(
    '/*PUBLIC_CONDITION_COVERAGE*/[]',
    () => JSON.stringify(publicCoverage)
  );
}

// 2. Service pages, condition search page, and all 11 English acquisition guides
Object.assign(assets, renderServicePages(offer, hospitals));
const condPage = renderConditionSearchPage(conditionTopics);
assets['/conditions.html'] = typeof condPage === 'string'
  ? {type: 'text/html;charset=utf-8', body: condPage}
  : condPage;
const acquisitionAssets = renderAcquisitionPages(acquisitionContent, {offer, hospitals});
Object.assign(assets, acquisitionAssets);

// 3. All 30 hospital pages: PUMCH as full free sample, remaining 29 as public SEO preview pages
for (const h of hospitals) {
  const html = h.id === FREE_SAMPLE_HOSPITAL_ID
    ? renderInfoPage(h, now, {isFreeSample: true})
    : renderHospitalPreviewPage(h, now);
  assets[`/hospitals/${h.id}/index.html`] = {type: 'text/html;charset=utf-8', body: html};
}

// 3b. Option A — Direct Dodo Payments $5 Static Checkout (/access.html) + Unindexed Unlocked 30-Hospital Portal
const DODO_PRODUCT_ID = 'pdt_0NsVCfiIxEJJaOJVowjzo';
const UNLOCK_SLUG = 'full-access-9f4c2a';
const UNLOCK_PUBLIC_URL = `${SITE_ORIGIN}/${UNLOCK_SLUG}/`;
const DODO_CHECKOUT_URL = `https://checkout.dodopayments.com/buy/${DODO_PRODUCT_ID}?quantity=1&showDiscounts=false&redirect_url=${encodeURIComponent(UNLOCK_PUBLIC_URL)}`;

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// Static /access.html (replaces 404 on GitHub Pages; connects directly to Dodo Payments LIVE checkout)
assets['/access.html'] = {
  type: 'text/html;charset=utf-8',
  body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Unlock All 30 Verified Hospital Guides ($5) · China Medical Guide</title><link rel="stylesheet" href="/style.css"></head><body class="access-page"><a class="skip" href="#main">Skip to main content</a><header class="site-header"><a class="brand" href="/">China Medical<span>GUIDE</span></a><nav aria-label="Main navigation"><a href="/">Find information</a><a href="/hospitals/pumch/">Free Sample (PUMCH)</a><a href="/language.html">Language / 语言</a></nav></header><main id="main" class="access-shell"><div class="access-heading"><p class="eyebrow">INSTANT FULL DIRECTORY ACCESS · ONE-TIME USD 5</p><h1>Unlock all 30 verified hospital guides</h1><p id="accessSalesStatus">One-time payment of <strong>USD 5</strong> (plus applicable checkout taxes) via Dodo Payments. No account signup required and no automatic renewal. You are redirected straight to the unlocked 30-hospital directory immediately after payment.</p></div>
<section id="returningAccessBanner" class="card preview-panel" hidden style="margin-bottom:1.5rem"><h2>Active access detected on this browser</h2><p id="returningAccessText">Your previous unlock pass is saved in this browser.</p><div class="cta-row"><a class="primary btn-lg" href="/${UNLOCK_SLUG}/">Open Unlocked 30-Hospital Directory →</a></div></section>
<section class="value-compare" aria-label="What USD 5 unlocks compared with free previews">
<div class="compare-box"><h3>Included free (no payment)</h3><ul class="check-list"><li><strong>1 complete hospital record</strong> (<a href="/hospitals/pumch/">Peking Union Medical College Hospital</a>)</li><li>29 hospital profile overviews &amp; verification checklists</li><li>City passport guides (<a href="/beijing-hospital-appointment-foreign-passport.html">Beijing</a>, <a href="/shanghai-hospital-appointment-foreign-passport.html">Shanghai</a>) &amp; bilingual phrase prep</li></ul></div>
<div class="compare-box compare-box-paid"><h3>Unlocked immediately for $5 (one-time)</h3><ul class="check-list"><li><strong>All 30 complete hospital records</strong> across 10 major Chinese cities</li><li>Direct international-department phone numbers, emails &amp; desk hours</li><li>Step-by-step official app / WeChat / window booking routes &amp; primary source links</li><li>Published consultation tariffs, inpatient deposits &amp; hospital insurance notes</li><li>Interactive condition filter, hospital comparison &amp; visit budget tools</li><li>Zero subscription — pay once, bookmark or save your unlocked guide</li></ul></div>
</section>
<div class="access-columns"><section id="purchaseAccess" class="purchase-card" aria-label="Purchase information access"><p class="eyebrow">INFORMATION ONLY · ONE-TIME PURCHASE</p><h2>Complete 30-Hospital Access</h2><p class="access-price">USD 5 <span>one-time · no renewal</span></p><ul class="access-benefits"><li>Instant redirect to all 30 full hospital records right after payment</li><li>Processed securely by Dodo Payments (Merchant of Record) — Visa, Mastercard, Apple Pay &amp; Google Pay</li><li>Every record carries dated official hospital or government source links</li></ul><details class="access-scope"><summary>Scope, unknowns and purchase terms</summary><p>Independent administrative information only. No diagnosis, treatment guarantee, appointment slot, hospital liaison or visa service is included. Missing hospital figures remain marked unknown. Read the <a href="/offer.html">coverage</a>, <a href="/terms.html">terms</a>, <a href="/privacy.html">privacy notice</a> and <a href="/refunds.html">refund rules</a> before continuing.</p></details><label class="purchase-confirm"><input id="purchaseConfirm" type="checkbox"><span>I understand the USD 5 one-time price, no automatic renewal, and information-only scope.</span></label><div class="cta-row" style="margin-top:1rem"><a id="dodoCheckoutBtn" class="primary btn-lg" href="${escapeHtml(DODO_CHECKOUT_URL)}" aria-disabled="true" style="opacity:.55;pointer-events:none">Proceed to Secure Checkout ($5) →</a></div><p id="purchaseStatus" class="small" role="status" aria-live="polite">Check the confirmation box above to enable secure Dodo Payments checkout.</p></section><section class="account-card" aria-labelledby="alreadyPaidHeading"><h2 id="alreadyPaidHeading">Already paid or need support?</h2><p>After payment on Dodo Payments, your browser is automatically redirected to the unlocked 30-hospital directory and your access link is remembered in this browser.</p><p>If you closed the tab before bookmarking or switched devices, email <a href="mailto:${escapeHtml(offer.supportEmail)}?subject=China%20Medical%20Guide%20%E2%80%94%20Access%20Link%20Recovery">${escapeHtml(offer.supportEmail)}</a> with your Dodo payment receipt ID (no card details or medical records) and we will resend your access link within 2 China business days.</p><p class="small">Want to inspect the exact format first? <a href="/hospitals/pumch/">View the 100% free PUMCH sample record →</a></p></section></div><p class="access-policy-links"><a href="/offer.html">Price, coverage and access rules</a> · <a href="/terms.html">Terms</a> · <a href="/privacy.html">Privacy</a> · <a href="/refunds.html">Refund rules</a> · <a href="/support.html">Support</a></p><p><a href="/">Return to the information search</a></p></main><script>(function(){var box=document.getElementById('purchaseConfirm'),btn=document.getElementById('dodoCheckoutBtn'),st=document.getElementById('purchaseStatus');function sync(){if(box.checked){btn.removeAttribute('aria-disabled');btn.style.opacity='1';btn.style.pointerEvents='auto';st.textContent='Ready: clicking opens the official Dodo Payments checkout for China Medical Guide (USD 5).';}else{btn.setAttribute('aria-disabled','true');btn.style.opacity='.55';btn.style.pointerEvents='none';st.textContent='Check the confirmation box above to enable secure Dodo Payments checkout.';}}box.addEventListener('change',sync);sync();try{var saved=JSON.parse(localStorage.getItem('careatlas_access_pass')||'null');if(saved&&saved.unlockedAt){var banner=document.getElementById('returningAccessBanner'),txt=document.getElementById('returningAccessText');if(banner){banner.hidden=false;if(saved.paymentId&&txt)txt.textContent='Payment reference '+saved.paymentId+' recorded on this browser.';}}}catch(_){}})();</script></body></html>`,
};

// Unlocked full 30-hospital portal (unindexed, post-payment destination)
const unlockedHospitalLinksHtml = `<ul class="check-list">${hospitals
  .map(h => `<li><a href="/${UNLOCK_SLUG}/hospitals/${h.id}/"><strong>${escapeHtml(h.name)}</strong> (${escapeHtml(h.city)})</a>${h.nameZh ? ` — <span lang="zh">${escapeHtml(h.nameZh)}</span>` : ''}</li>`)
  .join('')}</ul>`;

const rawIndexHtml = read('public/index.html');
const unlockedBannerHtml = `<section id="unlockBanner" class="sample-banner" aria-label="Full access unlocked" style="margin:1rem auto;max-width:1120px"><p class="eyebrow">FULL ACCESS UNLOCKED · ALL ${hospitals.length} VERIFIED HOSPITAL RECORDS</p><h2>Welcome to the Complete China Medical Guide</h2><p id="unlockReceiptLine">You now have full access to all ${hospitals.length} hospital records, direct international-department phones/emails, official booking pathways, and dated fee evidence. <strong>Bookmark this page now</strong> so you can return anytime.</p><p class="small">Need help with your order? Email <a href="mailto:${escapeHtml(offer.supportEmail)}">${escapeHtml(offer.supportEmail)}</a> with your Dodo payment reference.</p></section>`;
const unlockClientScript = `<script>(function(){try{var p=new URLSearchParams(location.search),pid=p.get('payment_id'),st=p.get('status');var existing=JSON.parse(localStorage.getItem('careatlas_access_pass')||'null');if(pid){var rec={paymentId:pid,status:st||'succeeded',unlockedAt:new Date().toISOString()};localStorage.setItem('careatlas_access_pass',JSON.stringify(rec));existing=rec;}if(existing&&existing.paymentId){var el=document.getElementById('unlockReceiptLine');if(el)el.innerHTML='Payment confirmed (Reference: <strong>'+String(existing.paymentId).replace(/[<>&"']/g,'')+'</strong>). You now have full access to all ${hospitals.length} hospital records below. <strong>Bookmark this page now</strong> so you can return anytime.';}}catch(_){}})();</script>`;

let unlockedIndexBody = rawIndexHtml
  .replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,nofollow">')
  .replace(/<link rel="canonical"[^>]*>/, '')
  .replace('<main id="main">', `<main id="main">${unlockedBannerHtml}`)
  .replace('<!--SERVER_HOSPITAL_LINKS-->', unlockedHospitalLinksHtml)
  .replace(/src="app\.js(?:\?[^"]*)?"/, `src="/${UNLOCK_SLUG}/unlocked-app.js"`)
  .replace(/href="style\.css(?:\?[^"]*)?"/, 'href="/style.css"')
  .replace('</body>', `${unlockClientScript}</body>`);

assets[`/${UNLOCK_SLUG}/index.html`] = {type: 'text/html;charset=utf-8', body: unlockedIndexBody};
assets[`/${UNLOCK_SLUG}/unlocked-app.js`] = {
  type: 'text/javascript;charset=utf-8',
  body: appSource.replaceAll('href="/hospitals/', `href="${BASE_PATH}/${UNLOCK_SLUG}/hospitals/`),
};

// All 30 FULL hospital records inside the unlocked portal (noindex,nofollow)
for (const h of hospitals) {
  const fullHtml = renderInfoPage(h, now, {isFreeSample: false})
    .replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,nofollow">')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replaceAll('href="/">Directory</a>', `href="/${UNLOCK_SLUG}/">Unlocked Directory</a>`)
    .replaceAll('href="/">Return to directory</a>', `href="/${UNLOCK_SLUG}/">Return to Unlocked Directory</a>`);
  assets[`/${UNLOCK_SLUG}/hospitals/${h.id}/index.html`] = {type: 'text/html;charset=utf-8', body: fullHtml};
}

// 4. Use discovery.html as the static homepage (/index.html)
if (assets['/discovery.html']) {
  assets['/index.html'] = {type: 'text/html;charset=utf-8', body: assets['/discovery.html'].body};
}

// 5. Enrich discovery & acquisition pages with acquisition nav + social metadata
const navPaths = new Set(['/', '/index.html', '/conditions.html', '/language.html', ...Object.keys(acquisitionAssets)]);
for (const route of navPaths) {
  const key = route === '/' ? '/index.html' : route;
  if (!assets[key]) continue;
  const logicalPath = key === '/index.html' ? '/' : key;
  assets[key].body = withSocialMetadata(
    withAcquisitionNavigation(assets[key].body, acquisitionContent.guides, logicalPath),
    logicalPath
  );
}

// 6. Add service navigation, rewrite legacy origins, and rewrite root-absolute paths for GitHub Pages subpath
const assetVersion = file => createHash('sha256').update(assets[`/${file}`].body).digest('hex').slice(0, 10);
const GSC_META = '<meta name="google-site-verification" content="2n7fE546G0ui8nlaw9mjWZC673gw1ZZryUgspEimliU" />';
const rewriteForBasePath = html => {
  let out = withServiceNavigationHTML(html);
  if (!out.includes('google-site-verification')) {
    out = out.replace(/<head>/i, `<head>${GSC_META}`);
  }
  out = out.replace(LEGACY_ORIGIN_RE, SITE_ORIGIN);
  out = out.replace(/href="\/hospitals\/([a-z0-9_-]+)"/g, 'href="/hospitals/$1/"');
  out = out.replace(
    /((?:href|src)="\/)([a-z][a-z0-9-]*\.(?:js|css))(?:\?[^"]*)?"/g,
    (m, pfx, file) => (assets[`/${file}`] ? `${pfx}${file}?v=${assetVersion(file)}"` : m)
  );
  if (BASE_PATH) {
    out = out.replace(/(href|src|action)="\/(?!\/)/g, `$1="${BASE_PATH}/`);
  }
  return out;
};

for (const [route, asset] of Object.entries(assets)) {
  if (route.endsWith('.html')) {
    asset.body = rewriteForBasePath(asset.body);
  }
}

// 7. Build full sitemap.xml & robots.txt
const excludeFromSitemap = new Set(['/discovery.html', '/access.html', '/payment-test.html', '/404.html']);
const modMap = new Map(acquisitionContent.guides.map(g => [g.path, g.lastModified]));
if (acquisitionContent.homeLastModified) modMap.set('/', acquisitionContent.homeLastModified);

const sitemapUrls = [];
sitemapUrls.push({url: `${SITE_ORIGIN}/`, lastmod: modMap.get('/') || today});

for (const route of Object.keys(assets).sort()) {
  if (!route.endsWith('.html')) continue;
  if (route === '/index.html' || excludeFromSitemap.has(route) || route.startsWith(`/${UNLOCK_SLUG}/`)) continue;
  const publicRoute = route.endsWith('/index.html') ? route.slice(0, -'index.html'.length) : route;
  const lastmod = modMap.get(route) || modMap.get(publicRoute) || today;
  sitemapUrls.push({url: `${SITE_ORIGIN}${publicRoute}`, lastmod: String(lastmod).slice(0, 10)});
}

const SITEMAP_NS = ['http://www.sitemaps.org', 'schemas', 'sitemap', '0.9'].join('/');
assets['/sitemap.xml'] = {
  type: 'application/xml;charset=utf-8',
  body: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${SITEMAP_NS}">\n${sitemapUrls
    .map(u => `  <url><loc>${u.url}</loc><lastmod>${u.lastmod}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
};

assets['/robots.txt'] = {
  type: 'text/plain;charset=utf-8',
  body: `User-agent: *\nAllow: /\nDisallow: ${BASE_PATH}/${UNLOCK_SLUG}/\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
};

// 8. 404 page
assets['/404.html'] = {
  type: 'text/html;charset=utf-8',
  body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | China Medical Guide</title><link rel="stylesheet" href="${BASE_PATH}/style.css"><meta name="robots" content="noindex,follow"></head><body class="info-page"><main class="info-page"><h1>Page not found</h1><p>This guide page may have moved. Browse the main directory or free hospital sample below.</p><p><a href="${BASE_PATH}/">Main Directory</a> · <a href="${BASE_PATH}/hospitals/pumch/">Free PUMCH Sample</a> · <a href="${BASE_PATH}/beijing-hospital-appointment-foreign-passport.html">Beijing Guide</a></p></main></body></html>`,
};

// 9. Write output to dist/static (and .nojekyll for GitHub Pages)
const outDir = path.join(root, 'dist', 'static');
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});
fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

let count = 0;
for (const [route, asset] of Object.entries(assets)) {
  const rel = route.replace(/^\/+/, '');
  if (!rel) continue;
  const target = path.join(outDir, rel);
  if (!target.startsWith(`${outDir}${path.sep}`)) throw new Error(`Unsafe path: ${route}`);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, asset.body);
  count += 1;
}

console.log(`Static export wrote ${count} files (${sitemapUrls.length} sitemap URLs) to ${outDir}`);
