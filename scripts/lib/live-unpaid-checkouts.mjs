// This product creates Dodo checkouts with the provider's default 24-hour
// expiry. The grace period matches the existing repeat-purchase review.
const CHECKOUT_WINDOW_MS = (24 * 60 + 5) * 60 * 1000;

export async function reviewUnpaidCheckouts({orders, provider, now = Date.now, skipRequestId}) {
 const expired = [];
 let blocker = null;
 const signal = AbortSignal.timeout(2500);
 for (const order of orders) {
  if (order.state === 'created' && order.requestId === skipRequestId) continue;
  if (order.state === 'checkout_ready' && order.paymentId) continue;
  let reason = 'saved_checkout_requires_review_or_resume';
  if (order.state === 'checkout_ready' && !signal.aborted && typeof provider.inspectCheckout === 'function') {
   try {
    const session = await provider.inspectCheckout(order, {signal});
    if (signal.aborted) throw Error('Checkout review timed out');
    const created = Date.parse(session.createdAt);
    if (session.checkoutId === order.checkoutId && Number.isFinite(created)) {
     if (session.paymentId) reason = 'saved_checkout_provider_payment_found';
     else if (session.paymentId === null && session.paymentStatus === null) {
      if (now() >= created + CHECKOUT_WINDOW_MS) {
       expired.push({orderId:order.orderId, checkoutId:order.checkoutId});
       continue;
      }
      reason = 'saved_checkout_provider_payment_unreported';
     }
    }
   } catch {
    // Unknown provider state remains blocking.
   }
  }
  blocker ??= {reason, blockingOrderId:order.orderId};
 }
 return {expired, ...(blocker??{reason:null, blockingOrderId:null})};
}
