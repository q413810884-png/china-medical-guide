'use strict';
// NIA policy dated 20 August 2026, webpage reviewed 19 November 2026 UTC.
const transitCountries=["Albania", "Argentina", "Australia", "Austria", "Belarus", "Belgium", "Bosnia and Herzegovina", "Brazil", "Brunei", "Bulgaria", "Canada", "Chile", "Croatia", "Cyprus", "Czech Republic", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Indonesia", "Ireland", "Italy", "Japan", "Kyrgyzstan", "Latvia", "Lithuania", "Luxembourg", "Malta", "Mexico", "Monaco", "Montenegro", "Netherlands", "New Zealand", "North Macedonia", "Norway", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Serbia", "Singapore", "Slovakia", "Slovenia", "South Korea", "Spain", "Sweden", "Switzerland", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Vietnam"];
function transitListResult(country,passport,route){
 const listed=transitCountries.includes(country);
 return (!country?'Choose a passport-issuing country to check this specific list.':listed?country+' appears in the sourced 57-country transit list.':country+' is not matched in this transit list. Other entry routes may exist.')+' '+(passport!=='ordinary'?'This policy requires an ordinary passport; a country match does not establish document eligibility.':'An ordinary passport and country match are only part of the conditions.')+' '+(route==='return'?'Returning to the departure country/region does not meet the third-country/region route condition.':route==='onward'?'Confirm a ticket to a different country/region with a fixed departure date and seat, within the permitted stay.':'Confirm the actual onward route first.')+' Confirm designated ports, permitted areas and travel dates with the authorities. Medical care and companion eligibility are not established by the country list. No entry approval is given here.';
}
const transitCountrySelect=document.querySelector('#nationality');
for(const country of ['',...transitCountries,'Other / not listed']){const option=document.createElement('option');option.value=country;option.textContent=country||'Choose a country';transitCountrySelect.append(option);}

document.querySelector('#entryForm').addEventListener('submit',event=>{
 event.preventDefault();
 const passport=document.querySelector('#passport').value;
 const purpose=document.querySelector('#purpose').value;
 const route=document.querySelector('#route').value;
 const questions=[transitListResult(transitCountrySelect.value,passport,route),"Status: eligibility NOT CONFIRMED. Ask the relevant Chinese embassy or consulate to confirm the route for your passport, travel dates, intended stay and "+(purpose==='care'?'medical-care purpose.':'patient-companion purpose.'),passport==='ordinary'?'An ordinary passport alone does not establish exemption; check country, purpose and current policy conditions.':'Do not apply an ordinary-passport exemption list to another travel document.',route==='onward'?'Ask whether your actual onward itinerary, port, stay and destinations satisfy transit conditions; onward travel alone is insufficient.':route==='return'?'A return to the departure country/region is not an onward journey to a third country/region. Do not assume the transit exemption fits this route.':'Decide the actual route before checking transit eligibility.','Ask whether hospital or companion documentation is required. Confirm any extension route before relying on a longer stay. Check transit and return-entry rules with those countries separately.'];
 document.querySelector('#entryResult').textContent=questions.join('\n\n');
});
