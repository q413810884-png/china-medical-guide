// Optional coarse action counts. No health field, identity, full URL or referrer is sent.
// Known channels accompany internal links; same-origin HttpOnly daily cookie deduplicates counts when enabled.
(()=>{
 if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
 const page=document.currentScript?.hasAttribute('data-operations-guide')?'guide':location.pathname==='/access.html'?'access':['/','/index.html'].includes(location.pathname)?'discovery':null;
 const channels=['google','bing','youtube','tiktok','instagram','facebook','reddit'];
 const current=new URL(location.href);
 const source=current.searchParams.get('utm_source');
 const googleReferral=()=>{
  try{
   const referrer=new URL(document.referrer);
   return ['https://www.google.com','https://google.com'].includes(referrer.origin)
    && ['/', '/search'].includes(referrer.pathname);
  }catch{return false;}
 };
 // A coarse site channel. Search Console remains the source for organic search clicks.
 const channel=source===null?(googleReferral()?'google':'direct'):channels.includes(source)?source:'other';
 if(channels.includes(channel)){
  if(page==='access'){
   const signIn=document.getElementById('accessSignIn');
   if(signIn){
    const returnTo='/access.html?'+new URLSearchParams({utm_source:channel});
    signIn.href='/signin-with-chatgpt?'+new URLSearchParams({return_to:returnTo});
   }
  }
  for(const link of document.querySelectorAll('[data-campaign-coverage], [data-campaign-access], [data-campaign-navigation]')){
   const destination=new URL(link.href);
   if(destination.origin!==current.origin)continue;
   destination.searchParams.set('utm_source',channel);
   link.href=destination.href;
  }
 }
 if(!page)return;
 const enabled=(async()=>{
  try{
   const response=await fetch('/api/operations/config',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(3000)});
   return response.ok&&(await response.json()).enabled===true;
  }catch{return false;}
 })();
 // Listen immediately so a slow config response does not lose early actions.
 let pending=Promise.resolve();
 const send=event=>pending=pending.then(async()=>{
  if(!await enabled)return;
  try{
   await fetch('/api/operations/metrics',{method:'POST',credentials:'same-origin',referrerPolicy:'no-referrer',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,page,channel}),signal:AbortSignal.timeout(3000)});
  }catch{}
 });
 if(page==='access'){
  void send('access_open');
  document.getElementById('purchaseBegin')?.addEventListener('click',()=>send('checkout_prepare'));
 }else if(page==='guide'){
  void send('guide_open');
 }else{
  document.getElementById('discoveryCheck')?.addEventListener('click',()=>send('coverage_check'));
 }
})();
