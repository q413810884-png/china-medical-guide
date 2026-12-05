'use strict';
function discoveryAccessHref(pageUrl,{globalPrivacyControl,doNotTrack}={},accessSearch=''){
 if(globalPrivacyControl===true||doNotTrack==='1')return '/access.html';
 const source=new URL(pageUrl).searchParams.get('utm_source')??new URLSearchParams(accessSearch).get('utm_source');
 const supported=['google','bing','youtube','tiktok','instagram','facebook','reddit'];
 return supported.includes(source)?'/access.html?'+new URLSearchParams({utm_source:source}):'/access.html';
}
function discoveryPurchaseAction(status,data,accessHref='/access.html'){
 if(status===503&&data?.code==='sales_closed')return {label:'Check seven-day access',href:accessHref,message:'Sales are not open yet. Planned access: USD 5 plus applicable taxes for 168 consecutive hours, without renewal. No payment has been created.'};
 if(status===401)return {label:'Sign in to check purchase availability',href:'/signin-with-chatgpt?return_to='+encodeURIComponent(accessHref),message:'Use the same account for purchase and access. No payment has been created.'};
 const o=data?.offer;
 if(status!==200||data?.purchaseAvailable!==true||typeof data.entitlement?.active!=='boolean'||typeof data.canCreateCheckout!=='boolean'||!o||o.product!=='all-information-seven-days'||o.currency!=='USD'||o.amountMinor!==500||o.durationHours!==168||o.autoRenew!==false)
  return {label:'Check seven-day access',href:accessHref,message:'Sales availability could not be verified. No payment can be started here.'};
 if(data.entitlement.active)return {label:'Open your information access',href:accessHref,message:'Your account already has active access. Do not purchase again.'};
 if(!data.canCreateCheckout)return {label:'Review or resume existing order',href:accessHref,message:'An earlier payment or checkout requires review. Do not create a second purchase.'};
 return {label:'Continue to seven-day purchase',href:accessHref,message:'USD 5 plus applicable taxes, for 168 consecutive hours. Review scope and terms before checkout. No automatic renewal.'};
}
const discoveryTopics=/*PUBLIC_CONDITION_COVERAGE*/[];
let discoveryTopic=null;
let discoveryRevision=0;
const discoveryElement=id=>document.getElementById(id);
const discoveryReset=()=>{discoveryRevision++;discoveryElement('discoveryOffer').hidden=true;discoveryElement('discoveryStatus').textContent='';};
function findDiscoveryCondition(){
 discoveryReset();const value=discoveryElement('discoveryCondition').value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 discoveryTopic=discoveryTopics.find(t=>t.aliases.some(a=>a.normalize('NFKC').toLowerCase().replace(/\s+/g,' ')===value));
 discoveryElement('discoveryConfirm').hidden=!discoveryTopic;
 discoveryElement('discoveryDepartment').replaceChildren();
 discoveryElement('discoveryAge').value='';
 if(!discoveryTopic){discoveryElement('discoveryStatus').textContent='No reviewed match in this limited index. Do not purchase expecting information for this condition. This does not mean care is unavailable.';return;}
 for(const department of discoveryTopic.departments){const o=document.createElement('option');o.value=department.name;o.textContent=department.name;discoveryElement('discoveryDepartment').append(o);}
 discoveryElement('discoveryStatus').textContent='Choose adult or child, then check information coverage.';
 discoveryElement('discoveryAge').focus();
};
discoveryElement('discoverySearchForm').addEventListener('submit',event=>{event.preventDefault();findDiscoveryCondition();});
discoveryElement('discoveryCondition').addEventListener('input',()=>{discoveryReset();discoveryTopic=null;discoveryElement('discoveryConfirm').hidden=true;});
for(const id of ['discoveryDepartment','discoveryAge'])discoveryElement(id).addEventListener('change',discoveryReset);
discoveryElement('discoveryCheck').onclick=async()=>{
 discoveryReset();const age=discoveryElement('discoveryAge').value;
 if(!discoveryTopic||!['adult','child'].includes(age)){discoveryElement('discoveryStatus').textContent='Confirm department and adult/child context first.';return;}
 const department=discoveryTopic.departments.find(d=>d.name===discoveryElement('discoveryDepartment').value);
 const available=department?.[age]===true;
 discoveryElement('discoveryOffer').hidden=!available;
 discoveryElement('discoveryStatus').textContent=available?'Related department information is available; specific hospitals and details require access.':'No matching records for this context. Do not purchase expecting this missing coverage.';
 if(!available)return;
 const revision=discoveryRevision,link=discoveryElement('discoveryPurchase'),notice=discoveryElement('discoverySales');
 if(!link||!notice)return;
 const accessHref=discoveryAccessHref(location.href,navigator,discoveryElement('discoveryAccess').search);
 link.textContent='Check seven-day access';link.href=accessHref;notice.textContent='Checking purchase availability; no checkout is created.';
 let action;try{
  // Only session status is sent. Never include condition, age, department or budget.
  const r=await fetch('/api/information/status',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
  action=discoveryPurchaseAction(r.status,await r.json(),accessHref);
 }catch{action=discoveryPurchaseAction(503,null,accessHref);}
 if(revision!==discoveryRevision)return;
 link.textContent=action.label;link.href=action.href;notice.textContent=action.message;
};


function connectDiscoveryNavigation() {
  const header = document.querySelector('.discovery-page > .site-header');
  const menu = header?.querySelector('.header-guide-menu');
  if (!header || !menu) return;

  const syncHeaderHeight = () => document.documentElement.style.setProperty(
    '--discovery-header-offset', `${Math.ceil(header.getBoundingClientRect().height) + 12}px`,
  );
  syncHeaderHeight();
  if ('ResizeObserver' in window) new ResizeObserver(syncHeaderHeight).observe(header);

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const summary = menu.querySelector('summary');
  let openedByHover = false;
  menu.addEventListener('pointerenter', () => {
    if (!canHover.matches || menu.open) return;
    menu.open = true;
    openedByHover = true;
  });
  menu.addEventListener('pointerleave', () => {
    if (openedByHover && !menu.contains(document.activeElement)) menu.open = false;
    openedByHover = false;
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    openedByHover = false;
    summary?.focus();
    event.preventDefault();
  });
}

connectDiscoveryNavigation();
