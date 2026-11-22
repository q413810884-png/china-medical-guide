'use strict';
let planningRevision=0;
const planningEl=id=>document.getElementById(id);
async function updatePlanningBudget(){
 const revision=++planningRevision,out=planningEl('planningResult');
 if(!currentBudget){out.textContent='Calculate entered amounts above first.';return;}
 const reserve=Number(planningEl('planningReserve').value);
 if(!planningEl('planningReserve').value||!Number.isFinite(reserve)||reserve<0||reserve>100){out.textContent='Enter a reserve from 0 to 100 percent.';return;}
 const days=['planningTravel','planningStay'].map(id=>planningEl(id).value.trim());
 if(days.some(v=>v!==''&&(!/^\d+$/.test(v)||Number(v)>365))){out.textContent='Use whole days from 0 to 365, or leave unknown.';return;}
 const time=days.some(v=>v==='')?'Total time remains unknown; no treatment or waiting time inferred.':'User-entered travel and stay: '+days.reduce((n,v)=>n+Number(v),0)+' days; excludes unconfirmed waiting or additional care.';
 out.textContent='Checking reference rate…';
 const base=currentBudget.currency,quote=planningEl('planningCurrency').value;
 try{
  const r=await fetch('/api/budget/rate?base='+encodeURIComponent(base)+'&quote='+encodeURIComponent(quote),{credentials:'same-origin',cache:'no-store'});
  const d=await r.json();if(!r.ok||d.base!==base||d.quote!==quote||!Number.isFinite(d.rate)||d.rate<=0)throw Error();
  if(revision!==planningRevision)return;
  const subtotal=currentBudget.knownSubtotalMinor/100,extra=subtotal*reserve/100;
  const money=n=>new Intl.NumberFormat(undefined,{style:'currency',currency:quote}).format(n*d.rate);
  out.textContent='Entered '+(currentBudget.unknownLabels.length?'partial ':'')+'subtotal: '+money(subtotal)+'. Reserve ('+reserve+'%): '+money(extra)+'. Subtotal plus reserve: '+money(subtotal+extra)+'. '+currentBudget.unknownLabels.length+' cost categories unknown. Deposit is separate. Reference: 1 '+base+' = '+d.rate+' '+quote+', '+d.date+', '+d.source+'. Bank conversion, taxes and transfer fees may differ. '+time;
 }catch{if(revision===planningRevision)out.textContent='Reference rate unavailable; no converted total is shown. Your original entered budget remains above. '+time;}
}
planningEl('budgetForm').addEventListener('submit',updatePlanningBudget);
planningEl('budgetForm').addEventListener('input',()=>{planningRevision++;planningEl('planningResult').textContent='Amounts changed; calculate again to refresh conversion.';});
planningEl('budgetForm').addEventListener('reset',()=>{planningRevision++;planningEl('planningResult').textContent='Calculate entered amounts above first.';});
for(const id of ['planningCurrency','planningReserve','planningTravel','planningStay'])planningEl(id).addEventListener('change',updatePlanningBudget);
