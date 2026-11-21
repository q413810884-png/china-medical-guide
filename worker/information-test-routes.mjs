// Restricted sandbox routes; disabled unless the complete test configuration is supplied.
// The explicit test switch, test API key and one allowed platform account are all required.
import {createInformationOrderStore,informationCheckoutCreationConflict} from './information-orders.mjs';
import {createAccessStore,saveVerifiedAccessEvent} from './access-store.mjs';
import {evaluateAccess} from './access.mjs';
import {informationDodoTestConfig,reconcileInformationDodoWebhook} from './dodo-provider.mjs';
import {beginInformationDodoCheckout,verifyInformationDodoCatalog} from './dodo-checkout.mjs';
import {reviewInformationTestPayment} from './information-review.mjs';
import {prepareInformationRefundRecovery} from './information-refund-recovery.mjs';
import {createInformationRefundStore} from './information-refund-store.mjs';
const TEST_ACCESS_TABLE='information_test_access_events';
export function createInformationTestRoutes(hospitals,{fetcher=fetch,now=()=>Date.now()}={}) {
  const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}});
  const fail=(message,status)=>Object.assign(new Error(message),{status});
  async function bodyText(request,limit) {
    if(Number(request.headers.get('Content-Length'))>limit)throw fail('Request too large',413);
    const reader=request.body?.getReader();if(!reader)return '';
    const chunks=[];let size=0;
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw fail('Request too large',413);}chunks.push(value);}
    const bytes=new Uint8Array(size);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.length;}
    return new TextDecoder().decode(bytes);
  }
  const view=order=>({id:order.orderId,requestId:order.requestId,mode:'TEST ONLY',state:order.state,amountMinor:order.amountMinor,currency:order.currency,checkoutURL:order.checkoutURL,paymentLinked:!!order.paymentId,createdAt:order.createdAt});
  return {async fetch(request,env) {
    let phase='request';
    try {
      const url=new URL(request.url),path=url.pathname;
      if(!path.startsWith('/api/information-test/'))return null;
      try{informationDodoTestConfig(env);}catch{return json({error:'Information payment sandbox is not enabled or fully configured'},503);}
      if(!env.DB)return json({error:'Information payment sandbox database is unavailable'},503);
      const orders=createInformationOrderStore(env.DB),access=createAccessStore(env.DB,TEST_ACCESS_TABLE);
      const recovery=env.DODO_INFORMATION_TEST_REFUND_RECOVERY_ENABLED==='true'?createInformationRefundStore(env.DB):null;
      const entitlementFor=async owner=>recovery?recovery.entitlement(owner,now()):evaluateAccess(await access.forOwner(owner),owner,now());
      async function recoverOrder(order){
        if(!recovery||!order?.paymentId)return {outcome:'manual_review',reason:'Recovery disabled or bound payment missing',writesPerformed:false};
        const snapshot=await recovery.forOwner(order.owner);
        const decision=await prepareInformationRefundRecovery({order,events:snapshot.events,paymentId:order.paymentId,env,fetcher,now:now()});
        if(decision.outcome!=='restore_remaining')return decision;
        const saved=await recovery.append(decision.recovery,snapshot.events);
        const entitlement=await entitlementFor(order.owner);
        return {mode:'TEST ONLY',outcome:entitlement.active?'remaining_access_restored':'manual_review',writesPerformed:saved.inserted,entitlement};
      }
      if(path==='/api/information-test/dodo-webhook') {
        if(request.method!=='POST')return json({error:'Method not allowed'},405);
        if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'JSON required'},415);
        const raw=await bodyText(request,262144);
        let receipt;
        phase='webhook_reconcile';
        try {
          receipt=await reconcileInformationDodoWebhook({raw,headers:request.headers,env,now:now(),fetcher,
            loadOrder:id=>orders.internalById(id),findPaidAt:(paymentId,owner)=>access.paidAtForPayment(paymentId,owner)});
        }catch(error) {
          const known=['Payment provider read failed','Payment business or brand mismatch','Stored information order mismatch','Stored payment binding needs review','Payment does not match checkout, product or amount','Payment refund/dispute state is incomplete','Unknown refund state requires review'];
          console.error(JSON.stringify({event:'information_test_webhook_failure',phase,reason:known.includes(error.message)?error.message:'validation_or_transport'}));
          if(/signature|webhook headers|signing key/i.test(error.message))return json({error:'Invalid sandbox webhook authentication'},401);
          if(error.message==='Payment is not a website information order')return json({received:true,ignored:true,mode:'TEST ONLY'});
          return json({error:'Sandbox webhook requires retry or operator review'},503);
        }
        if(receipt.ignored)return json({received:true,ignored:true,mode:'TEST ONLY'});
        if(receipt.reviewRequired)return json({received:true,reviewRequired:true,mode:'TEST ONLY'},202);
        if(receipt.record) {
          // Bind the payment before granting. A failed access write may safely retry;
          // a different payment must never silently replace this order's binding.
          phase='payment_binding';
          await orders.attachPayment(receipt.orderId,receipt.record.owner,receipt.paymentId);
          // An old success notification can be replayed after a refund. The
          // authoritative reread then yields refunded rather than paid. Keep
          // both observations, deduplicated by notification and observed state.
          phase='observation_key';
          const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(receipt.eventId+'\0'+receipt.record.status));
          const observationId='dodo_state_v1_'+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
          phase='access_persistence';
          await saveVerifiedAccessEvent(env.DB,observationId,receipt.record,TEST_ACCESS_TABLE);
          if(recovery){await recovery.associateRefund(observationId,receipt.record,receipt.refundId);if(receipt.eventType==='refund.failed')await recoverOrder(await orders.internalById(receipt.orderId));}
        }
        return json({received:true,eventId:receipt.eventId,accessEventRecorded:!!receipt.record,mode:'TEST ONLY'});
      }
      const owner=request.headers.get('oai-authenticated-user-id');
      if(!owner)return json({error:'Sign in to use the restricted payment sandbox'},401);
      const allowedEmail=env.DODO_INFORMATION_TEST_USER_EMAIL;
      const email=request.headers.get('oai-authenticated-user-email');
      if(!allowedEmail||!email||email.toLowerCase().trim()!==allowedEmail.toLowerCase().trim())return json({error:'This account is not allowed to use the payment sandbox'},403);
      if(path==='/api/information-test/catalog-check'&&request.method==='GET') {
        await verifyInformationDodoCatalog({env,fetcher});
        return json({mode:'TEST ONLY',protocolRevision:'observations-v1',catalogVerified:true,amountMinor:500,currency:'USD'});
      }
      if(path==='/api/information-test/orders'&&request.method==='GET')return json({mode:'TEST ONLY',refundRecoveryEnabled:!!recovery,orders:(await orders.listForOwner(owner)).map(view)});
      if((path==='/api/information-test/review'||path==='/api/information-test/recover-refund')&&request.method==='POST') {
        if(request.headers.get('Origin')!==url.origin||request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return json({error:'Same-origin JSON required'},403);
        let body;try{body=JSON.parse(await bodyText(request,1000));}catch(error){if(error.status)throw error;return json({error:'Invalid JSON'},400);}
        if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['orderId','paymentId'].includes(k))||typeof body.orderId!=='string'||!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(body.orderId)||
          (body.paymentId!==undefined&&!/^pay_[A-Za-z0-9_-]{1,160}$/.test(body.paymentId)))return json({error:'Only a test order and optional payment reference are accepted'},400);
        const order=await orders.forOwner(body.orderId,owner);
        if(!order)return json({error:'Test order not found'},404);
        if(path.endsWith('/recover-refund')){
          if(!recovery)return json({error:'TEST refund recovery is disabled'},503);
          if(body.paymentId!==undefined)return json({error:'Recovery uses only the stored payment binding'},400);
          try{const result=await recoverOrder(order);return json(result,result.outcome==='remaining_access_restored'?200:409);}catch{return json({error:'TEST recovery not confirmed; refresh saved access before retrying'},503);}
        }
        try{return json(await reviewInformationTestPayment({order,paymentId:body.paymentId,records:await access.forOwner(owner),env,fetcher,now:now(),...(recovery?{entitlementForPayment:id=>recovery.entitlement(owner,now(),id)}:{})}));}
        catch(error){const unavailable=/provider read failed|response too large|provider response/i.test(error.message)||error instanceof TypeError||error.name==='TimeoutError';return json({error:unavailable?'Provider review unavailable. No payment or access state changed.':'Payment could not be matched to this test order. No payment or access state changed.'},unavailable?503:409);}
      }
      if(path==='/api/information-test/access'&&request.method==='GET') {
        const entitlement=await entitlementFor(owner);
        return json({mode:'TEST ONLY',entitlement,...(entitlement.active?{hospitals}:{error:'No active test entitlement'})},entitlement.active?200:403);
      }
      if(path==='/api/information-test/checkouts') {
        if(request.method!=='POST')return json({error:'Method not allowed'},405);
        if(request.headers.get('Origin')!==url.origin||request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return json({error:'Same-origin JSON required'},403);
        let body;try{body=JSON.parse(await bodyText(request,1000));}catch(error){if(error.status)throw error;return json({error:'Invalid JSON'},400);}
        if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(key=>key!=='requestId')||typeof body.requestId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId))return json({error:'Only a synthetic request identifier is accepted'},400);
        const conflict=informationCheckoutCreationConflict({orders:await orders.listForOwner(owner),owner,requestId:body.requestId,entitlement:await entitlementFor(owner)});
        if(conflict)return json({mode:'TEST ONLY',...conflict},409);
        try {
          const result=await beginInformationDodoCheckout({store:orders,owner,requestId:body.requestId,env,fetcher});
          return json({mode:'TEST ONLY',order:view(result.order),reused:!!result.reused,reviewRequired:!!result.reviewRequired,pending:!!result.pending},result.pending||result.reviewRequired?409:200);
        }catch(error){if(error.status===503&&error.code==='checkout_not_attempted')return json({mode:'TEST ONLY',code:error.code,error:'Catalog checks failed before a checkout request was sent. Retry this same saved request after the catalog or connection is corrected.'},503);if(error.status===409&&error.code==='checkout_requires_review')return json({mode:'TEST ONLY',code:error.code,error:error.message},409);return json({error:'Sandbox checkout needs refresh or operator review; do not create another request'},503);}
      }
      return json({error:'Sandbox route not found'},404);
    }catch(error){if(!error.status)console.error(JSON.stringify({event:'information_test_route_failure',phase,reason:['Conflicting payment event; access record was not replaced','Payment binding needs review','Invalid verified access event'].includes(error.message)?error.message:'internal'}));return json({error:error.status?error.message:'Payment sandbox unavailable; inspect saved state before retrying'},error.status||503);}
  }};
}
