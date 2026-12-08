// Explicit submission only. Ownership key lives in Sites, not the repository.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const origin='https://careatlas-china-liyue.exquisitegem1.chatgpt.site';
const guides=JSON.parse(fs.readFileSync(new URL('../content/acquisition-guides.json',import.meta.url),'utf8'));
const manifest=JSON.parse(fs.readFileSync(new URL('../content/source-manifest.json',import.meta.url),'utf8'));
const hospitalIds=manifest.records.map(r=>r.id);
const expected=['/','/conditions.html','/language.html',...guides.guides.map(g=>g.path),...hospitalIds.map(id=>'/hospitals/'+id)];
const get=url=>fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)});
export async function submitIndexNow({submit=false,fetcher=get,poster=(url,options)=>fetch(url,options)}={}){
 const sitemap=await fetcher(origin+'/sitemap.xml');
 if(!sitemap.ok)throw Error('Public sitemap unavailable: HTTP '+sitemap.status);
 const urls=[...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 if(urls.length!==expected.length||new Set(urls).size!==urls.length||urls.some(value=>{
  const u=new URL(value);return u.origin!==origin||u.search||u.hash||!expected.includes(u.pathname);
 }))throw Error('Sitemap contains unexpected, duplicate or paid URLs');
 // Never submit an access-denied or noindex URL to a discovery API.
 const responses=await Promise.all(urls.map(url=>fetcher(url)));
 if(responses.some(r=>!r.ok||!/\bindex\s*,\s*follow\b/.test(r.headers.get('x-robots-tag')||'')))throw Error('A discovery page is unavailable or not indexable');
 if(!submit)return {mode:'DRY_RUN',publicURLs:urls.length,submitted:false};
 const keyResponse=await fetcher(origin+'/indexnow-key.txt');
 const key=(await keyResponse.text()).trim();
 if(!keyResponse.ok||!(/^[a-f0-9]{32}$/).test(key))throw Error('IndexNow ownership verification is not deployed');
 const result=await poster('https://api.indexnow.org/indexnow',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).host,key,keyLocation:origin+'/indexnow-key.txt',urlList:urls}),signal:AbortSignal.timeout(15000)});
 if(![200,202].includes(result.status))throw Error('IndexNow request was not accepted: HTTP '+result.status);
 return {mode:'LIVE_PUBLIC_URL_NOTIFICATION',httpStatus:result.status,publicURLs:urls.length,received:[200,202].includes(result.status),pendingVerification:result.status===202,indexingProven:false};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 try{console.log(JSON.stringify(await submitIndexNow({submit:process.argv.includes('--submit')})));}
 catch(error){console.error(error.message);process.exitCode=1;}
}
