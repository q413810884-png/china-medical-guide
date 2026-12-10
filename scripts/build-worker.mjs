import {renderAcquisitionPages,withAcquisitionNavigation,withSocialMetadata} from './acquisition-pages.mjs';
import {renderConditionSearchPage} from './condition-search-page.mjs';
import fs from 'node:fs';import vm from 'node:vm';import {auditContent} from './content-audit.mjs';import {renderServicePages} from './service-pages.mjs';
import {auditConditionTopics} from './condition-audit.mjs';
import {createHash} from 'node:crypto';
import {withServiceNavigationHTML} from '../worker/service-navigation.mjs';
const assets={};for(const file of ['operations.html','operations-report.js','operations.js','language.html','discovery.html','discovery.js','index.html','app.js','style.css','demo.html','demo.js','access.html','access.js','purchase.js','access-guard.js','payment-test.html','payment-test.js','methodology.html','journey.html','journey.js','budget.html','budget.js','budget-planning.js','googlea904a654921ce9e6.html'])assets['/'+file]={body:fs.readFileSync('public/'+file,'utf8'),type:file.endsWith('.html')?'text/html;charset=utf-8':file.endsWith('.js')?'text/javascript;charset=utf-8':'text/css;charset=utf-8'};
for(const path of ['/discovery.html','/access.html'])assets[path].body=assets[path].body.replace('</body>','<script src="/operations.js" defer></script></body>');
const source=assets['/app.js'].body;const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const navigationTopics=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';conditionTopics');
const conditionNavigation=auditConditionTopics(navigationTopics,hospitals);
// Public coverage contains only department availability, never hospital records.
const publicCoverage=navigationTopics.map(t=>({aliases:t.aliases,departments:t.departments.map(name=>({name,adult:hospitals.some(h=>(h.categoryTags||[]).includes(name)),child:hospitals.some(h=>(h.categoryTags||[]).includes(name)&&(h.categoryTags||[]).includes('Pediatrics'))}))}));
assets['/discovery.html'].body=assets['/discovery.html'].body.replace('<!--DISCOVERY_COUNTS-->',hospitals.length+' hospital records · '+new Set(hospitals.map(h=>h.city)).size+' cities · '+navigationTopics.length+' condition topics');
assets['/discovery.js'].body=assets['/discovery.js'].body.replace('/*PUBLIC_CONDITION_COVERAGE*/[]',()=>JSON.stringify(publicCoverage));

const offer=JSON.parse(fs.readFileSync(new URL('../content/service-offer.json',import.meta.url),'utf8'));
Object.assign(assets,renderServicePages(offer,hospitals));
assets['/conditions.html']=renderConditionSearchPage(navigationTopics);
const acquisitionContent=JSON.parse(fs.readFileSync(new URL('../content/acquisition-guides.json',import.meta.url),'utf8'));
const acquisitionAssets=renderAcquisitionPages(acquisitionContent,{offer,hospitals});
Object.assign(assets,acquisitionAssets);
const hospitalPreviewPaths=hospitals.map(h=>'/hospitals/'+h.id);
const publicDiscoveryPaths=['/','/conditions.html','/language.html',...Object.keys(acquisitionAssets),...hospitalPreviewPaths];
for(const path of publicDiscoveryPaths){const asset=assets[path==='/'?'/discovery.html':path];if(!asset)continue;asset.body=withSocialMetadata(withAcquisitionNavigation(asset.body,acquisitionContent.guides,path),path);}
const optionsMarker='/*DIRECTORY_HOSPITAL_OPTIONS*/[]';
if(assets['/demo.js'].body.split(optionsMarker).length!==2)throw Error('Expected one demo directory marker');
assets['/demo.js'].body=assets['/demo.js'].body.replace(optionsMarker,()=>JSON.stringify(hospitals.map(h=>[h.id,h.name])));
assets['/hainan.js']={body:fs.readFileSync('public/hainan.js','utf8'),type:'text/javascript;charset=utf-8'};
assets['/records-outline.txt']={body:fs.readFileSync('public/records-outline.txt','utf8'),type:'text/plain;charset=utf-8'};
assets['/budget-outline.txt']={body:fs.readFileSync('public/budget-outline.txt','utf8'),type:'text/plain;charset=utf-8'};
assets['/llms.txt']={body:fs.readFileSync('public/llms.txt','utf8'),type:'text/plain;charset=utf-8'};
assets['/hainan.html']={body:fs.readFileSync('public/hainan.html','utf8').replace('</main>','<section id="hainan-purpose"><!--GUIDE:hainan-purpose--></section><section id="hainan-expansion"><!--GUIDE:hainan-expansion--></section></main>'),type:'text/html;charset=utf-8'};
assets['/preparation.html']={body:fs.readFileSync('public/preparation.html','utf8').replace('</main>','<section id="records-preparation"><!--GUIDE:records-preparation--></section></main>'),type:'text/html;charset=utf-8'};
const guides = JSON.parse(fs.readFileSync(new URL("../content/guides.json", import.meta.url), "utf8"));
assets['/hainan.html'].body=assets['/hainan.html'].body.replace('This page has not implemented a complete passport-country lookup.','Use the country selector to check the sourced list; other entry conditions still require confirmation.').replace('</body>','<script src="/hainan.js"></script></body>');
const audit=auditContent(hospitals,new Date(),guides);if(audit.errors.length)throw Error('Content publication blocked:\n'+audit.errors.join('\n'));
audit.conditionNavigation=conditionNavigation;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
for (const guide of audit.guides) {
 const page = assets[(guide.id.startsWith('hospital-')||guide.id==='transit-country-list'||guide.id.startsWith('visa-care-'))?'/journey.html':guide.id.startsWith('hainan-')?'/hainan.html':guide.id==='records-preparation'?'/preparation.html':'/methodology.html'];
 const marker = '<!--GUIDE:' + guide.id + '-->';
 if (page.body.split(marker).length !== 2) throw Error('Expected one source citation for ' + guide.id);
 const dateLabel = new Intl.DateTimeFormat('en-US', {dateStyle: 'long', timeZone: 'UTC'});
 const reviewed = new Date(guide.reviewedUTC);
 const reviewDue = new Date(reviewed.getTime() + 7 * 86400000);
 const publication = guide.publicationDate ? dateLabel.format(new Date(guide.publicationDate)) : 'not established';
 page.body = page.body.replace(marker, () =>
  '<p>Source publication or update date: ' + publication + '. Webpage checked ' + dateLabel.format(reviewed) +
  ' (UTC). Recheck by ' + dateLabel.format(reviewDue) + ' (UTC). This does not refresh any hospital price record.</p>' +
  '<p>Scope: ' + escape(guide.scope) + '</p><p><a href="' + escape(guide.source) +
  '" target="_blank" rel="noopener noreferrer">' + escape(guide.name) + ' (opens new tab)</a></p>');
}
if (assets['/methodology.html'].body.includes('<!--GUIDE:')) throw Error('Editorial guide is missing source metadata');
const origin='https://careatlas-china-liyue.exquisitegem1.chatgpt.site';
for(const path of ['/preparation.html','/hainan.html'])assets[path].body=assets[path].body.replace('content="noindex,nofollow"','content="index,follow"').replace('</head>','<link rel="canonical" href="'+origin+path+'"></head>');
const pageModifications=new Map(acquisitionContent.guides.map(guide=>[guide.path,guide.lastModified]));
if(acquisitionContent.homeLastModified)pageModifications.set('/',acquisitionContent.homeLastModified);
const sitemapPaths=[...new Set([...publicDiscoveryPaths,'/methodology.html','/journey.html','/budget.html','/preparation.html','/hainan.html',...hospitals.map(h=>'/hospitals/'+h.id)])];
const sitemapEntries=sitemapPaths.map(path=>{
 const modified=pageModifications.get(path);
 return '<url><loc>'+origin+path+'</loc>'+(modified?'<lastmod>'+modified+'</lastmod>':'')+'</url>';
});
assets['/sitemap.xml']={type:'application/xml;charset=utf-8',body:'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemapEntries.join('')+'</urlset>'};
assets['/source-manifest.json']={body:JSON.stringify(audit,null,2),type:'application/json;charset=utf-8'};
fs.mkdirSync('content',{recursive:true});fs.writeFileSync('content/source-manifest.json',JSON.stringify(audit,null,2)+'\n');
assets['/index.html'].body=assets['/index.html'].body.replace('<!--SERVER_HOSPITAL_LINKS-->','<nav aria-label="Preparation resources"><p><a href="/preparation.html">Prepare documents for the hospital</a></p><p><a href="/hainan.html">Hainan entry policy and country list</a></p><p><a href="/records-outline.txt" download>Download blank records outline</a> · <a href="/budget-outline.txt" download>Download blank budget worksheet</a> · <a href="/budget.html">Check your entered budget</a></p></nav><!--SERVER_HOSPITAL_LINKS-->');
assets['/index.html'].body=assets['/index.html'].body.replace('<!--SERVER_HOSPITAL_LINKS-->','<ul>'+hospitals.map(h=>'<li><a href="/hospitals/'+h.id+'">'+h.name.replaceAll('&','&amp;').replaceAll('<','&lt;')+' — '+h.city+'</a></li>').join('')+'</ul>');
assets['/index.html'].body=assets['/index.html'].body.replace('<!--SERVER_HOSPITAL_LINKS-->','').replace('</main>','<p><a href="/conditions.html">Condition and department guide for researching hospitals in China</a></p></main>');
const assetVersion=file=>createHash('sha256').update(assets['/'+file].body).digest('hex').slice(0,12);
for(const [path,asset] of Object.entries(assets))if(path.endsWith('.html'))asset.body=withServiceNavigationHTML(asset.body).replace(/((?:href|src)="\/?)([a-z][a-z0-9-]*\.(?:js|css))(?:\?[^"]*)?"/g,(original,prefix,file)=>assets['/'+file]?prefix+file+'?v='+assetVersion(file)+'"':original);
const accessCode=['worker/access.mjs','worker/access-store.mjs'].map(file=>fs.readFileSync(file,'utf8').replaceAll('export function ','function ').replaceAll('export const ','const ')).join('\n');
const sandboxCode=['worker/visitor-signature.mjs','worker/operations-metrics.mjs','worker/budget-rate.mjs','worker/information-privacy.mjs','worker/service-navigation.mjs','worker/payment-match.mjs','worker/information-orders.mjs','worker/dodo-provider.mjs','worker/dodo-checkout.mjs','worker/information-review.mjs','worker/information-refund-recovery.mjs','worker/information-refund-store.mjs','worker/information-test-routes.mjs'].map(file=>fs.readFileSync(file,'utf8').replace(/^import .*;\r?\n/gm,'').replace(/\bexport\s+(?=(?:async\s+)?function|const)/g,'')).join('\n');
// Isolated lexical scope keeps LIVE helper names separate from TEST/default code.
const liveCode='const createInformationLiveRoutes = (()=>{\n'+['scripts/lib/live-provider-preparation.mjs','scripts/lib/live-repurchase-preparation.mjs','scripts/lib/live-unpaid-checkouts.mjs','scripts/lib/live-checkout-preparation.mjs','scripts/lib/live-delivery-preparation.mjs','scripts/lib/live-http-preparation.mjs','worker/information-live-routes.mjs'].map(file=>fs.readFileSync(file,'utf8').replace(/^import .*;\r?\n/gm,'').replace(/\bexport\s+(?=(?:async\s+)?function|const)/g,'')).join('\n')+'\nreturn createInformationLiveRoutes;})();\n';
fs.mkdirSync('dist/server',{recursive:true});const handler=fs.readFileSync('worker/handler.mjs','utf8').replaceAll('export function ','function ').replaceAll('src="/access-guard.js"','src="/access-guard.js?v='+assetVersion('access-guard.js')+'"');const pages=fs.readFileSync('worker/pages.mjs','utf8').replace(/^import .*;\r?\n/gm,'').replaceAll('export function ','function ').replaceAll('export const ','const ').replaceAll('href="/style.css"','href="/style.css?v='+assetVersion('style.css')+'"');fs.writeFileSync('dist/server/index.js',accessCode+'\n'+sandboxCode+'\n'+liveCode+'\n'+pages+'\n'+handler+'\nexport default createHandler('+JSON.stringify(assets)+','+JSON.stringify(hospitals)+',renderInfoPage,evaluateAccess,createAccessStore,createInformationTestRoutes,(h)=>createInformationLiveRoutes(h,'+JSON.stringify(offer)+'),exportInformationRecords,readBudgetRate,'+JSON.stringify(publicDiscoveryPaths)+',createOperationsMetrics,renderHospitalPreviewPage);\n');
fs.mkdirSync('dist/.openai',{recursive:true});fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
