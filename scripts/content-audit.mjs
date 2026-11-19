import {createHash} from 'node:crypto';
const stable=value=>value&&typeof value==='object'?(Array.isArray(value)?value.map(stable):Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]))):value;
export const recordDigest=record=>createHash('sha256').update(JSON.stringify(stable(record))).digest('hex');
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const urlOK=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash}catch{return false}};
export function auditContent(records,now=new Date(),guides=[]){
 const errors=[],seen=new Set(),day=now.toISOString().slice(0,10),chinaDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 if(!Array.isArray(records)||!records.length)throw Error('Hospital records must be a nonempty array');
 const entries=records.map(h=>{
  const fail=m=>errors.push((h.id||'unknown')+': '+m);
  if(!/^[a-z][a-z0-9-]*$/.test(h.id)||seen.has(h.id))fail('missing, unsafe or duplicate ID');seen.add(h.id);
  for(const key of ['name','city','service','sourceName','scope','note'])if(typeof h[key]!=='string'||!h[key].trim())fail('missing '+key);
  for(const key of ['source','extraSource'])if((key==='source'||h[key])&&!urlOK(h[key]))fail('invalid HTTPS source: '+key);
  for(const key of ['checked','validOn','publishedDate','effectiveDate'])if((key==='checked'||h[key])&&!dateOK(h[key]))fail('invalid date: '+key);
  if(h.checked>day)fail('review date is in the future');
  if(!['retrieved','unavailable'].includes(h.retrievalStatus))fail('explicit retrieval status required');
  if(h.price!==null&&h.price!==undefined){if(typeof h.price!=='string'||!h.price.trim())fail('invalid price');if(h.retrievalStatus!=='retrieved')fail('price needs retrieved source');if(!h.validOn&&!h.priceLabel)fail('price needs dated scope or qualification');}
  if(h.priceType==='deposit'&&!/deposit/i.test(h.priceLabel||''))fail('deposit must be labelled');
  if(h.contactInfo){const c=h.contactInfo;if(!urlOK(c.source)||!dateOK(c.checked)||(c.published!==null&&!dateOK(c.published))||!c.text)fail('invalid separate contact provenance');if(c.checked>day)fail('contact review date is in the future');}
  if(h.contactInfo?.channels){
   const normalize=value=>String(value).replace(/[^a-zA-Z0-9@+.]/g,'').toLowerCase();
   if(!Array.isArray(h.contactInfo.channels))fail('invalid contact channels');
   else for(const c of h.contactInfo.channels){
    const valid=typeof c?.value!=='string'?false:c?.type==='phone'?/^\+?[0-9]{7,15}$/.test(c.value):c?.type==='email'?/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(c.value):false;
    if(!valid||typeof c.label!=='string'||!c.label.trim()||!normalize(h.contactInfo.text).includes(normalize(c.value)))fail('contact action requires a safe value present in its cited contact text');
   }
  }
  if(h.secondaryReview&&(!urlOK(h.extraSource)||!dateOK(h.secondaryReview.checked)||h.secondaryReview.checked>day||h.secondaryReview.status!=='unavailable'))fail('invalid secondary review');
  if(h.categoryTags&&(!Array.isArray(h.categoryTags)||h.categoryTags.some(v=>typeof v!=='string'||!v.trim())))fail('invalid service categories');
  if(h.bookingInfo){const b=h.bookingInfo;if(!urlOK(b.source)||!dateOK(b.checked)||b.checked>day||!b.label||!b.instructions||!['retrieved','unavailable'].includes(b.status)||b.verification!=='guide_only')fail('invalid booking provenance');}
  if(h.feeItems&&!Array.isArray(h.feeItems))fail('invalid fee items');
  for(const f of Array.isArray(h.feeItems)?h.feeItems:[]){if(!['consultation','procedure','deposit','ward','inpatient_care'].includes(f.kind)||![f.label,f.value,f.scope].every(v=>typeof v==='string'&&v.trim())||!urlOK(f.source)||!dateOK(f.checked)||f.checked>day||(f.effectiveDate!==null&&!dateOK(f.effectiveDate)))fail('invalid fee provenance');if(h.retrievalStatus!=='retrieved')fail('fee item requires retrieved source');if(f.publishedDate&&(!dateOK(f.publishedDate)||f.publishedDate>f.checked))fail('invalid fee publication date');}
  const specialtySeen=new Set();
  if(h.specialties!==undefined&&!Array.isArray(h.specialties))fail('specialties must be an array');
  for(const x of Array.isArray(h.specialties)?h.specialties:[]){
   if(![x.label,x.labelZh,x.sourceName,x.scope].every(v=>typeof v==='string'&&v.trim()))fail('missing specialty evidence fields');
   if(specialtySeen.has(x.label))fail('duplicate specialty'); specialtySeen.add(x.label);
   if(!urlOK(x.source))fail('invalid specialty HTTPS source');
   if(!dateOK(x.checked)||x.checked>day)fail('invalid specialty review date');
   if(!Number.isInteger(x.year)||x.year<2000||x.year>Number(day.slice(0,4)))fail('invalid specialty evidence year');
   if(!['National','South China'].includes(x.region)||!Number.isInteger(x.rank)||x.rank<1||x.rank>(x.region==='National'?10:5))fail('invalid specialty region/rank');
  }
  const flags=[];
  if(h.insuranceInfo){
   const i=h.insuranceInfo;
   if(!urlOK(i.source)||!dateOK(i.checked)||i.checked>day||typeof i.text!=='string'||!i.text.trim()||(i.published!==null&&(!dateOK(i.published)||i.published>i.checked)))fail('invalid insurance provenance');
   if((Date.parse(day)-Date.parse(i.checked))/86400000>7)flags.push('insurance_review_overdue');
  }
  if(h.bookingInfo?.status==='unavailable')flags.push('booking_source_unresolved');
  if(h.bookingInfo&&(Date.parse(day)-Date.parse(h.bookingInfo.checked))/86400000>7)flags.push('booking_review_overdue');
  if(h.feeItems?.some(x=>(Date.parse(day)-Date.parse(x.checked))/86400000>7))flags.push('fee_item_review_overdue');
  if(h.secondaryReview)flags.push('secondary_source_unresolved');
  if(h.specialties?.some(x=>(Date.parse(day)-Date.parse(x.checked))/86400000>7))flags.push('specialty_review_overdue');
  if(h.lastReviewAttempt){
   const attempt=h.lastReviewAttempt;
   if(!dateOK(attempt.date)||attempt.date>day||attempt.date<h.checked||attempt.outcome!=='unavailable') fail('invalid unsuccessful review attempt');
   flags.push('latest_review_unresolved');
  }
  if(h.retrievalStatus==='unavailable')flags.push('source_retrieval_unresolved');
  if((Date.parse(day)-Date.parse(h.checked))/86400000>7)flags.push('review_overdue');
  if(h.validOn&&chinaDay>h.validOn)flags.push('dated_price_historical');
  if(h.price&&!h.effectiveDate&&!h.validOn)flags.push('price_effective_date_unknown');
  if(!h.price)flags.push(h.feeItems?.length?'no_total_quote':'no_verified_price');
  if(h.contactInfo && (Date.parse(day)-Date.parse(h.contactInfo.checked))/86400000>7) flags.push('contact_review_overdue');
  return {id:h.id,name:h.name,sha256:recordDigest(h),source:h.source,reviewedUTC:h.checked,retrievalStatus:h.retrievalStatus,lastReviewAttempt:h.lastReviewAttempt||null,publicationDate:h.publishedDate||null,priceEffectiveDate:h.effectiveDate||null,appointmentDate:h.validOn||null,secondarySource:h.extraSource||null,secondaryReview:h.secondaryReview||null,specialtySources:h.specialties||[],serviceCategories:h.categoryTags||[],bookingSource:h.bookingInfo||null,feeItems:h.feeItems||[],contactSource:h.contactInfo?{url:h.contactInfo.source,reviewedUTC:h.contactInfo.checked,published:h.contactInfo.published,channels:h.contactInfo.channels||[]}:null,flags};
 });
 for(let index=0;index<entries.length;index++)entries[index].insuranceSource=records[index].insuranceInfo||null;
 const guideEntries = guides.map(guide => {
  const {id, name, source, scope, checked, publishedDate, pendingConfirmation} = guide;
  const fail = message => errors.push(id + ': ' + message);
  if (!/^[a-z][a-z0-9-]*$/.test(id) || seen.has(id)) fail('missing, unsafe or duplicate guide ID');
  seen.add(id);
  if (![name, scope].every(value => typeof value === 'string' && value.trim())) fail('missing guide name or scope');
  if (!urlOK(source)) fail('invalid HTTPS guide source');
  if (!dateOK(checked) || checked > day) fail('invalid guide review date');
  if (publishedDate !== null && (!dateOK(publishedDate) || publishedDate > checked)) fail('invalid guide publication date');
  if (typeof pendingConfirmation !== 'boolean') fail('missing confirmation status');
  const flags = [];
  if ((Date.parse(day) - Date.parse(checked)) / 86400000 > 7) flags.push('review_overdue');
  if (pendingConfirmation) flags.push('applicability_unconfirmed');
  return {id, name, source, scope, reviewedUTC: checked, publicationDate: publishedDate, sha256: recordDigest(guide), flags};
 });
 return {schemaVersion:2,generatedAtUTC:now.toISOString(),scope:'Hospital records and editorial guide provenance; fingerprints do not hash external webpages.',limitations:'Computed review queue, not a live fetch, hospital confirmation, source authenticity proof or human approval. Recompute before source review.',errors,records:entries,guides:guideEntries,reviewQueue:[...entries,...guideEntries].filter(e=>e.flags.length).map(e=>({id:e.id,flags:e.flags}))};
}
export function compareManifests(previous,current){
 const old=new Map([...(previous.records||[]),...(previous.guides||[])].map(r=>[r.id,r]));
 const changes=[...current.records,...(current.guides||[])].flatMap(r=>{const prior=old.get(r.id);old.delete(r.id);return !prior?[{id:r.id,change:'added'}]:prior.sha256!==r.sha256?[{id:r.id,change:'record_changed',previousSHA256:prior.sha256,currentSHA256:r.sha256}]:[]});
 return changes.concat([...old.keys()].map(id=>({id,change:'removed'})));
}
