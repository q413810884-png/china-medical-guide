'use strict';
const budgetCategories=[['consultation','Consultations'],['tests','Tests and imaging'],['treatment','Procedures / treatment'],['medicines','Medicines and devices'],['inpatient','Ward / inpatient care'],['language','Interpretation / translation'],['flights','International travel'],['accommodation','Accommodation'],['transport','Local transport'],['companion','Companion and other costs']];
function parseBudgetAmount(value){
 const text=String(value??'').trim();if(!text)return null;
 if(!/^(0|[1-9][0-9]{0,10})(\.[0-9]{1,2})?$/.test(text))throw Error('Use a nonnegative amount with no commas and at most two decimal places. Leave unquoted amounts blank.');
 const [whole,fraction='']=text.split('.');const minor=Number(whole)*100+Number(fraction.padEnd(2,'0'));if(!Number.isSafeInteger(minor))throw Error('Amount is too large.');return minor;
}
function calculateBudget(values,currency,deposit){
 if(!['CNY','USD','EUR'].includes(currency))throw Error('Choose one supported currency; convert separately using a recorded source and date.');
 const items=budgetCategories.map(([id,label])=>({id,label,minor:parseBudgetAmount(values[id])}));
 return {currency,items,knownSubtotalMinor:items.reduce((sum,item)=>sum+(item.minor??0),0),unknownLabels:items.filter(i=>i.minor===null).map(i=>i.label),depositMinor:parseBudgetAmount(deposit)};
}
function formatBudgetAmount(minor,currency){return currency+' '+(minor/100).toFixed(2);}
function budgetSummary(budget){
 const unknown=budget.unknownLabels.length;
 return (unknown?'Partial entered subtotal: ':'Entered cost total: ')+formatBudgetAmount(budget.knownSubtotalMinor,budget.currency)+'. '+(unknown?unknown+' categories remain unknown: '+budget.unknownLabels.join(', ')+'. This is not a complete budget.':'All categories have an entered amount; these amounts have not been verified by this website.')+' Advance deposit: '+(budget.depositMinor===null?'unknown':formatBudgetAmount(budget.depositMinor,budget.currency))+'. The deposit is shown separately and is not added to service/travel costs. Confirm whether and how it is credited to the final bill. Insurance reimbursement, extra deposits, exchange-rate movements and unlisted costs are not calculated.';
}
const budgetForm=document.querySelector('#budgetForm'),budgetFields=document.querySelector('#budgetFields'),budgetOutput=document.querySelector('#budgetResult'),budgetDownload=document.querySelector('#budgetDownload');
for(const [id,name] of budgetCategories){const label=document.createElement('label');label.textContent=name;const input=document.createElement('input');input.name=id;input.inputMode='decimal';input.placeholder='Unknown until quoted';input.autocomplete='off';label.append(input);budgetFields.append(label);}
let currentBudget=null;
function invalidateBudget(){currentBudget=null;budgetDownload.disabled=true;budgetOutput.textContent='Enter amounts and calculate again. Blank means unknown, not zero.';}
budgetForm.addEventListener('input',invalidateBudget);budgetForm.addEventListener('change',invalidateBudget);budgetForm.addEventListener('reset',invalidateBudget);
budgetForm.addEventListener('submit',event=>{event.preventDefault();try{const values=Object.fromEntries(budgetCategories.map(([id])=>[id,budgetForm.elements.namedItem(id).value]));currentBudget=calculateBudget(values,document.querySelector('#budgetCurrency').value,document.querySelector('#budgetDeposit').value);budgetOutput.textContent=budgetSummary(currentBudget);budgetDownload.disabled=false;}catch(error){invalidateBudget();budgetOutput.textContent=error.message;}});
budgetDownload.addEventListener('click',()=>{if(!currentBudget)return;const text=['CHINA MEDICAL VISIT — ENTERED BUDGET','User-entered arithmetic only. Not a hospital quote or medical/financial recommendation.','Do not include identity, medical records or payment credentials.',...currentBudget.items.map(i=>i.label+': '+(i.minor===null?'UNKNOWN':formatBudgetAmount(i.minor,currentBudget.currency))),budgetSummary(currentBudget),'Record original quote source, date, exclusions and validity in the separate blank worksheet.'].join('\n\n');const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='entered-visit-budget.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
