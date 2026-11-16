import fs from 'node:fs';import vm from 'node:vm';
const assets={};for(const file of ['index.html','app.js','style.css','demo.html','demo.js'])assets['/'+file]={body:fs.readFileSync('public/'+file,'utf8'),type:file.endsWith('.html')?'text/html;charset=utf-8':file.endsWith('.js')?'text/javascript;charset=utf-8':'text/css;charset=utf-8'};
const source=assets['/app.js'].body;const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
fs.mkdirSync('dist/server',{recursive:true});const handler=fs.readFileSync('worker/handler.mjs','utf8').replace('export function createHandler','function createHandler');fs.writeFileSync('dist/server/index.js',handler+'\nexport default createHandler('+JSON.stringify(assets)+','+JSON.stringify(hospitals)+');\n');
fs.mkdirSync('dist/.openai',{recursive:true});fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
