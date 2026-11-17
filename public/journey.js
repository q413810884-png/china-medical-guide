'use strict';
document.querySelector('#entryForm').addEventListener('submit',event=>{
 event.preventDefault();
 const passport=document.querySelector('#passport').value;
 const purpose=document.querySelector('#purpose').value;
 const route=document.querySelector('#route').value;
 const questions=["Status: eligibility NOT CONFIRMED. Ask the relevant Chinese embassy or consulate to confirm the route for your passport, travel dates, intended stay and "+(purpose==='care'?'medical-care purpose.':'patient-companion purpose.'),passport==='ordinary'?'An ordinary passport alone does not establish exemption; check country, purpose and current policy conditions.':'Do not apply an ordinary-passport exemption list to another travel document.',route==='onward'?'Ask whether your actual onward itinerary, port, stay and destinations satisfy transit conditions; onward travel alone is insufficient.':route==='return'?'A return to the departure country/region is not an onward journey to a third country/region. Do not assume the transit exemption fits this route.':'Decide the actual route before checking transit eligibility.','Ask whether hospital or companion documentation is required. Confirm any extension route before relying on a longer stay. Check transit and return-entry rules with those countries separately.'];
 document.querySelector('#entryResult').textContent=questions.join('\n\n');
});
