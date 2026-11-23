// Proposed hosted integration. Disabled before any DB/provider/session access.
// Deployment, LIVE schema and activation require separate explicit approval.
import {createPreparedLiveInformationProvider} from '../scripts/lib/live-provider-preparation.mjs';
import {createPreparedLiveDelivery} from '../scripts/lib/live-delivery-preparation.mjs';
import {createPreparedLiveHTTP} from '../scripts/lib/live-http-preparation.mjs';
export function createInformationLiveRoutes(hospitals,offer,{fetcher=fetch,now=()=>Date.now()}={}){
 const unavailable=()=>new Response(JSON.stringify({error:'Live sales are not enabled',code:'sales_closed'}),{status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
 const configuredProvider=env=>{
  if(env.DODO_INFORMATION_LIVE_ENABLED!=='true'||env.INFORMATION_PAYWALL!=='enabled'||!env.DB)throw Error('Live access configuration incomplete');
  return createPreparedLiveInformationProvider({env,offer,fetcher});
 };
 return {
 async entitlementFor(owner,env){
  const provider=configuredProvider(env);
  return createPreparedLiveDelivery({DB:env.DB,provider,readInformation:async()=>hospitals,now}).status(owner);
 },
 async fetch(request,env){
  if(env.DODO_INFORMATION_LIVE_ENABLED!=='true')return unavailable();
  // Purchase rollout is separate from delivery: pausing new sales must not
  // revoke an existing buyer's access or reject a signed provider callback.
  const path=new URL(request.url).pathname;
  if(['/api/information/status','/api/information/checkouts'].includes(path)){
   const rollout=env.DODO_INFORMATION_LIVE_ROLLOUT;
   const owner=request.headers.get('oai-authenticated-user-id');
   const email=request.headers.get('oai-authenticated-user-email');
   const allowed=typeof env.DODO_INFORMATION_LIVE_ACCEPTANCE_EMAIL==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.DODO_INFORMATION_LIVE_ACCEPTANCE_EMAIL);
   if(rollout!=='public'&&!(rollout==='acceptance'&&owner&&allowed&&email?.toLowerCase()===env.DODO_INFORMATION_LIVE_ACCEPTANCE_EMAIL.toLowerCase()))return unavailable();
  }

  try{
   // Provider constructor validates merchant approval, exact offer and dedicated
   // LIVE credentials BEFORE requests. Current public offer cannot pass.
   const provider=configuredProvider(env);
   if(!env.DB)return unavailable();
   const routes=createPreparedLiveHTTP({DB:env.DB,provider,readInformation:async()=>hospitals,now,
    origin:'https://careatlas-china-liyue.exquisitegem1.chatgpt.site',
    // Same platform-controlled identity boundary as the existing hosted TEST.
    // Gateway spoof-header stripping must be accepted before activation.
    resolveOwner:async req=>req.headers.get('oai-authenticated-user-id')});
   return await routes.fetch(request);
  }catch{return unavailable();}
 }};
}
