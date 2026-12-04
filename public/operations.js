// Optional coarse action counts. No health field, identity, full URL or referrer is sent.
// No storage, cookies or fingerprint. Known channels can accompany internal links only.
(()=>{
 if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
 const page=location.pathname==='/access.html'?'access':['/','/index.html'].includes(location.pathname)?'discovery':null;
 const channels=['google','bing','youtube','tiktok','instagram','facebook','reddit'];
 const current=new URL(location.href);
 const source=current.searchParams.get('utm_source');
 const googleReferral=()=>{
  if(!URL.canParse(document.referrer))return false;
  const referrer=new URL(document.referrer);
  return ['https://www.google.com','https://google.com'].includes(referrer.origin)
   && ['/', '/search'].includes(referrer.pathname);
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
  for(const link of document.querySelectorAll('[data-campaign-coverage], [data-campaign-access]')){
   const destination=new URL(link.href);
   if(destination.origin!==current.origin)continue;
   destination.searchParams.set('utm_source',channel);
   link.href=destination.href;
  }
 }
 if(!page)return;
 let enabled=false;
 const send=event=>{
  if(!enabled)return;
  void fetch('/api/operations/metrics',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,page,channel}),signal:AbortSignal.timeout(3000)}).catch(()=>{});
 };
 const init=async()=>{
  try{const response=await fetch('/api/operations/config',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(3000)});enabled=response.ok&&(await response.json()).enabled===true;}catch{return;}
  if(!enabled)return;
  if(page==='access'){send('access_open');document.getElementById('purchaseBegin')?.addEventListener('click',()=>send('checkout_prepare'));}
  else document.getElementById('discoveryCheck')?.addEventListener('click',()=>send('coverage_check'));
 };
 void init();
})();
