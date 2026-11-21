// Only the information TEST product. No route or live mode is enabled here.
import {informationDodoTestConfig} from './dodo-provider.mjs';
import {validateInformationCheckoutURL} from './information-orders.mjs';
async function providerJSON(route,env,fetcher,options={}) {
  const stage=options.method==='POST'?'checkout_create':'catalog_read';
  let r;
  // Workers rejects redirect:error before sending. Manual keeps credentials on
  // the fixed provider origin; all 3xx responses fail the !ok check below.
  try {r=await fetcher('https://test.dodopayments.com'+route,{...options,redirect:'manual',headers:{Authorization:'Bearer '+env.DODO_INFORMATION_API_KEY,Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{})},signal:AbortSignal.timeout(15000)});}
  catch {console.error(JSON.stringify({event:'information_test_provider_failure',stage,reason:'transport'}));throw Error('Payment sandbox transport failed');}
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json')) {
    console.error(JSON.stringify({event:'information_test_provider_failure',stage,status:r.status,reason:r.ok?'content_type':'http'}));
    throw Error('Payment sandbox request failed');
  }
  const text=await r.text();if(new TextEncoder().encode(text).length>1048576)throw Error('Payment sandbox response too large');
  try{return JSON.parse(text);}catch{throw Error('Invalid payment sandbox response');}
}
export function informationDodoCatalogMatches(product,cfg) {
  const p=product?.price;
  return product?.product_id===cfg.productId&&product.business_id===cfg.businessId&&product.brand_id===cfg.brandId&&product.is_recurring===false&&
    p?.type==='one_time_price'&&p.price===500&&p.currency==='USD'&&p.tax_inclusive===false&&p.pay_what_you_want===false&&p.purchasing_power_parity===false&&(p.discount||0)===0&&(p.discount_bps||0)===0;
}
export async function verifyInformationDodoCatalog({env,fetcher=fetch}) {
  const cfg=informationDodoTestConfig(env,{requireWebhook:false});
  const product=await providerJSON('/products/'+encodeURIComponent(cfg.productId),env,fetcher);
  if(!informationDodoCatalogMatches(product,cfg))
    {console.error(JSON.stringify({event:'information_test_provider_failure',stage:'catalog_validation',reason:'offer_mismatch'}));throw Error('Sandbox catalog differs from the approved test offer');}
  return cfg;
}
export async function createInformationDodoCheckout({order,env,fetcher=fetch}) {
  const cfg=informationDodoTestConfig(env,{requireWebhook:false});
  if(!order||order.mode!=='test'||order.product!=='all-information-seven-days'||order.providerProductId!==cfg.productId||order.providerBrandId!==cfg.brandId||order.amountMinor!==500||order.currency!=='USD'||!order.orderId||!order.owner)
    throw Error('Stored test checkout configuration mismatch');
  try {await verifyInformationDodoCatalog({env,fetcher});}
  catch {throw Object.assign(Error('Sandbox catalog preflight failed before checkout creation'),{checkoutNotAttempted:true});}
  const data=await providerJSON('/checkouts',env,fetcher,{method:'POST',body:JSON.stringify({
    product_cart:[{product_id:cfg.productId,quantity:1}],billing_currency:'USD',
    feature_flags:{allow_currency_selection:false,allow_discount_code:false},
    return_url:'https://careatlas-china-liyue.exquisitegem1.chatgpt.site/payment-test.html?returned=1',
    metadata:{information_product:order.product,order_id:order.orderId,owner:order.owner}
  })});
  if(typeof data.session_id!=='string'||!/^[A-Za-z0-9_-]{1,200}$/.test(data.session_id))throw Error('Invalid sandbox checkout session');
  return {checkoutId:data.session_id,checkoutURL:validateInformationCheckoutURL(data.checkout_url)};
}
export async function beginInformationDodoCheckout({store,owner,requestId,env,fetcher=fetch}) {
  const cfg=informationDodoTestConfig(env,{requireWebhook:false});
  const order=await store.create({owner,requestId,providerProductId:cfg.productId,providerBrandId:cfg.brandId});
  if(order.state==='checkout_ready')return {order,reused:true};
  if(order.state==='needs_review')return {order,reviewRequired:true};
  const claim=await store.claimCheckout(order.orderId,owner);
  if(!claim.claimed)return {order:claim.order,pending:claim.order?.state==='checkout_creating',reused:claim.order?.state==='checkout_ready',reviewRequired:claim.order?.state==='needs_review'};
  let stage='provider';
  try {
    const checkout=await createInformationDodoCheckout({order:claim.order,env,fetcher});
    stage='checkout_persistence';
    return {order:await store.attachCheckout({id:order.orderId,owner,...checkout}),reused:false};
  } catch(error) {
    if(stage==='provider'&&error.checkoutNotAttempted===true){
      const released=await store.releasePreflightClaim(order.orderId,owner);
      if(released.changed){
        console.error(JSON.stringify({event:'information_test_checkout_failure',stage:'catalog_preflight',orderId:order.orderId}));
        throw Object.assign(Error('Catalog checks failed before a checkout request was sent. Retry this same saved request after the catalog or connection is corrected.'),{status:503,code:'checkout_not_attempted'});
      }
    }
    console.error(JSON.stringify({event:'information_test_checkout_failure',stage,orderId:order.orderId}));
    await store.requireReview(order.orderId,owner);
    throw Error('Sandbox checkout could not be confirmed. Refresh this order; do not create another payment request.');
  }
}
