// OFFLINE ONLY: no route, authentication integration, migration or live activation.
import {createInformationOrderStore} from '../../worker/information-orders.mjs';
import {createAccessStore,saveVerifiedAccessEvent} from '../../worker/access-store.mjs';
import {evaluateAccess} from '../../worker/access.mjs';
export function createPreparedLiveDelivery({DB,provider,readInformation,now=()=>Date.now()}) {
 if(provider?.identity?.mode!=='live'||typeof provider.reconcileWebhook!=='function'||typeof readInformation!=='function')throw Error('Live provider and information reader required');
 const orders=createInformationOrderStore(DB,{mode:'live'}),access=createAccessStore(DB);
 return {
  async receive({raw,headers}) {
   const result=await provider.reconcileWebhook({raw,headers,loadOrder:id=>orders.internalById(id),findPaidAt:(payment,owner)=>access.paidAtForPayment(payment,owner),now:now()});
   if(!result.record)return {accepted:!result.reviewRequired,ignored:result.ignored===true,reviewRequired:result.reviewRequired===true};
   // Bind before entitlement writes: an interrupted write can be retried, but
   // a second payment may never silently replace the original transaction.
   const record=result.record,order=await orders.internalById(result.orderId);
   if(!order||order.mode!=='live'||order.owner!==record.owner||order.product!==record.product||order.providerProductId!==provider.identity.providerProductId||order.providerBrandId!==provider.identity.providerBrandId)throw Error('Delivery order binding mismatch');
   await orders.attachPayment(order.orderId,order.owner,record.paymentId);
   await saveVerifiedAccessEvent(DB,result.eventId,record);
   return {accepted:true,status:record.status};
  },
  async status(owner) {
   if(typeof owner!=='string'||!owner.trim())throw Error('Authenticated owner required');
   return evaluateAccess(await access.forOwner(owner),owner,now());
  },
  async deliver(owner) {
   const entitlement=await this.status(owner);
   if(!entitlement.active)return {status:403,entitlement};
   return {status:200,entitlement,information:await readInformation()};
  }
 };
}
