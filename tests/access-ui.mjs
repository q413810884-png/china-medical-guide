import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
class Element {
 constructor(){this.children=[];this.textContent='';this.style={};this.attributes={};}
 append(...children){this.children.push(...children)}
 replaceChildren(){this.children=[]}
 before(){}
 setAttribute(name,value){this.attributes[name]=value;}
 addEventListener(_,callback){this.click=callback}
}
const button=new Element(),status=new Element(),information=new Element();
const elements={checkAccess:button,accessStatus:status,accessInformation:information};
const created=[];
let response;
let expiryCallback;
let cleanedReturn;
const context={location:{href:'https://test.site/access.html?returned=1&email=SYNTHETIC%40example.com&payment_id=pay_SYNTHETIC&status=succeeded'},history:{replaceState(_state,_title,url){cleanedReturn=url;}},document:{getElementById:id=>elements[id],createElement:()=>{const e=new Element();created.push(e);return e;},addEventListener(){}},setTimeout:callback=>{expiryCallback=callback;return 1},clearTimeout(){},URL,Date,Intl,fetch:async()=>{if(response instanceof Error)throw response;return response}};
vm.runInNewContext(fs.readFileSync('public/access.js','utf8'),context);
const protectedGuideNav=created.find(e=>e.attributes['aria-label']==='Information guides');assert.equal(protectedGuideNav.hidden,true);
assert.equal(cleanedReturn,'/access.html?returned=1');assert.equal(information.children.length,0);
const success={entitlement:{active:true,expiresAt:new Date(Date.now()+86400000).toISOString()},hospitals:[{id:'test',name:'Hospital',city:'City',specialties:[{label:'RETIRED-RANK-FIXTURE',rank:99}],source:'javascript:alert(1)',contactInfo:{text:'Call official reception',checked:'2026-11-20',source:'https://example.com/contact'}}]};
response={ok:true,status:200,json:async()=>success};await button.click();
assert.equal(protectedGuideNav.hidden,false);assert.equal(information.children.length,1);assert(!JSON.stringify(information.children).includes('RETIRED-RANK-FIXTURE'));assert.equal(button.disabled,false);
const article=information.children[0];assert(article.children.some(c=>c.textContent==='Call official reception'));
assert(!article.children.some(c=>String(c.href).startsWith('javascript:')));
assert(article.children.some(c=>c.href==='https://example.com/contact'));
expiryCallback();assert.equal(protectedGuideNav.hidden,true);assert.equal(information.children.length,0);assert.match(status.textContent,/expired/);
for(const code of [401,403,503]){
 information.append(new Element());response={ok:false,status:code};await button.click();
 assert.equal(information.children.length,0);assert.equal(protectedGuideNav.hidden,true);assert.equal(button.disabled,false);
 assert(status.textContent.length>0);if(code===403){assert.doesNotMatch(status.textContent,/Sales are not open/);assert.match(status.textContent,/do not pay again/);}
}
for(const failure of [new Error('offline'),{ok:true,status:200,json:async()=>({entitlement:{active:false},hospitals:[]})}]){
 response=failure;await button.click();assert.equal(information.children.length,0);assert.equal(protectedGuideNav.hidden,true);assert.equal(button.disabled,false);assert.match(status.textContent,/unavailable/);assert.match(status.textContent,/do not pay again/);assert.doesNotMatch(status.textContent,/No payment was taken/);
}
console.log('PASS: access UI DOM simulation: successful rendering, unsafe link exclusion, denial clears data, network/malformed response and retry recovery. Real browser NOT_RUN.');
