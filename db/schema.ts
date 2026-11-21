import {sqliteTable,text,integer,uniqueIndex,index,check} from 'drizzle-orm/sqlite-core';
import {sql} from 'drizzle-orm';
export const demoOrders=sqliteTable('demo_orders',{id:text('id').primaryKey(),owner:text('owner').notNull(),hospital:text('hospital').notNull(),payment:text('payment').notNull(),service:text('service').notNull(),revision:integer('revision').notNull(),created:text('created').notNull(),archived:integer('archived').notNull().default(0),requestKey:text('request_key'),snapshot:text('snapshot')},table=>[uniqueIndex('demo_order_owner_request').on(table.owner,table.requestKey)]);
export const deletionReceipts=sqliteTable('deleted_test_requests',{fingerprint:text('fingerprint').primaryKey(),deletedAt:text('deleted_at').notNull(),expiresAt:text('expires_at').notNull()});

// Authorized additive sandbox migration. These never represent live purchases.
export const informationTestCheckoutOrders=sqliteTable('information_test_checkout_orders',{
  id:text('id').primaryKey(),owner:text('owner').notNull(),requestKey:text('request_key').notNull(),
  product:text('product').notNull(),mode:text('mode').notNull(),
  providerProductId:text('provider_product_id').notNull(),providerBrandId:text('provider_brand_id').notNull(),
  amountMinor:integer('amount_minor').notNull(),currency:text('currency').notNull(),state:text('state').notNull(),
  checkoutId:text('checkout_id'),checkoutURL:text('checkout_url'),paymentId:text('payment_id'),
  createdAt:text('created_at').notNull(),updatedAt:text('updated_at').notNull()
},t=>[
  uniqueIndex('information_test_checkout_request').on(t.owner,t.requestKey),
  uniqueIndex('information_test_checkout_session').on(t.checkoutId),
  uniqueIndex('information_test_checkout_payment').on(t.paymentId),
  index('information_test_checkout_owner').on(t.owner),
  check('information_test_product',sql`${t.product} = 'all-information-seven-days'`),
  check('information_test_mode',sql`${t.mode} = 'test'`),
  check('information_test_amount',sql`${t.amountMinor} = 500`),
  check('information_test_currency',sql`${t.currency} = 'USD'`),
  check('information_test_state',sql`${t.state} IN ('created','checkout_creating','checkout_ready','needs_review')`),
  check('information_test_checkout_binding',sql`(${t.state} = 'checkout_ready' AND ${t.checkoutId} IS NOT NULL AND ${t.checkoutURL} IS NOT NULL) OR (${t.state} != 'checkout_ready' AND ${t.checkoutId} IS NULL AND ${t.checkoutURL} IS NULL)`)
]);
export const informationTestAccessEvents=sqliteTable('information_test_access_events',{
  eventId:text('event_id').primaryKey(),paymentId:text('payment_id').notNull(),owner:text('owner').notNull(),
  product:text('product').notNull(),status:text('status').notNull(),paidAt:text('paid_at').notNull(),refundId:text('refund_id')
},t=>[
  index('information_test_access_owner').on(t.owner),
  check('information_test_access_product',sql`${t.product} = 'all-information-seven-days'`),
  check('information_test_access_status',sql`${t.status} IN ('paid','refunded','refund_pending','failed','access_revoked')`)
]);

// Proposed TEST-only recovery audit; hosted migration still requires approval.
export const informationTestRefundRecoveries=sqliteTable('information_test_refund_recoveries',{
  recoveryId:text('recovery_id').primaryKey(),owner:text('owner').notNull(),paymentId:text('payment_id').notNull(),recordJSON:text('record_json').notNull()
},t=>[
  index('information_test_refund_recovery_owner').on(t.owner),
  check('information_test_recovery_identity',sql`COALESCE(json_valid(${t.recordJSON}) AND json_extract(${t.recordJSON}, '$.mode') = 'TEST_REFUND_RECOVERY_V1' AND json_extract(${t.recordJSON}, '$.id') = ${t.recoveryId} AND json_extract(${t.recordJSON}, '$.owner') = ${t.owner} AND json_extract(${t.recordJSON}, '$.paymentId') = ${t.paymentId}, 0)`)
]);

// PROPOSED LIVE storage: local preparation only. Hosted execution requires approval.
export const informationCheckoutOrders=sqliteTable('information_checkout_orders',{
  id:text('id').primaryKey(),owner:text('owner').notNull(),requestKey:text('request_key').notNull(),
  product:text('product').notNull(),mode:text('mode').notNull(),
  providerProductId:text('provider_product_id').notNull(),providerBrandId:text('provider_brand_id').notNull(),
  amountMinor:integer('amount_minor').notNull(),currency:text('currency').notNull(),state:text('state').notNull(),
  checkoutId:text('checkout_id'),checkoutURL:text('checkout_url'),paymentId:text('payment_id'),
  createdAt:text('created_at').notNull(),updatedAt:text('updated_at').notNull()
},t=>[
  uniqueIndex('information_checkout_request').on(t.owner,t.requestKey),
  uniqueIndex('information_checkout_session').on(t.checkoutId),
  uniqueIndex('information_checkout_payment').on(t.paymentId),
  index('information_checkout_owner').on(t.owner),
  check('information_product',sql`${t.product} = 'all-information-seven-days'`),
  check('information_mode',sql`${t.mode} = 'live'`),
  check('information_amount',sql`${t.amountMinor} = 500`),
  check('information_currency',sql`${t.currency} = 'USD'`),
  check('information_state',sql`${t.state} IN ('created','checkout_creating','checkout_ready','needs_review')`),
  check('information_checkout_binding',sql`(${t.state} = 'checkout_ready' AND ${t.checkoutId} IS NOT NULL AND ${t.checkoutURL} IS NOT NULL) OR (${t.state} != 'checkout_ready' AND ${t.checkoutId} IS NULL AND ${t.checkoutURL} IS NULL)`)
]);
export const informationAccessEvents=sqliteTable('information_access_events',{
  eventId:text('event_id').primaryKey(),paymentId:text('payment_id').notNull(),owner:text('owner').notNull(),
  product:text('product').notNull(),status:text('status').notNull(),paidAt:text('paid_at').notNull(),refundId:text('refund_id')
},t=>[
  index('information_access_owner').on(t.owner),
  check('information_access_product',sql`${t.product} = 'all-information-seven-days'`),
  check('information_access_status',sql`${t.status} IN ('paid','refunded','refund_pending','failed','access_revoked')`)
]);
export const informationRefundRecoveries=sqliteTable('information_refund_recoveries',{
  recoveryId:text('recovery_id').primaryKey(),owner:text('owner').notNull(),paymentId:text('payment_id').notNull(),recordJSON:text('record_json').notNull()
},t=>[
  index('information_refund_recovery_owner').on(t.owner),
  check('information_recovery_identity',sql`COALESCE(json_valid(${t.recordJSON}) AND json_extract(${t.recordJSON}, '$.mode') = 'LIVE_REFUND_RECOVERY_V1' AND json_extract(${t.recordJSON}, '$.id') = ${t.recoveryId} AND json_extract(${t.recordJSON}, '$.owner') = ${t.owner} AND json_extract(${t.recordJSON}, '$.paymentId') = ${t.paymentId}, 0)`)
]);
