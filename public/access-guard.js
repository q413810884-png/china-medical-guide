// Added only to server-authorized, paywalled HTML. No condition input is read.
(()=>{
 let checking=true,stopped=false,busy=false,expiryTimer,pollTimer;
 const block=event=>{if(checking||stopped){event.preventDefault();event.stopImmediatePropagation();}};
 for(const type of ['click','submit','keydown','input'])document.addEventListener(type,block,true);
 function stop(message){
  stopped=true;checking=true;clearTimeout(expiryTimer);clearTimeout(pollTimer);
  const main=document.createElement('main'),title=document.createElement('h1'),text=document.createElement('p'),link=document.createElement('a');
  title.textContent='Check your information access';text.textContent=message;link.href='/access.html';link.textContent='Check access or contact support';
  main.append(title,text,link);document.body.replaceChildren(main);
  // The replacement contains no research controls; its recovery link must work.
  for(const type of ['click','submit','keydown','input'])document.removeEventListener(type,block,true);
 }
 async function check(){
  if(stopped||busy)return;
  busy=true;checking=true;clearTimeout(expiryTimer);clearTimeout(pollTimer);
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
  try{
   const r=await fetch('/api/access/status',{credentials:'same-origin',cache:'no-store',signal:controller.signal});
   if(r.status===401||r.status===403){stop('Your account no longer has verified active access. Sign in or check your original order. Do not pay again to resolve an uncertain payment.');return;}
   if(!r.ok)throw Error('unavailable');
   const value=await r.json(),remaining=Date.parse(value.entitlement?.expiresAt)-Date.parse(value.serverNow);
   if(!value.entitlement?.active||!Number.isFinite(remaining)||remaining<=0||remaining>168*3600000)throw Error('invalid');
   checking=false;
   expiryTimer=setTimeout(()=>stop('This verified access period has ended. Check your access if you have another purchase.'),remaining);
   pollTimer=setTimeout(check,Math.min(60000,remaining));
  }catch{stop('Access could not be rechecked. Reload or check access when the connection returns. If you already paid, do not pay again.');}
  finally{clearTimeout(timeout);busy=false;}
 }
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
 window.addEventListener('pageshow',()=>check());
 check();
})();
