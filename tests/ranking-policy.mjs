import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import handler from '../dist/server/index.js';
import {renderSampleReport} from '../worker/handler.mjs';
const source=fs.readFileSync('public/app.js','utf8');
const hospitals=vm.runInNewContext(source.slice(0,source.indexOf('function chinaDay'))+';data');
for(const h of hospitals){assert(!Object.hasOwn(h,'specialties'));assert(!Object.hasOwn(h,'rank'));}
const origin='https://careatlas-china-liyue.exquisitegem1.chatgpt.site';
const sitemap=await (await handler.fetch(new Request(origin+'/sitemap.xml'),{})).text();
for(const path of ['/app.js','/source-manifest.json','/',...hospitals.map(h=>'/hospitals/'+h.id)]){
 const response=await handler.fetch(new Request(origin+path),{});assert.equal(response.status,200,path);
 const body=await response.text();assert.doesNotMatch(body,/reputation\s*#|specialty reputation|news2023-1|"rank"\s*:/i,path);
 if(path.startsWith('/hospitals/'))assert(body.includes('href="https://fdygs.q-health.cn/"'));
}
const legacy={...hospitals[0],source:'https://fdygs.q-health.cn/news2023-1.aspx',specialties:[{label:'Retired fixture',rank:99,year:2099,region:'Synthetic'}]};
const before=JSON.stringify(legacy),report=renderSampleReport(legacy);
assert.doesNotMatch(report,/Retired fixture|reputation\s*#|news2023|2099/);
assert(report.includes('https://fdygs.q-health.cn/'));
assert.equal(JSON.stringify(legacy),before,'Rendering must not alter private stored snapshots');
assert.equal(hospitals.length,30);assert(sitemap.includes('/hospitals/tiantan'));
console.log('PASS: public script, manifest, every hospital page and new legacy-snapshot reports omit ranking data; official external link and hospital records remain. Local Worker checks only.');
