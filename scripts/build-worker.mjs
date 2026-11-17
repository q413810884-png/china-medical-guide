import fs from 'node:fs';import vm from 'node:vm';import {auditContent} from './content-audit.mjs';
const assets={};for(const file of ['index.html','app.js','style.css','demo.html','demo.js','methodology.html','journey.html','journey.js','googlea904a654921ce9e6.html'])assets['/'+file]={body:fs.readFileSync('public/'+file,'utf8'),type:file.endsWith('.html')?'text/html;charset=utf-8':file.endsWith('.js')?'text/javascript;charset=utf-8':'text/css;charset=utf-8'};
const source=assets['/app.js'].body;const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const guides = JSON.parse(fs.readFileSync(new URL("../content/guides.json", import.meta.url), "utf8"));
const audit=auditContent(hospitals,new Date(),guides);if(audit.errors.length)throw Error('Content publication blocked:\n'+audit.errors.join('\n'));
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
for (const guide of audit.guides) {
 const page = assets['/methodology.html'];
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
assets['/sitemap.xml']={type:'application/xml;charset=utf-8',body:'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/','/methodology.html','/journey.html',...hospitals.map(h=>'/hospitals/'+h.id)].map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>'};
assets['/source-manifest.json']={body:JSON.stringify(audit,null,2),type:'application/json;charset=utf-8'};
fs.mkdirSync('content',{recursive:true});fs.writeFileSync('content/source-manifest.json',JSON.stringify(audit,null,2)+'\n');
assets['/index.html'].body=assets['/index.html'].body.replace('<!--SERVER_HOSPITAL_LINKS-->','<ul>'+hospitals.map(h=>'<li><a href="/hospitals/'+h.id+'">'+h.name.replaceAll('&','&amp;').replaceAll('<','&lt;')+' — '+h.city+'</a></li>').join('')+'</ul>');
fs.mkdirSync('dist/server',{recursive:true});const handler=fs.readFileSync('worker/handler.mjs','utf8').replaceAll('export function ','function ');const pages=fs.readFileSync('worker/pages.mjs','utf8').replace('export function renderInfoPage','function renderInfoPage');fs.writeFileSync('dist/server/index.js',pages+'\n'+handler+'\nexport default createHandler('+JSON.stringify(assets)+','+JSON.stringify(hospitals)+',renderInfoPage);\n');
fs.mkdirSync('dist/.openai',{recursive:true});fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
