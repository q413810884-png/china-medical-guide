// Offline editorial receipts only. Never fetches, updates content or approves publication.
import {recordDigest} from './content-audit.mjs';
export function reviewTargets(records,guides,conditionTopics=[]){
 const targets=[];
 const add=(targetId,source,claim)=>targets.push({targetId,source,claim,expectedSHA256:recordDigest({targetId,source,claim})});
 for(const h of records){
  add(h.id+'/main',h.source,{name:h.name,scope:h.scope,note:h.note,price:h.price??null,priceLabel:h.priceLabel??null,priceType:h.priceType??null,validOn:h.validOn??null,publication:h.publishedDate??null,effective:h.effectiveDate??null,service:h.service,reviewStatus:h.reviewStatus??null,checked:h.checked,status:h.retrievalStatus});
  if(h.extraSource)add(h.id+'/secondary',h.extraSource,{name:h.name,scope:h.extraSourceName||'Secondary source',review:h.secondaryReview||null});
  for(const [field,key] of [['contactInfo','contact'],['bookingInfo','booking'],['insuranceInfo','insurance']])if(h[field])add(h.id+'/'+key,h[field].source,h[field]);
  for(const [i,r] of (h.informationReferences||[]).entries())add(h.id+'/information/'+i,r.source,r);
  for(const [i,f] of (h.feeItems||[]).entries())add(h.id+'/fee/'+i,f.source,f);
  for(const [i,f] of (h.specialties||[]).entries())add(h.id+'/specialty/'+i,f.source,f);
 }
 for(const g of guides)add('guide/'+g.id,g.source,g);
 for(const topic of conditionTopics)add('condition/'+topic.id,topic.source,topic);
 return targets;
}
export function createWorksheet(targets,now=new Date()){
 return {schemaVersion:1,generatedAtUTC:now.toISOString(),limitations:'Offline review worksheet. Pending by default; no live checks, telephone confirmation, editorial approval, content updates or publication. Public-source evidence only; no patient information.',items:targets.map(t=>({...t,review:{outcome:'pending',reviewedAtUTC:null,method:'webpage_only',finalURL:null,evidence:null,notes:null,secondsSpent:null}}))};
}
const https=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
export function validateWorksheet(sheet,targets,now=new Date()){
 const errors=[],counts={pending:0,matches_claim:0,change_needed:0,unavailable:0},results=[],seen=new Set();let totalSeconds=0;
 if(sheet?.schemaVersion!==1||!Array.isArray(sheet.items))return {valid:false,errors:['Invalid worksheet schema'],counts,results,totalSeconds};
 const generated=typeof sheet.generatedAtUTC==='string'?Date.parse(sheet.generatedAtUTC):NaN;
 if(!Number.isFinite(generated)||generated>now.getTime())errors.push('Invalid or future worksheet creation timestamp');
 const expected=new Map(targets.map(t=>[t.targetId,t]));
 for(const item of sheet.items){
  const id=item?.targetId,fail=m=>errors.push(String(id)+': '+m),target=expected.get(id);
  if(!target){fail('Unknown target');continue;}
  if(seen.has(id)){fail('Duplicate target');continue;}seen.add(id);
  if(!Object.hasOwn(item,'claim')||item.source!==target.source||item.expectedSHA256!==target.expectedSHA256||recordDigest(item.claim)!==recordDigest(target.claim))fail('Target changed or worksheet altered; regenerate and compare the current claim');
  const r=item.review;
  if(!r||!Object.hasOwn(counts,r.outcome)){fail('Invalid review outcome');continue;}
  counts[r.outcome]++;
  if(r.method!=='webpage_only')fail('Only webpage review is supported; never infer phone/booking verification');
  if(r.outcome==='pending'){
   if(['reviewedAtUTC','finalURL','evidence','notes','secondsSpent'].some(k=>r[k]!==null))fail('Pending item cannot contain a completed review');
  }else{
   const time=typeof r.reviewedAtUTC==='string'?Date.parse(r.reviewedAtUTC):NaN;
   if(!Number.isFinite(time)||time>now.getTime()||time<Date.parse(sheet.generatedAtUTC))fail('Review timestamp must follow worksheet creation and cannot be in the future');
   if(!Number.isFinite(Date.parse(sheet.generatedAtUTC)))fail('Invalid worksheet creation timestamp');
   for(const k of ['evidence','notes'])if(typeof r[k]!=='string'||!r[k].trim())fail('Missing '+k);
   if(r.outcome!=='unavailable'&&!https(r.finalURL))fail('Retrieved page requires its final HTTPS URL');
   if(r.outcome==='unavailable'&&r.finalURL!==null&&!https(r.finalURL))fail('Invalid attempted final URL');
   if(!Number.isInteger(r.secondsSpent)||r.secondsSpent<1)fail('Record positive seconds spent');else totalSeconds+=r.secondsSpent;
  }
  results.push({targetId:id,outcome:r.outcome,action:r.outcome==='pending'?'review_required':r.outcome==='matches_claim'?'editorial_review_before_any_date_update':r.outcome==='change_needed'?'compare_evidence_and_edit_source_manually':'retain_unresolved_status_and_investigate'});
 }
 for(const id of expected.keys())if(!seen.has(id))errors.push(id+': Missing review target');
 return {valid:errors.length===0,errors,counts,totalSeconds,results,limitations:'Validation checks receipt consistency, not source truth, reviewer identity or approval. Never advances checked dates or publishes.'};
}

// Preserve evidence only for byte-equivalent maintained claims. This is not a new review.
export function rebaseWorksheet(sheet,targets,now=new Date()){
 if(sheet?.schemaVersion!==1||!Array.isArray(sheet.items))throw Error('Invalid worksheet schema');
 const priorTargets=sheet.items.map(item=>({targetId:item?.targetId,source:item?.source,claim:item?.claim,expectedSHA256:recordDigest({targetId:item?.targetId,source:item?.source,claim:item?.claim})}));
 const prior=validateWorksheet(sheet,priorTargets,now);
 if(!prior.valid||priorTargets.some(t=>!https(t.source)))throw Error('Previous receipt is inconsistent: '+prior.errors.join('; '));
 const worksheet=createWorksheet(targets,new Date(sheet.generatedAtUTC));
 worksheet.rebasedAtUTC=now.toISOString();
 worksheet.previousReceiptSHA256=recordDigest(sheet);
 worksheet.limitations+=' Original generatedAtUTC and carried review timestamps are preserved; rebasedAtUTC records this refresh. Carried evidence is historical, not rechecked or approved.';
 const old=new Map(sheet.items.map(item=>[item.targetId,item])),currentIds=new Set(targets.map(t=>t.targetId));
 const summary={carried:0,reset:0,added:0,removed:sheet.items.filter(i=>!currentIds.has(i.targetId)).length};
 for(const item of worksheet.items){
  const previous=old.get(item.targetId);
  if(!previous){summary.added++;continue;}
  if(previous.source===item.source&&previous.expectedSHA256===item.expectedSHA256&&recordDigest(previous.claim)===recordDigest(item.claim)){
   item.review=structuredClone(previous.review);summary.carried++;
  }else summary.reset++;
 }
 const result=validateWorksheet(worksheet,targets,now);
 if(!result.valid)throw Error('Rebased worksheet is inconsistent: '+result.errors.join('; '));
 return {worksheet,summary:{...summary,counts:result.counts,totalSeconds:result.totalSeconds},limitations:'Carries unchanged claim evidence only; changed/new targets remain pending. No source fetch, date refresh, phone verification or publication.'};
}
