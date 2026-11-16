import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const demoOrders=sqliteTable('demo_orders',{id:text('id').primaryKey(),owner:text('owner').notNull(),hospital:text('hospital').notNull(),payment:text('payment').notNull(),service:text('service').notNull(),revision:integer('revision').notNull(),created:text('created').notNull()});
