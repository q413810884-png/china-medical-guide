// Scoped order persistence. TEST remains the default; no automatic migration.
const nonempty = value => typeof value === 'string' && value.length > 0 && value.length <= 200;
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const iso = value => {
  if (!Number.isFinite(Date.parse(value))) throw Error('Valid order timestamp required');
  return new Date(value).toISOString();
};
export function informationCheckoutCreationConflict({orders,owner,requestId,entitlement}) {
  const owned=orders.filter(o=>o.owner===owner);
  // Retrying an existing request only reads/resumes its saved session.
  const existing=owned.find(o=>o.requestId===requestId);
  if(existing&&existing.state!=='created')return null;
  if(entitlement.active)return {code:'access_already_active',expiresAt:entitlement.expiresAt,error:'Test access is already active. No new checkout was created; use your saved access.'};
  const unresolved=owned.find(o=>o.requestId!==requestId&&(['created','checkout_creating','needs_review'].includes(o.state)||o.state==='checkout_ready'&&!o.paymentId));
  return unresolved?{code:'checkout_requires_review',orderId:unresolved.orderId,error:'A previous test checkout awaits confirmation or operator review. Resume or review that order before creating another request.'}:null;
}
export function validateInformationCheckoutURL(value,mode='test') {
  if(!['test','live'].includes(mode))throw Error('Unsupported checkout mode');
  let url;try{url=new URL(value);}catch{throw Error('Invalid checkout URL');}
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash||value.length>4096||
    url.hostname!==(mode==='test'?'test.checkout.dodopayments.com':'checkout.dodopayments.com'))
    throw Error('Untrusted checkout URL');
  return url.href;
}
const fromRow = row => row ? ({orderId:row.id,owner:row.owner,requestId:row.request_key,product:row.product,mode:row.mode,
  providerProductId:row.provider_product_id,providerBrandId:row.provider_brand_id,amountMinor:row.amount_minor,currency:row.currency,
  state:row.state,checkoutId:row.checkout_id,checkoutURL:row.checkout_url,paymentId:row.payment_id,createdAt:row.created_at,updatedAt:row.updated_at}) : null;
export function createInformationOrderStore(DB,{mode='test'}={}) {
  if(!['test','live'].includes(mode))throw Error('Unsupported order namespace');
  const table=mode==='test'?'information_test_checkout_orders':'information_checkout_orders';
  const get = async (id, owner) => fromRow(await DB.prepare(`SELECT * FROM ${table} WHERE id = ? AND owner = ?`).bind(id,owner).first());
  const matchesReviewed = `
    SELECT 1 FROM json_each(?) AS reviewed
    WHERE json_extract(reviewed.value, '$.orderId') = prior.id
      AND json_extract(reviewed.value, '$.checkoutId') = prior.checkout_id
      AND prior.state = 'checkout_ready' AND prior.payment_id IS NULL`;
  // Refuse the new insert or claim if a reviewed checkout was linked to a
  // payment, or changed in any other way, after the provider read.
  const reviewStillCurrent = `NOT EXISTS (
    SELECT 1 FROM json_each(?) AS reviewed
    WHERE NOT EXISTS (
      SELECT 1 FROM ${table} AS prior
      WHERE prior.owner = ?
        AND prior.id = json_extract(reviewed.value, '$.orderId')
        AND prior.checkout_id = json_extract(reviewed.value, '$.checkoutId')
        AND prior.state = 'checkout_ready' AND prior.payment_id IS NULL
    )
  )`;
  const reviewedJSON = expired => {
    if (expired.length && mode !== 'live') throw Error('Checkout expiry review is live-only');
    return JSON.stringify(expired);
  };
  return {
    async create({owner,requestId,providerProductId,providerBrandId,expired=[],now=new Date().toISOString()}) {
      if(!nonempty(owner)||!uuid(requestId)||!nonempty(providerBrandId)||!/^pdt_[A-Za-z0-9_-]{1,160}$/.test(providerProductId||''))throw Error('Invalid test information order');
      const stamp=iso(now),id=crypto.randomUUID();
      const reviewed=reviewedJSON(expired);
      await DB.prepare(`
        INSERT INTO ${table} (id,owner,request_key,product,mode,provider_product_id,provider_brand_id,amount_minor,currency,state,created_at,updated_at)
        SELECT ?,?,?,'all-information-seven-days','${mode}',?,?,500,'USD','created',?,?
        WHERE (SELECT COUNT(*) FROM ${table} WHERE owner = ?) < 100
          AND ${reviewStillCurrent}
          AND NOT EXISTS (
            SELECT 1 FROM ${table} AS prior
            WHERE prior.owner = ? AND prior.request_key != ?
              AND (prior.state != 'checkout_ready' OR prior.payment_id IS NULL)
              AND NOT EXISTS (${matchesReviewed})
          )
        ON CONFLICT(owner, request_key) DO NOTHING
      `).bind(id,owner,requestId,providerProductId,providerBrandId,stamp,stamp,owner,reviewed,owner,owner,requestId,reviewed).run();
      const row=fromRow(await DB.prepare(`SELECT * FROM ${table} WHERE owner = ? AND request_key = ?`).bind(owner,requestId).first());
      if(!row){const unresolved=await DB.prepare(`SELECT id FROM ${table} WHERE owner = ? AND (state != 'checkout_ready' OR payment_id IS NULL) LIMIT 1`).bind(owner).first();if(unresolved||expired.length)throw Object.assign(Error('A previous checkout requires confirmation or operator review; no new checkout was created.'),{status:409,code:'checkout_requires_review'});throw Error('Information-order limit reached');}
      if(row.mode!==mode||row.providerProductId!==providerProductId||row.providerBrandId!==providerBrandId)throw Error('Retry key belongs to a different checkout configuration');
      return row;
    },
    async forOwner(id,owner) {if(!nonempty(owner)||!uuid(id))throw Error('Invalid order lookup');return get(id,owner);},
    async internalById(id) {
      if(!uuid(id))return null;
      return fromRow(await DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first());
    },
    async attachPayment(id,owner,paymentId) {
      if(!uuid(id)||!nonempty(owner)||!/^pay_[A-Za-z0-9_-]{1,160}$/.test(paymentId||''))throw Error('Invalid payment binding');
      await DB.prepare(`UPDATE ${table} SET payment_id = ? WHERE id = ? AND owner = ? AND state = 'checkout_ready' AND (payment_id IS NULL OR payment_id = ?)`).bind(paymentId,id,owner,paymentId).run();
      const row=await get(id,owner);
      if(row?.paymentId!==paymentId)throw Error('Payment binding needs review');
      return row;
    },
    async listForOwner(owner) {
      if(!nonempty(owner))throw Error('Invalid order lookup');
      const result=await DB.prepare(`SELECT * FROM ${table} WHERE owner = ? ORDER BY created_at DESC LIMIT 100`).bind(owner).all();
      return result.results.map(fromRow);
    },
    async claimCheckout(id,owner,now=new Date().toISOString(),expired=[]) {
      const result=await DB.prepare(`UPDATE ${table} SET state = 'checkout_creating', updated_at = ? WHERE id = ? AND owner = ? AND state = 'created' AND ${reviewStillCurrent}`).bind(iso(now),id,owner,reviewedJSON(expired),owner).run();
      return {claimed:result.meta.changes===1,order:await get(id,owner)};
    },
    async attachCheckout({id,owner,checkoutId,checkoutURL,now=new Date().toISOString()}) {
      if(!nonempty(checkoutId)||!nonempty(owner)||!uuid(id))throw Error('Invalid checkout binding');
      const url=validateInformationCheckoutURL(checkoutURL,mode);
      const result=await DB.prepare(`UPDATE ${table} SET state = 'checkout_ready', checkout_id = ?, checkout_url = ?, updated_at = ? WHERE id = ? AND owner = ? AND state = 'checkout_creating'`).bind(checkoutId,url,iso(now),id,owner).run();
      const row=await get(id,owner);
      if(result.meta.changes!==1&&!(row?.state==='checkout_ready'&&row.checkoutId===checkoutId&&row.checkoutURL===url))throw Error('Checkout binding needs review');
      return row;
    },
    async releasePreflightClaim(id,owner,now=new Date().toISOString()) {
      // Internal-only: caller proved that no checkout POST was attempted.
      if(!uuid(id)||!nonempty(owner))throw Error('Invalid preflight claim');
      const result=await DB.prepare(`UPDATE ${table} SET state = 'created', updated_at = ? WHERE id = ? AND owner = ? AND state = 'checkout_creating' AND checkout_id IS NULL AND payment_id IS NULL`).bind(iso(now),id,owner).run();
      return {changed:result.meta.changes===1,order:await get(id,owner)};
    },
    async requireReview(id,owner,now=new Date().toISOString()) {
      // A request may have reached the provider before a timeout. Do not release
      // the claim or create another session until the ambiguity is reconciled.
      const result=await DB.prepare(`UPDATE ${table} SET state = 'needs_review', updated_at = ? WHERE id = ? AND owner = ? AND state = 'checkout_creating'`).bind(iso(now),id,owner).run();
      return {changed:result.meta.changes===1,order:await get(id,owner)};
    }
  };
}
