const origin='https://careatlas-china-liyue.exquisitegem1.chatgpt.site';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderAcquisitionPages(content,{offer,hospitals,now=new Date()}={}){
 if(!Array.isArray(content?.guides)||content.guides.length===0||content.reviewWindowDays!==7)throw Error('Expected reviewed editorial guides');
 const validDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value&&value<=now.toISOString().slice(0,10);
 if(!validDate(content.reviewed))throw Error('Valid editorial review date required');
 if(content.homeLastModified!==undefined&&!validDate(content.homeLastModified))throw Error('Valid homepage modification date required');
 if(offer?.amountMinor!==500||offer.currency!=='USD'||offer.durationHours!==168||offer.autoRenew!==false)throw Error('Acquisition offer differs from the approved product');
 const paths=new Set(),assets={};
 const feeHospitals=hospitals.filter(h=>h.feeItems?.length).length;
 const feeItems=hospitals.reduce((n,h)=>n+(h.feeItems?.length||0),0);
 for(const guide of content.guides){
  if(!/^\/[a-z][a-z-]+\.html$/.test(guide.path)||paths.has(guide.path)||!guide.title||!guide.description||guide.sections?.length<3||!guide.sources?.length)throw Error('Invalid acquisition guide');
  if(![guide.card?.label,guide.card?.title,guide.card?.description].every(value=>typeof value==='string'&&value.trim()))throw Error('Missing public guide card copy');
  if(guide.lastModified!==undefined&&!validDate(guide.lastModified))throw Error('Valid guide modification date required');
  paths.add(guide.path);
  const refs=guide.sources.map(id=>{
   const source=content.sources[id];let url;try{url=new URL(source?.url);}catch{throw Error('Official editorial source required');}
   if(url.protocol!=='https:'||url.username||url.password||url.port||!['english.beijing.gov.cn','english.shanghai.gov.cn','www.ayfy.com','www.xuanzhou.gov.cn'].includes(url.hostname)||!source.scope||!validDate(source.checked))throw Error('Invalid official editorial source or date');
   const due=new Date(Date.parse(source.checked+'T00:00:00Z')+7*86400000).toISOString().slice(0,10);
   return `<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)}</a><p>${escape(source.scope)} Webpage checked ${escape(source.checked)} (UTC); recheck by ${due}. This review does not confirm individual acceptance, a current price or availability.</p></li>`;
  }).join('');
  const sections=guide.sections.map(s=>`<section><h2>${escape(s.heading)}</h2>${(s.paragraphs||[]).map(p=>`<p>${escape(p)}</p>`).join('')}${s.bullets?.length?'<ul>'+s.bullets.map(b=>'<li>'+escape(b)+'</li>').join('')+'</ul>':''}</section>`).join('');
  const question=guide.deskQuestion;
  const quickQuestion=question?`<details class="desk-question"><summary>${escape(question.label)}</summary><p lang="en">${escape(question.en)}</p><p lang="zh-Hans">${escape(question.zh)}</p></details>`:'';
  const cityRoutes=guide.path==='/china-hospital-appointments.html'?'<nav aria-label="City booking instructions"><a href="/beijing-hospital-appointment-foreign-passport.html" data-campaign-navigation>Beijing passport booking guide</a> · <a href="/shanghai-hospital-appointment-foreign-passport.html" data-campaign-navigation>Shanghai passport booking guide</a></nav>':'';
  const deskCard=`<section class="inquiry-card" aria-label="Bilingual registration desk card"><p class="eyebrow">SHOW AT REGISTRATION DESK · 挂号窗口沟通卡</p><h2>Hand this card to hospital triage or registration staff</h2><div class="zh-phrase-box"><p lang="zh-Hans" class="zh-phrase">您好，我是外籍患者（持外国护照首次就诊），需要前往【国际医疗部 / 特需门诊】挂号。请问护照原件是在人工窗口实名核验吗？海外手机号收不到验证码该如何登记？请问是否有英语接诊或中英文检查报告？</p><p class="small">English translation: Hello, I am an international patient holding a foreign passport visiting for the first time and would like to register for the International Medical / Special-Needs Department. Where should I complete real-name passport verification at a staffed window, how do I register if an overseas phone cannot receive SMS codes, and are English intake or bilingual reports available?</p></div></section>`;
  assets[guide.path]={type:'text/html;charset=utf-8',body:`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(guide.title)} | China Medical Guide</title><meta name="description" content="${escape(guide.description)}"><meta name="robots" content="index,follow"><link rel="canonical" href="${origin+guide.path}"><link rel="stylesheet" href="/style.css"></head><body><a class="skip" href="#main">Skip to main content</a><header class="guide-header"><a class="guide-brand" href="/" data-campaign-navigation><span>China Medical Guide</span> <span lang="zh-Hans">中国医疗指南</span></a><a href="/language.html">Language / 语言</a></header><main id="main" class="info-page"><article itemscope itemtype="https://schema.org/Article"><meta itemprop="dateModified" content="${guide.lastModified||content.reviewed}"><h1 itemprop="headline">${escape(guide.title)}</h1><p itemprop="description">${escape(guide.intro)}</p>${cityRoutes}${quickQuestion}<div class="cta-row"><a class="primary" href="/#check-coverage" data-campaign-coverage>Check directory coverage</a><a class="secondary" href="/hospitals/pumch" data-campaign-navigation>Inspect 1 Free Full Sample Record</a></div><p>Editorial planning checklist by <span itemprop="author" itemscope itemtype="https://schema.org/Organization"><span itemprop="name">China Medical Guide</span></span>. Reviewed <time datetime="${guide.reviewed||content.reviewed}">${guide.reviewed||content.reviewed}</time>. Independent information service; not a hospital or a clinical consultation.</p><link itemprop="mainEntityOfPage" href="${origin+guide.path}">${sections}${deskCard}<section><h2>Sources and limits</h2><p>The local examples below support only the stated administrative context. Our comparison questions are editorial planning aids. We do not infer a nationwide rule or refresh the separate paid hospital records by publishing this guide.</p><ul>${refs}</ul></section><section><h2>Check information coverage before purchase</h2><p>The directory currently contains ${hospitals.length} hospital records and ${feeItems} selected fee items from ${feeHospitals} hospitals. Coverage does not establish a complete treatment estimate or current appointment availability. Read the <a href="/offer.html">full scope and exclusions</a>.</p><p>USD 5 plus applicable taxes shown before payment, for 168 consecutive hours from verified successful payment. No automatic renewal. Information only; you contact hospitals independently.</p><div class="cta-row"><a class="primary" href="/#check-coverage" data-campaign-coverage>Check your condition and adult/child coverage</a><a class="secondary" href="/access.html">Unlock all 30 hospitals ($5)</a></div></section></article></main><script src="/operations.js" data-operations-guide defer></script></body></html>`};
 }
 return assets;
}

export function withAcquisitionNavigation(html, guides, currentPath) {
 const marker = '<!--ACQUISITION_NAVIGATION-->';
 if (html.includes(marker)) {
  const cards = guides.map(({path, card}) =>
   `<a class="discovery-guide-card" href="${escape(path)}" data-campaign-navigation><span>${escape(card.label)}</span><strong>${escape(card.title)}</strong><span>${escape(card.description)}</span></a>`
  ).join('');
  const menu = guides.map(({path, card}) =>
   `<li><a href="${escape(path)}" data-campaign-navigation>${escape(card.label)}</a></li>`
  ).join('');
  return html.replace('<!--ACQUISITION_MENU-->', '<ul>'+menu+'</ul>').replace(marker, '<nav class="discovery-guide-links" aria-label="Free research guides">'+cards+'</nav>');
 }
 const channelLink = guides.some(guide => guide.path === currentPath) ? ' data-campaign-navigation' : '';
 const links = guides.filter(guide => guide.path !== currentPath).map(({path, card}) =>
  `<li><a href="${escape(path)}"${channelLink}>${escape(card.title)}</a></li>`
 ).join('');
 const navigation = '<nav class="guide-next" aria-label="Related research guides"><h2>Related guides</h2><ul>'+links+'</ul></nav>';
 return html.replace('</main>', navigation+'</main>');
}

// Text previews work without third-party scripts, cookies or a new CSP policy.
export function withSocialMetadata(html,path){
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
 if(!title||!description)throw Error('Public search page needs a unique title and description');
 const decode=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
 const metadata={'og:type':'website','og:site_name':'China Medical Guide','og:title':decode(title),'og:description':decode(description),'og:url':origin+path,'twitter:card':'summary','twitter:title':decode(title),'twitter:description':decode(description)};
 return html.replace('</head>',Object.entries(metadata).map(([key,value])=>`<meta ${key.startsWith('og:')?'property':'name'}="${key}" content="${escape(value)}">`).join('')+'</head>');
}
