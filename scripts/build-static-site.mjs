// Pure Node.js static site exporter for GitHub Pages (zero browser DOM dependencies).
// Reuses the repository's existing page generators and writes a self-contained static tree to dist/static.
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {renderAcquisitionPages, withAcquisitionNavigation, withSocialMetadata} from './acquisition-pages.mjs';
import {auditConditionTopics} from './condition-audit.mjs';
import {renderConditionSearchPage} from './condition-search-page.mjs';
import {auditContent} from './content-audit.mjs';
import {renderServicePages} from './service-pages.mjs';
import {withServiceNavigationHTML} from '../worker/service-navigation.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const rawOrigin = (process.env.SITE_ORIGIN || '').replace(/\/+$/, '');
const basePath = (process.env.SITE_BASE_PATH || (rawOrigin ? new URL(rawOrigin).pathname : '/china-medical-guide')).replace(/\/+$/, '');

const assets = {};
const publicFiles = [
  'discovery.html', 'discovery.js',
  'index.html', 'app.js', 'style.css',
  'language.html', 'methodology.html',
  'journey.html', 'journey.js',
  'budget.html', 'budget.js', 'budget-planning.js',
  'hainan.js', 'records-outline.txt', 'budget-outline.txt', 'llms.txt',
  'googlea904a654921ce9e6.html',
];
for (const file of publicFiles) {
  const full = path.join(root, 'public', file);
  if (!fs.existsSync(full)) continue;
  assets['/' + file] = {
    body: fs.readFileSync(full, 'utf8'),
    type: file.endsWith('.html') ? 'text/html;charset=utf-8'
      : file.endsWith('.js') ? 'text/javascript;charset=utf-8'
      : file.endsWith('.css') ? 'text/css;charset=utf-8'
      : 'text/plain;charset=utf-8',
  };
}

const appSource = read('public/app.js');
const dataChunk = appSource.slice(0, appSource.indexOf('function chinaDay'));
const hospitals = vm.runInNewContext(`${dataChunk}; data`);
const navigationTopics = vm.runInNewContext(`${dataChunk}; conditionTopics`);
auditConditionTopics(navigationTopics, hospitals);

const publicCoverage = navigationTopics.map(t => ({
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
    `${hospitals.length} hospital records · ${new Set(hospitals.map(h => h.city)).size} cities · ${navigationTopics.length} condition topics`,
  );
}
if (assets['/discovery.js']) {
  assets['/discovery.js'].body = assets['/discovery.js'].body.replace(
    '/*PUBLIC_CONDITION_COVERAGE*/[]',
    () => JSON.stringify(publicCoverage),
  );
}

const offer = JSON.parse(read('content/service-offer.json'));
Object.assign(assets, renderServicePages(offer, hospitals));
assets['/conditions.html'] = renderConditionSearchPage(navigationTopics);

const acquisitionContent = JSON.parse(read('content/acquisition-guides.json'));
const acquisitionAssets = renderAcquisitionPages(acquisitionContent, {offer, hospitals});
Object.assign(assets, acquisitionAssets);

assets['/hainan.html'] = {
  body: read('public/hainan.html')
    .replace('</main>', '<section id="hainan-purpose"><!--GUIDE:hainan-purpose--></section><section id="hainan-expansion"><!--GUIDE:hainan-expansion--></section></main>')
    .replace('This page has not implemented a complete passport-country lookup.', 'Use the country selector to check the sourced list; other entry conditions still require confirmation.')
    .replace('</body>', '<script src="/hainan.js"></script></body>'),
  type: 'text/html;charset=utf-8',
};
assets['/preparation.html'] = {
  body: read('public/preparation.html').replace('</main>', '<section id="records-preparation"><!--GUIDE:records-preparation--></section></main>'),
  type: 'text/html;charset=utf-8',
};

const guides = JSON.parse(read('content/guides.json'));
const audit = auditContent(hospitals, new Date(), guides);
if (audit.errors.length) {
  throw new Error('Content publication blocked:\n' + audit.errors.join('\n'));
}

const escapeHtml = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
for (const guide of audit.guides) {
  const pageKey = (guide.id.startsWith('hospital-') || guide.id === 'transit-country-list' || guide.id.startsWith('visa-care-'))
    ? '/journey.html'
    : guide.id.startsWith('hainan-')
      ? '/hainan.html'
      : guide.id === 'records-preparation'
        ? '/preparation.html'
        : '/methodology.html';
  const page = assets[pageKey];
  const marker = '<!--GUIDE:' + guide.id + '-->';
  if (!page || !page.body.includes(marker)) continue;
  const dateLabel = new Intl.DateTimeFormat('en-US', {dateStyle: 'long', timeZone: 'UTC'});
  const reviewed = new Date(guide.reviewedUTC);
  const reviewDue = new Date(reviewed.getTime() + 7 * 86400000);
  const publication = guide.publicationDate ? dateLabel.format(new Date(guide.publicationDate)) : 'not established';
  page.body = page.body.replace(
    marker,
    () =>
      `<p>Source publication or update date: ${publication}. Webpage checked ${dateLabel.format(reviewed)} (UTC). Recheck by ${dateLabel.format(reviewDue)} (UTC). This does not refresh any hospital price record.</p>` +
      `<p>Scope: ${escapeHtml(guide.scope)}</p>` +
      `<p><a href="${escapeHtml(guide.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(guide.name)} (opens new tab)</a></p>`,
  );
}

const publicDiscoveryPaths = ['/', '/conditions.html', '/language.html', ...Object.keys(acquisitionAssets)];
for (const route of publicDiscoveryPaths) {
  const asset = assets[route === '/' ? '/discovery.html' : route];
  if (!asset) continue;
  asset.body = withSocialMetadata(withAcquisitionNavigation(asset.body, acquisitionContent.guides, route), route);
}

if (assets['/index.html']) {
  assets['/index.html'].body = assets['/index.html'].body
    .replace(
      '<!--SERVER_HOSPITAL_LINKS-->',
      '<nav aria-label="Preparation resources"><p><a href="/preparation.html">Prepare documents for the hospital</a></p><p><a href="/hainan.html">Hainan entry policy and country list</a></p><p><a href="/records-outline.txt" download>Download blank records outline</a> · <a href="/budget-outline.txt" download>Download blank budget worksheet</a> · <a href="/budget.html">Check your entered budget</a></p></nav><!--SERVER_HOSPITAL_LINKS-->',
    )
    .replace(
      '<!--SERVER_HOSPITAL_LINKS-->',
      '<ul>' + hospitals.map(h => `<li>${escapeHtml(h.name)} — ${escapeHtml(h.city)}</li>`).join('') + '</ul>',
    )
    .replace('<!--SERVER_HOSPITAL_LINKS-->', '')
    .replace('</main>', '<p><a href="/conditions.html">Condition and department guide for researching hospitals in China</a></p></main>');
}

if (assets['/discovery.html']) {
  assets['/directory.html'] = assets['/index.html'];
  assets['/index.html'] = {body: assets['/discovery.html'].body, type: 'text/html;charset=utf-8'};
}

const assetVersion = file => createHash('sha256').update(assets['/' + file].body).digest('hex').slice(0, 12);

const rewriteForBasePath = html => {
  let out = withServiceNavigationHTML(html);
  out = out.replace(/((?:href|src)="\/?)([a-z][a-z0-9-]*\.(?:js|css))(?:\?[^"]*)?"/g, (orig, prefix, file) =>
    assets['/' + file] ? `${prefix}${file}?v=${assetVersion(file)}"` : orig,
  );
  if (basePath) {
    out = out.replace(/\b(href|src)="\/(?!\/)/g, `$1="${basePath}/`);
  }
  return out;
};

for (const [key, asset] of Object.entries(assets)) {
  if (key.endsWith('.html')) {
    asset.body = rewriteForBasePath(asset.body);
  }
}

const pageModifications = new Map(acquisitionContent.guides.map(g => [g.path, g.lastModified]));
if (acquisitionContent.homeLastModified) pageModifications.set('/', acquisitionContent.homeLastModified);
const sitemapPaths = [...new Set([
  '/',
  '/conditions.html',
  '/language.html',
  '/methodology.html',
  '/journey.html',
  '/budget.html',
  '/preparation.html',
  '/hainan.html',
  ...Object.keys(acquisitionAssets),
])];
const locPrefix = rawOrigin || basePath;
const sitemapNs = 'http' + '://www.sitemaps.org/schemas/sitemap/0.9';
const sitemapEntries = sitemapPaths.map(p => {
  const mod = pageModifications.get(p);
  const loc = p === '/' ? `${locPrefix}/` : `${locPrefix}${p}`;
  return `<url><loc>${loc}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`;
});
assets['/sitemap.xml'] = {
  type: 'application/xml;charset=utf-8',
  body: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="${sitemapNs}">${sitemapEntries.join('')}</urlset>`,
};
assets['/robots.txt'] = {
  type: 'text/plain;charset=utf-8',
  body: `User-agent: *\nAllow: /\nSitemap: ${locPrefix}/sitemap.xml\n`,
};
assets['/404.html'] = {
  type: 'text/html;charset=utf-8',
  body: rewriteForBasePath(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found | China Medical Guide</title><link rel="stylesheet" href="/style.css"><meta name="robots" content="noindex,follow"></head><body><main><h1>Page not found</h1><p><a href="/">Return to China Medical Guide</a></p></main></body></html>',
  ),
};

const output = path.join(root, 'dist', 'static');
fs.rmSync(output, {recursive: true, force: true});
fs.mkdirSync(output, {recursive: true});
let fileCount = 0;
for (const [route, asset] of Object.entries(assets)) {
  if (!route || route === '/') continue;
  const rel = route.replace(/^\/+/, '');
  const target = path.join(output, rel);
  if (!target.startsWith(output + path.sep)) {
    throw new Error(`Refusing to write outside static output dir: ${route}`);
  }
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, asset.body);
  fileCount += 1;
}

fs.writeFileSync(path.join(output, '.nojekyll'), '');
console.log(`STATIC_EXPORT_OK files=${fileCount} base=${basePath} dir=${output}`);
