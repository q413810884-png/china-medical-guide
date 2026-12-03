// Optional coarse action counts. No health field, identity, full URL or referrer is sent.
// No storage, cookies or fingerprint. Known channels can accompany internal links only.
(()=>{
 if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
 const page=location.pathname==='/access.html'?'access':['/','/index.html'].includes(location.pathname)?'discovery':null;
 const channels=['google','bing','youtube','tiktok','instagram','facebook','reddit'];
 const source=new URL(location.href).searchParams.get('utm_source');
 const channel=source===null?'direct':channels.includes(source)?source:'other';
 if(page==='access'&&channels.includes(source)){
  const signIn=document.getElementById('accessSignIn');
  if(signIn){
   const returnTo='/access.html?'+new URLSearchParams({utm_source:source});
   signIn.href='/signin-with-chatgpt?'+new URLSearchParams({return_to:returnTo});
  }
 }
 if(!page){
  if(channels.includes(source)){
   for(const link of document.querySelectorAll('[data-campaign-coverage]')){
    const destination=new URL(link.href);
    destination.searchParams.set('utm_source',source);
    link.href=destination.href;
   }
  }
  return;
 }
 let enabled=false;
 const send=event=>{
  if(!enabled)return;
  void fetch('/api/operations/metrics',{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,page,channel}),signal:AbortSignal.timeout(3000)}).catch(()=>{});
 };
 const init=async()=>{
  try{const response=await fetch('/api/operations/config',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(3000)});enabled=response.ok&&(await response.json()).enabled===true;}catch{return;}
  if(!enabled)return;
  if(page==='access'){send('access_open');document.getElementById('purchaseBegin')?.addEventListener('click',()=>send('checkout_prepare'));}
  else document.getElementById('discoveryCheck')?.addEventListener('click',()=>send('coverage_check'));
 };
 void init();
})();
