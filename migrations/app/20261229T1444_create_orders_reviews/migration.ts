#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d11bab6be6f611cec24765fa7e9eebfbb8a3ea85ff711a6380819a3c0651037c/contract';
import endContract from '../../snapshots/d11bab6be6f611cec24765fa7e9eebfbb8a3ea85ff711a6380819a3c0651037c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e8b6550f18b2d3ad5459af890c526d8f21aea167e8d0740a73a5b8042ed52ff2/contract';
import startContract from '../../snapshots/e8b6550f18b2d3ad5459af890c526d8f21aea167e8d0740a73a5b8042ed52ff2/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'order_items',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('order_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('quantity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('unit_price', 'numeric(12,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('order_item_quantity_positive_4402679f', sql`quantity > 0`),
          checkExpression('unit_price_nonnegative_3c1fb11f', sql`unit_price >= 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'orders',
        columns: [
          col('city', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('complement', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('country', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('neighborhood', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('payment_status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('postal_code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('recipient_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shipping_cost', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col('state', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('street', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('subtotal', 'numeric(12,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col('total', 'numeric(12,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'order_payment_status_valid_5e5319d7',
            sql`payment_status IN ('pending', 'paid', 'failed', 'refunded')`,
          ),
          checkExpression(
            'order_status_valid_6d90aeb5',
            sql`status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')`,
          ),
          checkExpression('order_total_consistent_f44f503b', sql`total = subtotal + shipping_cost`),
          checkExpression('shipping_cost_nonnegative_df6d452d', sql`shipping_cost >= 0`),
          checkExpression('subtotal_positive_94a5e1af', sql`subtotal > 0`),
          checkExpression('total_positive_d7e9fd79', sql`total > 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'reviews',
        columns: [
          col('comment', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('rating', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('review_rating_range_a517f074', sql`rating >= 1 AND rating <= 5`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'order_items',
        constraint: 'order_items_order_id_product_id_key',
        columns: ['order_id', 'product_id'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'products',
        constraint: 'product_discount_range_4786d9ef',
        expression: sql`discount_percentage IS NULL OR (discount_percentage >= 0 AND discount_percentage <= 100)`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'products',
        constraint: 'product_minimum_order_positive_430bc308',
        expression: sql`minimum_order_quantity IS NULL OR minimum_order_quantity > 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'products',
        constraint: 'product_price_positive_82d504f3',
        expression: sql`price > 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'products',
        constraint: 'product_rating_range_cb4c3985',
        expression: sql`rating IS NULL OR (rating >= 0 AND rating <= 5)`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'products',
        constraint: 'product_stock_nonnegative_fd296d5d',
        expression: sql`stock >= 0`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'reviews',
        constraint: 'reviews_user_id_product_id_key',
        columns: ['user_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'order_items',
        index: 'order_items_order_id_idx_39ad19ad',
        columns: ['order_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'order_items',
        index: 'order_items_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'reviews',
        index: 'reviews_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'reviews',
        index: 'reviews_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'order_items',
        foreignKey: {
          name: 'order_items_order_id_fkey',
          columns: ['order_id'],
          references: { schema: 'public', table: 'orders', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'order_items',
        foreignKey: {
          name: 'order_items_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'orders',
        foreignKey: {
          name: 'orders_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reviews',
        foreignKey: {
          name: 'reviews_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reviews',
        foreignKey: {
          name: 'reviews_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'order_items' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'orders' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'reviews' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'order_items',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_order_item', hash: '7e6eed83' },
          tableName: 'order_items',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`
        EXISTS (
          SELECT 1
          FROM public.orders AS o
          WHERE o.id = order_id
            AND o.user_id = auth.uid()
        )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'orders',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_order', hash: 'ce0c24a1' },
          tableName: 'orders',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'reviews',
        policy: {
          naming: { kind: 'wire', prefix: 'user_create_review', hash: 'eaa56c54' },
          tableName: 'reviews',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['authenticated'],
          withCheck: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'reviews',
        policy: {
          naming: { kind: 'wire', prefix: 'user_delete_review', hash: '84193ebf' },
          tableName: 'reviews',
          namespaceId: 'public',
          operation: 'delete',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'reviews',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_review', hash: 'fe8f1189' },
          tableName: 'reviews',
          namespaceId: 'public',
          operation: 'select',
          roles: ['anon', 'authenticated'],
          using: sql`true`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'reviews',
        policy: {
          naming: { kind: 'wire', prefix: 'user_update_review', hash: '02d9168f' },
          tableName: 'reviews',
          namespaceId: 'public',
          operation: 'update',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          withCheck: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
