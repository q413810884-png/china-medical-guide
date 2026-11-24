const fs=require('fs'),vm=require('vm'),assert=require('assert');
const nodes={};for(const s of ['#modal','#modalContent','#search','#city','#specialty','#feeEvidence','#results','#coverage','#count','#cards','#reset','#openSaved','#close','#liaisonForm','#draftError','#saveDraft','#editDraft','#conditionInput','#findCondition','#conditionConfirm','#conditionTopic','#conditionSource','#conditionDepartment','#conditionAge','#showConditionHospitals','#conditionStatus','#browseDirectory','#explore'])nodes[s]={value:'',innerHTML:'',textContent:'',listeners:{},addEventListener(t,fn){this.listeners[t]=fn},showModal(){this.open=true},close(){this.open=false}};
const listeners={};const downloads=[];const blobs=[];const context={document:{querySelector:s=>nodes[s],createElement:()=>({click(){downloads.push(this.download)}}),addEventListener:(k,v)=>listeners[k]=v},localStorage:{getItem:()=>null,setItem(){}},console,Blob,URL:{createObjectURL:b=>{blobs.push(b);return 'blob:mock'},revokeObjectURL(){}},setTimeout:fn=>fn(),FormData:class{constructor(form){this.values=form.values}get(k){return this.values[k]}getAll(k){return this.values[k]||[]}},alert(){}};vm.createContext(context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../public/app.js'),'utf8'),context);
assert.match(nodes['#results'].textContent,/30 source/);nodes['#city'].value='Beijing';nodes['#city'].listeners.change();assert.match(nodes['#results'].textContent,/6 source/);assert.match(nodes['#cards'].innerHTML,/CNY 900/);nodes['#search'].value='missing';nodes['#search'].listeners.input();assert.match(nodes['#cards'].innerHTML,/No records match/);nodes['#reset'].onclick();assert.match(nodes['#results'].textContent,/30 source/);
const click=b=>listeners.click({target:{closest:()=>b}});click({dataset:{save:'pumch'}});assert.equal(nodes['#count'].textContent,1);click({dataset:{save:'pumch'}});assert.equal(nodes['#count'].textContent,0);click({dataset:{detail:'pumch'}});assert(nodes['#modal'].open);assert.match(nodes['#modalContent'].innerHTML,/Not a general hospital fee/);nodes['#close'].onclick();assert(!nodes['#modal'].open);click({dataset:{plan:'Seven-day full-site access'}});assert.match(nodes['#modalContent'].innerHTML,/168 consecutive hours/);assert.doesNotMatch(nodes['#modalContent'].innerHTML,/Live checkout is not enabled|NOT FOR SALE|Sales are closed/);nodes['#close'].onclick();vm.runInContext('liaison()',context);assert.match(nodes['#modalContent'].innerHTML,/Nothing is submitted/);assert.match(nodes['#modalContent'].innerHTML,/Do not enter a diagnosis/);assert.equal(typeof nodes['#liaisonForm'].onsubmit,'function');nodes['#close'].onclick();nodes['#openSaved'].onclick();assert.match(nodes['#modalContent'].innerHTML,/No hospitals saved yet/);console.log('PASS: render, city/text filters, empty state, reset, repeated save/remove, detail scope, close, current access-scope dialog. DOM mock only; visual/browser QA not run.');

assert.equal(vm.runInContext("feeStatus(data[0],'2026-11-17').startsWith('Dated example')",context),true);assert.equal(vm.runInContext("feeStatus(data[0],'2026-11-18').startsWith('Historical example')",context),true);assert.equal(vm.runInContext("feeValue(data[0],'2026-11-18')",context),'Historical: CNY 900');assert.equal(vm.runInContext("chinaDay(new Date('2026-11-17T16:00:00Z'))",context),'2026-11-18');click({dataset:{detail:'pkuph'}});assert.match(nodes['#modalContent'].innerHTML,/current-price guarantee/);nodes['#close'].onclick();click({dataset:{detail:'friendship'}});assert.match(nodes['#modalContent'].innerHTML,/does not mean the entire hospital/);console.log('PASS: 30 records; Beijing count 6; dated fee changes after service date in China time; new pricing scope and center-only emergency limitation.');

assert.match(vm.runInContext("buildLiaisonDraft('pkuph',['registration','fees'],'2026-11-16')",context),/UNSENT DRAFT/);assert.match(vm.runInContext("buildLiaisonDraft('pkuph',['registration'],'2026-11-16')",context),/english.pkuph.cn/);assert.throws(()=>vm.runInContext("buildLiaisonDraft('invalid',['fees'])",context));assert.throws(()=>vm.runInContext("buildLiaisonDraft('pkuph',[])",context));assert.throws(()=>vm.runInContext("buildLiaisonDraft('pkuph',['diagnosis'])",context));assert.match(vm.runInContext("freshness(data[0],'2026-11-23')",context),/overdue/);assert.doesNotMatch(vm.runInContext("freshness(data[0],'2026-11-22')",context),/overdue/);console.log('PASS: request allowlist, unknown hospital/question rejection, empty-question rejection, source included, stale-review boundary.');

vm.runInContext('liaison()',context);nodes['#liaisonForm'].values={hospital:'pkuph',question:[]};nodes['#liaisonForm'].onsubmit({preventDefault(){},target:nodes['#liaisonForm']});assert.match(nodes['#draftError'].textContent,/at least one/);nodes['#liaisonForm'].values={hospital:'pkuph',question:['fees']};nodes['#liaisonForm'].onsubmit({preventDefault(){},target:nodes['#liaisonForm']});assert.match(nodes['#modalContent'].innerHTML,/REVIEW · STILL UNSENT/);nodes['#saveDraft'].onclick();assert.equal(downloads.at(-1),'hospital-liaison-request.txt');assert.equal(blobs.at(-1).type,'text/plain;charset=utf-8');nodes['#editDraft'].onclick();assert.match(nodes['#modalContent'].innerHTML,/Prepare a liaison request/);console.log('PASS: empty selection feedback, review-before-download, Blob creation and filename, start-over. Still DOM mock, not browser download QA.');

for (const id of ['shufh','qhtk','gzufh']) {click({dataset:{detail:id}});assert(nodes['#modalContent'].innerHTML.includes(vm.runInContext('data.find(h=>h.id==='+JSON.stringify(id)+').checked',context)));assert.match(nodes['#modalContent'].innerHTML,/effective date: not established/i);}
click({dataset:{detail:'qhtk'}});assert.match(nodes['#modalContent'].innerHTML,/NOT treatment cost/);assert.equal(vm.runInContext("data.find(h=>h.id==='qhtk').priceType",context),'deposit');
click({dataset:{detail:'shufh'}});assert.match(nodes['#modalContent'].innerHTML,/exclude potential discounts/);
click({dataset:{detail:'gzufh'}});assert.match(nodes['#modalContent'].innerHTML,/does not establish that every medical record/);
click({dataset:{detail:'pumch'}});assert.match(nodes['#modalContent'].innerHTML,/2026-04-07/);assert.match(nodes['#modalContent'].innerHTML,/does not refresh/);assert.equal(vm.runInContext("data[0].checked",context),'2026-11-15');
click({dataset:{detail:'hku'}});assert.match(nodes['#modalContent'].innerHTML,/Selected consultation and bed rows/);
const publicFiles=fs.readdirSync(require('path').join(__dirname,'../public'));assert(!publicFiles.filter(f=>!['payment-test.html','payment-test.js'].includes(f)).some(f=>/order-domain|payment|paypal/i.test(f)));assert(!/simulate_paid|simulate_refund|saveVerifiedAccessEvent|DODO_INFORMATION_API_KEY/.test(fs.readFileSync('public/payment-test.js','utf8')));assert(!fs.readFileSync(require('path').join(__dirname,'../public/app.js'),'utf8').includes('applyTestPayment'));
console.log('PASS: new source dates, deposit isolation, language limits, independent contact provenance, unresolved-source status and simulator not in public assets.');

assert.equal(nodes['#modal'].scrollTop,0); console.log('PASS: dialog content resets to top for review.');

click({dataset:{detail:'pkuih'}});assert.match(nodes['#modalContent'].innerHTML,/acknowledgment is NOT a confirmed appointment/);assert.match(nodes['#modalContent'].innerHTML,/not other Peking University hospitals/);assert.match(nodes['#modalContent'].innerHTML,/Publication date is not stated/);assert.match(nodes['#modalContent'].innerHTML,/never to this preview/);

const worksheet = vm.runInContext("buildLiaisonDraft('pkuph',['fees','registration','fees'],'2026-11-16')",context);
assert.match(worksheet, /OPERATOR WORKSHEET — ALL QUESTIONS PENDING/);
assert.equal((worksheet.match(/Status: Pending/g) || []).length, 2);
assert.equal((worksheet.match(/Checked date \(UTC\):/g) || []).length, 2);
assert.doesNotMatch(worksheet, /Appointment availability and required documents/);

// Combined filters, bilingual discovery, missing coverage, reset and saved evidence.
nodes['#reset'].onclick();nodes['#specialty'].value='Ophthalmology';nodes['#specialty'].listeners.change();assert.match(nodes['#results'].textContent,/3 source/);
nodes['#city'].value='Guangzhou';nodes['#city'].listeners.change();assert.match(nodes['#results'].textContent,/1 source/);assert.match(nodes['#cards'].innerHTML,/中山大学中山眼科中心/);
nodes['#search'].value='眼科';nodes['#search'].listeners.input();assert.match(nodes['#results'].textContent,/1 source/);
nodes['#city'].value='Beijing';nodes['#city'].listeners.change();assert.match(nodes['#results'].textContent,/0 source/);assert.match(nodes['#cards'].innerHTML,/not that care is unavailable/);
nodes['#reset'].onclick();assert.equal(nodes['#specialty'].value,'');assert.match(nodes['#results'].textContent,/30 source/);
click({dataset:{detail:'szthird'}});assert.doesNotMatch(nodes['#modalContent'].innerHTML,/reputation #|news2023/);assert.match(nodes['#modalContent'].innerHTML,/does not prove the outpatient service/);
assert.match(vm.runInContext("specialtyText(data[0])",context),/Ranking data is not reproduced/);
click({dataset:{save:'zoc'}});nodes['#openSaved'].onclick();assert.doesNotMatch(nodes['#modalContent'].innerHTML,/reputation #/);assert(nodes['#modalContent'].innerHTML.includes('href="https://fdygs.q-health.cn/"'));assert.match(nodes['#modalContent'].innerHTML,/Service categories and external ranking inquiry/);click({dataset:{},id:'download'});
blobs.at(-1).text().then(text=>{assert.match(text,/https:\/\/fdygs.q-health.cn\//);assert.doesNotMatch(text,/reputation #|news2023/)});
console.log('PASS: independently sourced filters, external ranking inquiry and rank-free comparison/worksheet. DOM mock.');

nodes['#reset'].onclick();assert.match(nodes['#coverage'].textContent,/30 hospitals · Beijing 6 · Shanghai 8 · Guangzhou 4 · Shenzhen 4 · Chengdu 1 · Wuhan 1 · Tianjin 1 · Changsha 1 · Chongqing 1 · Nanjing 1 · Nantong 1 · Xi'an 1/);
assert.match(nodes['#specialty'].innerHTML,/value="Pediatrics">Pediatrics \(5\)/);
nodes['#specialty'].value='Pediatrics';nodes['#specialty'].listeners.change();assert.match(nodes['#results'].textContent,/5 source/);
for(const city of ['Beijing','Shanghai','Guangzhou','Shenzhen']){nodes['#city'].value=city;nodes['#city'].listeners.change();assert.match(nodes['#results'].textContent,city==='Shanghai'?/2 source/:/1 source/);}
nodes['#reset'].onclick();nodes['#search'].value='儿童';nodes['#search'].listeners.input();assert.match(nodes['#results'].textContent,/5 source/);
click({dataset:{detail:'bch'}});assert.match(nodes['#modalContent'].innerHTML,/href="\/hospitals\/bch#booking"/);
assert.match(vm.runInContext("bookingText(data.find(h=>h.id==='hku'))",context),/ordinary outpatient/);
console.log('PASS: city/department coverage counts, four pediatric filters, Chinese search and official-guide navigation. DOM mock only.');
for(const [name,id] of [['北京大学国际医院','pkuih'],['香港大学深圳医院','hku'],['上海和睦家医院','shufh'],['广州和睦家医院','gzufh'],['深圳前海泰康医院','qhtk']]){
 nodes['#reset'].onclick();nodes['#search'].value=name;nodes['#search'].listeners.input();
 assert.match(nodes['#results'].textContent,/1 source/);assert(nodes['#cards'].innerHTML.includes('data-detail="'+id+'"'),name);
}
nodes['#reset'].onclick();

const hospitalFees=vm.runInContext("feeItemsText(data.find(h=>h.id==='shchildren'))",context);assert.match(hospitalFees,/CNY 15 additional/);assert.match(hospitalFees,/CNY 1,200/);assert.match(hospitalFees,/2026-11-20/);
const admissionDraft=vm.runInContext("buildLiaisonDraft('shchildren',['outpatient','inpatient'],'2026-11-16')",context);assert.match(admissionDraft,/ward\/nursing/);assert.match(admissionDraft,/physician grade/);assert.equal((admissionDraft.match(/Status: Pending/g)||[]).length,2);
console.log('PASS: outpatient and admission request scope plus detailed comparison worksheet fields.');

nodes['#reset'].onclick();assert.match(nodes['#city'].innerHTML,/Chengdu/);nodes['#city'].value='Chengdu';nodes['#city'].listeners.change();assert.match(nodes['#results'].textContent,/1 source/);assert.match(nodes['#cards'].innerHTML,/West China Hospital/);nodes['#search'].value='四川大学华西医院';nodes['#search'].listeners.input();assert.match(nodes['#results'].textContent,/1 source/);nodes['#reset'].onclick();

const compareEvidence=vm.runInContext("comparisonHTML(data.find(h=>h.id==='qhtk'))",context);assert.match(compareEvidence,/Advance deposit evidence/);assert.match(compareEvidence,/not a daily ward fee/);assert.match(compareEvidence,/extension 9371/);assert.match(compareEvidence,/Hospital payment and insurance/);
const noEvidence=vm.runInContext("comparisonHTML(data.find(h=>h.id==='westchina'))",context);assert.match(noEvidence,/No structured item reviewed/);assert.doesNotMatch(noEvidence,/CNY 0/);assert.match(noEvidence,/Full hospital record/);
assert.match(vm.runInContext("separateReview('2026-11-16','2026-11-24')",context),/overdue/);assert.doesNotMatch(vm.runInContext("separateReview('2026-11-16','2026-11-23')",context),/overdue/);

nodes['#reset'].onclick();nodes['#city'].value='Wuhan';nodes['#city'].listeners.change();assert.match(nodes['#results'].textContent,/1 source/);assert.match(nodes['#cards'].innerHTML,/华中科技大学同济医学院附属同济医院/);nodes['#search'].value='上海同济';nodes['#search'].listeners.input();assert.match(nodes['#results'].textContent,/0 source/);nodes['#reset'].onclick();

assert.equal(vm.runInContext("contactChannelHref({type:'phone',value:'+861069006999'})",context),'tel:+861069006999');assert.equal(vm.runInContext("contactChannelHref({type:'email',value:'ims@tjh.tjmu.edu.cn'})",context),'mailto:ims@tjh.tjmu.edu.cn');
for(const value of ['javascript:bad','test@example.com?body=bad','test@example.com\nBcc:bad'])assert.equal(vm.runInContext('contactChannelHref('+JSON.stringify({type:'email',value})+')',context),null);
assert.match(vm.runInContext("comparisonHTML(data.find(h=>h.id==='pkuih'))",context),/href="tel:\+861069006999"/);

// Fee evidence filters preserve city intersection, avoid treating clinician daily charges as beds, and reset.
nodes["#reset"].onclick();nodes["#feeEvidence"].value="ward";nodes["#feeEvidence"].listeners.change();assert(nodes["#cards"].innerHTML.includes("Hong Kong"));assert(!nodes["#cards"].innerHTML.includes("Huashan Hospital"));nodes["#city"].value="Beijing";nodes["#city"].listeners.change();assert.match(nodes["#cards"].innerHTML,/People.s Hospital/);nodes["#city"].value="Changsha";nodes["#city"].listeners.change();assert.match(nodes["#cards"].innerHTML,/No records match/);nodes["#reset"].onclick();assert.equal(nodes["#feeEvidence"].value,"");assert.match(nodes["#results"].textContent,/30 source/);console.log("PASS: fee-category and city intersections, empty state and reset; published examples are not current quotes.");

const feeOverview=vm.runInContext("feeEvidenceSummary(data.find(h=>h.id==='hku'))",context);assert.match(feeOverview,/4 outpatient consultation examples/);assert.match(feeOverview,/13 bed\/room examples/);assert.match(feeOverview,/3 inpatient service examples/);assert.match(feeOverview,/Historical or undated/);assert.equal(vm.runInContext("feeEvidenceSummary(data.find(h=>h.id==='njgulou'))",context),'');assert.match(vm.runInContext("feeEvidenceSummary(data.find(h=>h.id==='qhtk'))",context),/deposit \(advance payment\)/);nodes["#reset"].onclick();assert.match(nodes["#cards"].innerHTML,/class="fee-evidence"/);console.log("PASS: card fee evidence categories, deposits and historical/undated limits; no price totals inferred.");

const followupDraft=vm.runInContext("buildLiaisonDraft('xian-gaoxin',['companion','followup','accessibility'],'2026-11-20')",context);
assert.match(followupDraft,/guardian access/);assert.match(followupDraft,/cross-border restrictions, fees and record handover/);assert.match(followupDraft,/assistance charges/);
assert.match(followupDraft,/\+86 29 88330088/);assert.match(followupDraft,/https:\/\/www.gxyy.cn\/single-150.aspx/);assert.match(followupDraft,/https:\/\/wechat.imc-xa.cn\/gxhtml\//);
assert.equal((followupDraft.match(/Status: Pending/g)||[]).length,3);assert.match(followupDraft,/UNSENT DRAFT/);assert.match(followupDraft,/No hospital contacted/);assert.match(followupDraft,/Do not add medical records/);
console.log('PASS: companion, follow-up and access questions retain pending status, cited contacts and booking limits in the unsent draft. DOM mock only.');

for(const [query,count] of [['上海',8],['儿科',5],['耳鼻喉',4],['ENT',4],['ＥＮＴ',4],['Shanghai ENT',1],['上海 儿科',2],["Xi’an",1],['ENT missing',0]]){
 nodes['#reset'].onclick();nodes['#search'].value=query;nodes['#search'].listeners.input();assert.match(nodes['#results'].textContent,new RegExp('^'+count+' source'),query);
}
nodes['#reset'].onclick();nodes['#search'].value='儿科';nodes['#search'].listeners.input();nodes['#city'].value='Beijing';nodes['#city'].listeners.change();assert.match(nodes['#results'].textContent,/^1 source/);
assert(!vm.runInContext("matchesHospital(data.find(h=>h.id==='pumch'),'ENT','','')",context),'ENT must not match patient or center substrings');
nodes['#reset'].onclick();assert.match(nodes['#results'].textContent,/^30 source/);
console.log('PASS: Chinese city/specialty aliases, English word prefixes, combined terms, full-width text, smart apostrophe, filter intersection and reset. Search is not clinical triage.');

// Patient-first navigation: explicit department/context, no guessing or persistence.
assert.equal(vm.runInContext("lookupCondition('  白内障  ').id",context),'cataract');
assert.equal(vm.runInContext("lookupCondition('LUNG CANCER').id",context),'lung-cancer');
for(const q of ['no cancer','not lung cancer','肺癌不是','头疼','<script>','lung cancer and cataract'])assert.equal(vm.runInContext('lookupCondition('+JSON.stringify(q)+')',context),null);
nodes['#conditionInput'].value='白内障';nodes['#findCondition'].onclick();assert.equal(nodes['#conditionConfirm'].hidden,false);assert.equal(nodes['#explore'].hidden,true);
nodes['#showConditionHospitals'].onclick();assert.match(nodes['#conditionStatus'].textContent,/Confirm/);
nodes['#conditionDepartment'].value='Ophthalmology';nodes['#conditionAge'].value='adult';nodes['#showConditionHospitals'].onclick();assert.equal(nodes['#explore'].hidden,false);assert.match(nodes['#cards'].innerHTML,/Why shown: listed Ophthalmology/);assert.doesNotMatch(nodes['#cards'].innerHTML,/Beijing Children/);
nodes['#city'].value='Beijing';nodes['#city'].listeners.change();assert.match(nodes['#cards'].innerHTML,/No records match/);
nodes['#reset'].onclick();assert.equal(nodes['#specialty'].value,'Ophthalmology');
nodes['#conditionAge'].value='child';nodes['#showConditionHospitals'].onclick();assert.match(nodes['#cards'].innerHTML,/No records match/);
nodes['#conditionInput'].value='unknown disease';nodes['#findCondition'].onclick();assert.equal(nodes['#explore'].hidden,true);assert.equal(nodes['#conditionConfirm'].hidden,true);assert.match(nodes['#conditionStatus'].textContent,/not guess/);
nodes['#browseDirectory'].onclick();assert.equal(nodes['#conditionInput'].value,'');assert.equal(nodes['#explore'].hidden,false);assert.match(nodes['#results'].textContent,/30 source/);
console.log('PASS: condition-first DOM simulation: exact bilingual lookup, negation/unknown/mixed text does not match, explicit department/context, adult/child category gating, city narrowing, reset and direct-directory fallback. Real browser tested separately.');

const legacyContext={...context,document:{...context.document,querySelector:s=>s.startsWith('#condition')||['#findCondition','#showConditionHospitals','#browseDirectory'].includes(s)?undefined:nodes[s]}};
vm.createContext(legacyContext);assert.doesNotThrow(()=>vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../public/app.js'),'utf8'),legacyContext));
console.log('PASS: newer directory script tolerates cached older HTML without condition controls.');

// Reviewed existing conditions, including a choice of departments.
for(const [query,topic,department] of [['慢性鼻窦炎','chronic-sinusitis','ENT'],['心衰','heart-failure','Cardiology'],['耳鸣','tinnitus','ENT'],['骨关节炎','osteoarthritis','Rheumatology']]){
 nodes['#conditionInput'].value=query;nodes['#findCondition'].onclick();
 assert.equal(vm.runInContext('pendingCondition.id',context),topic);assert(nodes['#conditionDepartment'].innerHTML.includes(department));
 nodes['#conditionDepartment'].value=department;nodes['#conditionAge'].value='adult';nodes['#showConditionHospitals'].onclick();
 assert.equal(nodes['#explore'].hidden,false);assert.match(nodes['#cards'].innerHTML,/Why shown/);
}
nodes['#conditionDepartment'].value='Orthopedics';nodes['#showConditionHospitals'].onclick();assert.match(nodes['#cards'].innerHTML,/Jiahui/);assert.match(nodes['#conditionTopic'].textContent,/does not imply that surgery is needed/);
for(const query of ['胸痛','chest pain','耳痛','膝盖痛','心衰和肺癌','not heart failure','acute sinusitis'])assert.equal(vm.runInContext('lookupCondition('+JSON.stringify(query)+')',context),null);
console.log('PASS: reviewed ENT, cardiology and osteoarthritis department alternatives; symptom, negated and mixed inputs do not infer diagnoses. DOM mocks only.');

nodes['#conditionInput'].value='慢性鼻窦炎';nodes['#findCondition'].onclick();nodes['#conditionDepartment'].value='ENT';nodes['#conditionAge'].value='child';nodes['#showConditionHospitals'].onclick();assert.match(nodes['#results'].textContent,/1 source/);assert.match(nodes['#cards'].innerHTML,/Beijing Children/);assert.match(nodes['#cards'].innerHTML,/Specific disease treatment and international-patient acceptance are not verified/);

const launchHTML=fs.readFileSync(require('path').join(__dirname,'../public/index.html'),'utf8');assert(!launchHTML.includes('data-plan="Remote hospital liaison"'));assert(!launchHTML.includes('Prepare a request'));assert(!launchHTML.includes('href="/demo.html"'));assert(launchHTML.includes('Seven-day access'));assert(launchHTML.includes('China Medical Guide | 中国医疗指南'));
