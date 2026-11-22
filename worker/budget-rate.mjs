// Fixed reference-rate service; never forward patient text, budgets or identities.
export async function readBudgetRate(base,quote,{fetcher=fetch,now=Date.now()}={}){
 const allowed=['CNY','USD','EUR','GBP','JPY','AUD','CAD','SGD'];
 if(!allowed.includes(base)||!allowed.includes(quote))throw Error('Unsupported currency');
 if(base===quote)return {base,quote,rate:1,date:new Date(now).toISOString().slice(0,10),source:'Same currency; no conversion'};
 const r=await fetcher('https://api.frankfurter.dev/v2/rate/'+base.toLowerCase()+'/'+quote.toLowerCase(),{redirect:'error',signal:AbortSignal.timeout(8000),headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('Rate unavailable');
 const text=await r.text();if(text.length>16000)throw Error('Rate response too large');
 const d=JSON.parse(text),age=now-Date.parse(d.date+'T00:00:00Z');
 if(d.base!==base||d.quote!==quote||!Number.isFinite(d.rate)||d.rate<=0||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isFinite(age)||age<0||age>7*86400000)throw Error('Rate stale or unverified');
 return {base,quote,rate:d.rate,date:d.date,source:'Frankfurter reference rate',referenceOnly:true};
}
