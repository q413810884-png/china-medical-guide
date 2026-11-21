// Internal normalized records only. A provider adapter must verify signatures
// and re-read provider state before calling this; browser payloads are untrusted.
export function matchInformationPayment(payment, order) {
 const invalid=!payment||!order||order.product!=='all-information-seven-days'||
  !['test','live'].includes(order.mode)||!Number.isSafeInteger(order.amountMinor)||order.amountMinor<=0||
  !/^[A-Z]{3}$/.test(order.currency||'')||
  !['orderId','owner','providerProductId','checkoutId'].every(key=>typeof order[key]==='string'&&order[key].length>0&&payment[key]===order[key])||
  payment.amountMinor!==order.amountMinor||payment.currency!==order.currency||payment.mode!==order.mode||payment.recurring!==false||
  typeof payment.paymentId!=='string'||!payment.paymentId;
 if(invalid)throw Error('Payment does not match the saved information-access order');
 if(payment.refundPending||payment.refunded||payment.disputed)return {status:payment.disputed?'access_revoked':payment.refunded?'refunded':'refund_pending',paymentId:payment.paymentId,owner:order.owner,product:order.product,paidAt:payment.paidAt};
 if(payment.status!=='succeeded')return null;
 const paid=Date.parse(payment.paidAt);
 if(!Number.isFinite(paid))throw Error('Verified payment time required');
 return {status:'paid',paymentId:payment.paymentId,owner:order.owner,product:order.product,paidAt:new Date(paid).toISOString()};
}
