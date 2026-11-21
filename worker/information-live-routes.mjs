// Proposed hosted integration. Disabled before any DB/provider/session access.
// Deployment, LIVE schema and activation require separate explicit approval.
import {createPreparedLiveInformationProvider} from '../scripts/lib/live-provider-preparation.mjs';
import {createPreparedLiveHTTP} from '../scripts/lib/live-http-preparation.mjs';
export function createInformationLiveRoutes(hospitals,offer,{fetcher=fetch,now=()=>Date.now()}={}){
 const unavailable=()=>new Response(JSON.stringify({error:'Live sales are not enabled'}),{status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
 return {async fetch(request,env){
  if(env.DODO_INFORMATION_LIVE_ENABLED!=='true')return unavailable();
  try{
   // Provider constructor validates merchant approval, exact offer and dedicated
   // LIVE credentials BEFORE requests. Current public offer cannot pass.
   const provider=createPreparedLiveInformationProvider({env,offer,fetcher});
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
