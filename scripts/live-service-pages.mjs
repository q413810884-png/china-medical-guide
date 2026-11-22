// Render only explicitly reviewed launch copy. Never invent legal/retention terms.
import {serviceNavigationHTML} from '../worker/service-navigation.mjs';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderReviewedLiveServicePages(offer){
 const policy=offer.livePolicyReview;
 if(offer.mode!=='live'||offer.approvedUse!=='live'||offer.liveSalesApproved!==true||offer.launchTermsApproved!==true||offer.humanSupportOwnerConfirmed!==true||
  offer.currency!=='USD'||offer.amountMinor!==500||offer.durationHours!==168||offer.autoRenew!==false||offer.responseBusinessDays!==2||
  !policy||policy.approved!==true||policy.operatorDisclosureApproved!==true||!/^\d{4}-\d{2}-\d{2}$/.test(policy.reviewedDate||'')||!policy.version||
  !offer.operatorDisplayName||!offer.operatorDisclosure||!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(offer.supportEmail||''))throw Error('Reviewed live service terms are incomplete');
 const names={terms:'Service terms',privacy:'Privacy and data use',refunds:'Refunds and cancellations',support:'Support and information corrections'};
 for(const key of Object.keys(names))if(typeof policy.sections?.[key]!=='string'||!policy.sections[key].trim())throw Error('Reviewed live policy section missing: '+key);
 const text=s=>escape(s).replace(/\n\n/g,'</p><p>').replace(/\n/g,'<br>');
 const pages={
  '/offer.html':['Seven-day information access','<p>USD 5 plus applicable taxes shown before payment, for 168 consecutive hours from server-verified successful payment. No automatic renewal.</p><p>Independent administrative information only. Hospital records, official contacts, available booking materials and dated fee evidence are included. Unknown costs, waiting times and language arrangements stay unknown. No diagnosis, treatment guarantee, appointment slot, hospital liaison or visa service is included.</p><p><a href="/discovery.html">Check condition and adult/child coverage before purchase</a>. Use the same signed-in account for purchase and access. <a href="/access.html">Check account access and purchase eligibility</a>.</p>'],
  ...Object.fromEntries(Object.entries(names).map(([key,title])=>['/'+key+'.html',[title,'<p>'+text(policy.sections[key])+'</p>']]))
 };
 return Object.fromEntries(Object.entries(pages).map(([path,[title,body]])=>[path,{type:'text/html;charset=utf-8',body:'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+escape(title)+' · China Medical Guide</title><link rel="stylesheet" href="/style.css"></head><body><a class="skip" href="#main">Skip to content</a><header><a href="/">China Medical Guide</a></header><main id="main" class="info-page">'+serviceNavigationHTML+'<h1>'+escape(title)+'</h1><p>'+escape(offer.operatorDisplayName)+' · '+escape(offer.operatorDisclosure)+'</p>'+body+'<p>Contact: <a href="mailto:'+escape(offer.supportEmail)+'">'+escape(offer.supportEmail)+'</a></p><p>Policy version '+escape(policy.version)+' · Reviewed '+escape(policy.reviewedDate)+'.</p>'+serviceNavigationHTML+'</main></body></html>'}]));
}
