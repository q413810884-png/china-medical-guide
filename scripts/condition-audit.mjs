// Publication checks for the curated navigation vocabulary, never user input.
export function auditConditionTopics(topics,hospitals,day=new Date().toISOString().slice(0,10)) {
  const ids=new Set(),aliases=new Set(),departments=new Set(hospitals.flatMap(h=>h.categoryTags||[]));
  if(!Array.isArray(topics)||!topics.length)throw Error('Condition navigation index missing');
  for(const t of topics) {
    if(!t||!/^[a-z][a-z0-9-]*$/.test(t.id)||ids.has(t.id)||!t.label||!t.scope||!t.sourceName)throw Error('Invalid condition navigation identity or scope');
    ids.add(t.id);
    const url=new URL(t.source);
    if(url.protocol!=='https:'||url.username||url.password||!['www.cancer.gov','www.nei.nih.gov','www.nidcd.nih.gov','www.niams.nih.gov','www.nhlbi.nih.gov','www.nhs.uk'].includes(url.hostname))throw Error('Condition navigation source requires review');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(t.checked)||new Date(t.checked).toISOString().slice(0,10)!==t.checked||t.checked>day)throw Error('Invalid condition navigation review date');
    if(!Array.isArray(t.departments)||!t.departments.length||t.departments.some(d=>!departments.has(d)))throw Error('Condition navigation department not in directory');
    if(!Array.isArray(t.aliases)||!t.aliases.length)throw Error('Condition navigation aliases missing');
    for(const alias of t.aliases){const key=alias.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');if(!key||key.length>80||aliases.has(key))throw Error('Ambiguous condition navigation alias');aliases.add(key);}
  }
  return topics.map(({aliases,...metadata})=>metadata);
}
