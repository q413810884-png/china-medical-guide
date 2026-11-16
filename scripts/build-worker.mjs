import fs from 'node:fs';import vm from 'node:vm';import {auditContent} from './content-audit.mjs';
const assets={};for(const file of ['index.html','app.js','style.css','demo.html','demo.js','methodology.html'])assets['/'+file]={body:fs.readFileSync('public/'+file,'utf8'),type:file.endsWith('.html')?'text/html;charset=utf-8':file.endsWith('.js')?'text/javascript;charset=utf-8':'text/css;charset=utf-8'};
const source=assets['/app.js'].body;const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
const audit=auditContent(hospitals);if(audit.errors.length)throw Error('Content publication blocked:\n'+audit.errors.join('\n'));
assets['/source-manifest.json']={body:JSON.stringify(audit,null,2),type:'application/json;charset=utf-8'};
fs.mkdirSync('content',{recursive:true});fs.writeFileSync('content/source-manifest.json',JSON.stringify(audit,null,2)+'\n');
assets['/index.html'].body=assets['/index.html'].body.replace('<!--SERVER_HOSPITAL_LINKS-->','<ul>'+hospitals.map(h=>'<li><a href="/hospitals/'+h.id+'">'+h.name.replaceAll('&','&amp;').replaceAll('<','&lt;')+' — '+h.city+'</a></li>').join('')+'</ul>');
fs.mkdirSync('dist/server',{recursive:true});const handler=fs.readFileSync('worker/handler.mjs','utf8').replaceAll('export function ','function ');const pages=fs.readFileSync('worker/pages.mjs','utf8').replace('export function renderInfoPage','function renderInfoPage');fs.writeFileSync('dist/server/index.js',pages+'\n'+handler+'\nexport default createHandler('+JSON.stringify(assets)+','+JSON.stringify(hospitals)+',renderInfoPage);\n');
fs.mkdirSync('dist/.openai',{recursive:true});fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
