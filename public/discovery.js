'use strict';
const discoveryTopics=/*PUBLIC_CONDITION_COVERAGE*/[];
let discoveryTopic=null;
const discoveryElement=id=>document.getElementById(id);
const discoveryReset=()=>{discoveryElement('discoveryOffer').hidden=true;discoveryElement('discoveryStatus').textContent='';};
discoveryElement('discoveryFind').onclick=()=>{
 discoveryReset();const value=discoveryElement('discoveryCondition').value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 discoveryTopic=discoveryTopics.find(t=>t.aliases.some(a=>a.normalize('NFKC').toLowerCase().replace(/\s+/g,' ')===value));
 discoveryElement('discoveryConfirm').hidden=!discoveryTopic;
 discoveryElement('discoveryDepartment').replaceChildren();
 discoveryElement('discoveryAge').value='';
 if(!discoveryTopic){discoveryElement('discoveryStatus').textContent='No reviewed match in this limited index. Do not purchase expecting information for this condition. This does not mean care is unavailable.';return;}
 for(const department of discoveryTopic.departments){const o=document.createElement('option');o.value=department.name;o.textContent=department.name;discoveryElement('discoveryDepartment').append(o);}
};
discoveryElement('discoveryCondition').addEventListener('input',()=>{discoveryReset();discoveryTopic=null;discoveryElement('discoveryConfirm').hidden=true;});
for(const id of ['discoveryDepartment','discoveryAge'])discoveryElement(id).addEventListener('change',discoveryReset);
discoveryElement('discoveryCheck').onclick=()=>{
 discoveryReset();const age=discoveryElement('discoveryAge').value;
 if(!discoveryTopic||!['adult','child'].includes(age)){discoveryElement('discoveryStatus').textContent='Confirm department and adult/child context first.';return;}
 const department=discoveryTopic.departments.find(d=>d.name===discoveryElement('discoveryDepartment').value);
 const available=department?.[age]===true;
 discoveryElement('discoveryOffer').hidden=!available;
 discoveryElement('discoveryStatus').textContent=available?'Related department information is available; specific hospitals and details require access.':'No matching records for this context. Do not purchase expecting this missing coverage.';
};
