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
  if (route === '/index.html' || excludeFromSitemap.has(route)) continue;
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
  body: `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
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
