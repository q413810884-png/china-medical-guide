const fs=require('fs'),vm=require('vm'),assert=require('assert');
(async()=>{
const nodes={};for(const s of ['#hospital','#orders','#status','#refresh','#createDemo'])nodes[s]={value:'qhtk',innerHTML:'',textContent:'',setAttribute(k,v){this[k]=v},focus(){this.focused=true}};
const downloads=[],controls=[{disabled:false}],requests=[];let queue=[];
const response=(data,status=200,type='application/json')=>({ok:status>=200&&status<300,status,headers:{get:()=>type},json:async()=>data});
const context={document:{querySelector:s=>nodes[s],querySelectorAll:()=>controls,createElement:()=>({click(){downloads.push(this.download)}})},sessionStorage:{getItem(){throw Error('storage blocked')},setItem(){throw Error('storage blocked')},removeItem(){throw Error('storage blocked')}},fetch:async(url,options)=>{requests.push({url,options});const r=queue.shift();if(r instanceof Error)throw r;return r||response({orders:[]})},crypto:require('node:crypto').webcrypto,AbortController,setTimeout,clearTimeout,Blob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},console};
vm.createContext(context);vm.runInContext(fs.readFileSync('public/demo.js','utf8'),context);const settle=async()=>{for(let i=0;i<5;i++)await new Promise(setImmediate)};await settle();
// Storage denied still permits idempotent test creation, without storing personal fields.
queue=[response({order:{id:'created'}},201),response({orders:[]})];nodes['#createDemo'].onsubmit({preventDefault(){}});await settle();const created=requests.find(r=>r.options?.method==='POST');assert(created);assert.equal(JSON.parse(created.options.body).hospital,'qhtk');assert.match(JSON.parse(created.options.body).requestId,/^[0-9a-f-]{36}$/);assert.equal(controls[0].disabled,false);assert.equal(nodes['#orders']['aria-busy'],'false');
// Successful report response must still download when the subsequent list refresh fails.
vm.runInContext("orders=[{id:'one',revision:1,hospital:'qhtk'}]",context);queue=[response({report:'TEST SAMPLE',order:{id:'one'}}),response({error:'Refresh unavailable'},503)];nodes['#orders'].onclick({target:{closest:()=>({dataset:{id:'one',action:'deliver_sample'}})}});await settle();assert.equal(downloads.length,1);assert.match(nodes['#status'].textContent,/Saved operation succeeded/);
// A sign-in HTML response gives a useful session message instead of a JSON parser error.
queue=[response({},200,'text/html')];nodes['#refresh'].onclick();await settle();assert.match(nodes['#status'].textContent,/session could not be verified/);
assert.equal(nodes['#status'].focused,true);assert.equal(controls[0].disabled,false);console.log('PASS: blocked browser storage fallback, UUID retry key, busy-state recovery, report download despite refresh failure, and expired-session HTML handling. DOM mocks, not hosted browser auth.');
})().catch(e=>{console.error(e);process.exit(1)});
