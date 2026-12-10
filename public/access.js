// A provider return is navigation only, never payment/entitlement evidence.
if(typeof location!=='undefined'&&typeof history!=='undefined'){
 const returnedURL=new URL(location.href);
 if([...returnedURL.searchParams].some(([key])=>['returned','payment_id','status','email','license_key','subscription_id'].includes(key)))history.replaceState(null,'',returnedURL.pathname+'?returned=1');
}
const accessButton=document.getElementById('checkAccess');
const accessStatus=document.getElementById('accessStatus');
const accessInformation=document.getElementById('accessInformation');
let accessExpiryTimer;
let accessWasGranted=false;
const conditionEntry=document.createElement('a');conditionEntry.href='/#condition-start';conditionEntry.textContent='Start with your condition and find hospital information';conditionEntry.hidden=true;conditionEntry.className='primary directory-entry';accessInformation.before(conditionEntry);
const accessSearch=document.createElement('input');
accessSearch.type='search';accessSearch.placeholder='Search hospitals, cities or departments';
accessSearch.setAttribute('aria-label','Search hospitals, cities or departments');
const accessCount=document.createElement('p');accessCount.setAttribute('role','status');
accessInformation.before(accessSearch,accessCount);accessSearch.hidden=true;
const guideNavigation=document.createElement('nav');guideNavigation.setAttribute('aria-label','Information guides');guideNavigation.hidden=true;guideNavigation.className='access-guide-navigation';
for(const [label,url] of [['Hospital costs by province and condition','/budget.html#hospital-costs'],['Compare cancer hospitals, timing and costs','/preparation.html#before-flying'],['Appointment and visa sources','/methodology.html'],['Contact hospitals, travel and follow-up','/journey.html'],['Prepare documents for the hospital','/preparation.html'],['Check your entered budget','/budget.html']]){
 const a=document.createElement('a');a.href=url;a.textContent=label;guideNavigation.append(a,document.createElement('br'));
}
accessInformation.before(guideNavigation);
const budgetLink=document.createElement('a');budgetLink.href='/budget-outline.txt';budgetLink.download='visit-budget-outline.txt';budgetLink.textContent='Download a blank quote and travel budget worksheet';guideNavigation.append(budgetLink,document.createElement('br'));
const hainanLink=document.createElement('a');hainanLink.href='/hainan.html';hainanLink.textContent='Hainan regional entry: official conditions';guideNavigation.append(hainanLink,document.createElement('br'));
const outlineLink=document.createElement('a');outlineLink.href='/records-outline.txt';outlineLink.download='records-organization-outline.txt';outlineLink.textContent='Download a blank records organization outline (complete offline)';guideNavigation.append(outlineLink);
accessSearch.addEventListener('input',()=>{
 const query=accessSearch.value.trim().toLocaleLowerCase();let count=0;
 for(const article of accessInformation.children){article.hidden=!article.textContent.toLocaleLowerCase().includes(query);if(!article.hidden)count++;}
 accessCount.textContent=count+' hospitals match'+(count?'':'. Try another keyword')+'.';
});
accessButton.addEventListener('click',async()=>{
 clearTimeout(accessExpiryTimer);
 accessWasGranted=false;conditionEntry.hidden=true;guideNavigation.hidden=true;
 accessSearch.hidden=true;accessSearch.value='';accessCount.textContent='';
 accessButton.disabled=true;
 accessInformation.replaceChildren();
 accessStatus.textContent='Checking your access…';
 try {
  const response=await fetch('/api/access/information',{credentials:'same-origin',cache:'no-store'});
  if(response.status===401){accessStatus.textContent='Your signed-in account was not received. Use the ChatGPT sign-in link above, then check again with the account associated with your order. Do not purchase again to resolve a sign-in problem.';return;}
  if(response.status===403){accessStatus.textContent='No active seven-day access was confirmed. Check your saved order and purchase status on this page. If you already paid, contact support with your order reference; do not pay again to resolve an access problem.';return;}
  if(!response.ok)throw Error('unavailable');
  const result=await response.json();
  const expires=Date.parse(result.entitlement?.expiresAt);
  if(!result.entitlement?.active||!Array.isArray(result.hospitals)||!Number.isFinite(expires)||expires<=Date.now())throw Error('invalid');
  accessWasGranted=true;conditionEntry.hidden=false;guideNavigation.hidden=false;
  accessSearch.hidden=false;
  accessExpiryTimer=setTimeout(()=>{accessWasGranted=false;conditionEntry.hidden=true;guideNavigation.hidden=true;accessInformation.replaceChildren();accessSearch.hidden=true;accessCount.textContent='';accessStatus.textContent='Your seven-day access has expired. Check access again if you have another purchase.';},Math.min(expires-Date.now(),2147483647));
  accessStatus.textContent='Access expires '+new Date(result.entitlement.expiresAt).toLocaleString()+'.';
  for(const hospital of result.hospitals){
   const article=document.createElement('article');
   const title=document.createElement('h2');title.textContent=hospital.name;
   const details=document.createElement('p');details.textContent=[hospital.city,hospital.service,hospital.scope,hospital.note].filter(Boolean).join(' — ');
   article.append(title,details);
   const paragraph=text=>{const p=document.createElement('p');p.textContent=text;article.append(p);};
   const link=(label,value)=>{
    try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password)return;
     const a=document.createElement('a');a.href=url.href;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';article.append(a);
    }catch{}
   };
   if(hospital.nameZh)paragraph(hospital.nameZh);
   if(hospital.insuranceInfo){paragraph(hospital.insuranceInfo.text);paragraph('Insurance source reviewed: '+hospital.insuranceInfo.checked+' UTC. Confirm applicability before use.');if(Date.now()-Date.parse(hospital.insuranceInfo.checked+'T00:00:00Z')>7*86400000)paragraph('Insurance information review overdue. Reconfirm your policy and hospital agreement.');link('Official insurance and hospital payment information',hospital.insuranceInfo.source);}
   const reviewed=Date.parse(hospital.checked+'T00:00:00Z');
   if(!Number.isFinite(reviewed)||Date.now()-reviewed>7*86400000)paragraph('Source review overdue or unavailable. Reconfirm before relying on this information.');
   const chinaDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
   if(hospital.price)paragraph((hospital.validOn&&chinaDate>hospital.validOn?'Historical price example: ':'Published price reference: ')+hospital.price+'. '+(hospital.priceLabel||hospital.scope||'Reconfirm scope and current fees.'));
   paragraph('Webpage reviewed: '+(hospital.checked||'Not established')+'. Reconfirm current availability with the hospital.');
   link('Official information source',hospital.source);
   if(hospital.contactInfo){paragraph(hospital.contactInfo.text);paragraph('Contact source reviewed: '+(hospital.contactInfo.checked||'Not established'));link('Official contact source',hospital.contactInfo.source);}
   else paragraph('Department contact details have not been verified for this record. Use the official hospital channel to ask for the appropriate team.');
   if(hospital.bookingInfo){paragraph(hospital.bookingInfo.instructions);paragraph('Appointment source status: '+hospital.bookingInfo.status+'. Reviewed: '+hospital.bookingInfo.checked);link('Official appointment guide',hospital.bookingInfo.source);}
   if(/^[a-z0-9-]+$/i.test(hospital.id)){const detail=document.createElement('a');detail.href='/hospitals/'+hospital.id;detail.textContent='View fees, scope and all sources';article.append(document.createElement('br'),detail);}
   accessInformation.append(article);
  }
  accessCount.textContent=result.hospitals.length+' hospitals available. Search by name, city or department.';
 }catch{clearTimeout(accessExpiryTimer);accessWasGranted=false;conditionEntry.hidden=true;guideNavigation.hidden=true;accessSearch.hidden=true;accessCount.textContent='';accessInformation.replaceChildren();accessStatus.textContent='Access service is unavailable. If you already completed a payment, do not pay again to resolve this error. Contact support with your order reference.';}
 finally{accessButton.disabled=false;}
});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'&&accessWasGranted&&!accessButton.disabled)accessButton.click();
});
