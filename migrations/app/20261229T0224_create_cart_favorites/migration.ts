#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/73479b66783f6ea18e7037240f0e7d96a3f953c5bf673cf20cde24129d3ff83c/contract';
import startContract from '../../snapshots/73479b66783f6ea18e7037240f0e7d96a3f953c5bf673cf20cde24129d3ff83c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e8b6550f18b2d3ad5459af890c526d8f21aea167e8d0740a73a5b8042ed52ff2/contract';
import endContract from '../../snapshots/e8b6550f18b2d3ad5459af890c526d8f21aea167e8d0740a73a5b8042ed52ff2/contract.json' with { type: 'json' };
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
        table: 'cart',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'cart_items',
        columns: [
          col('cart_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('quantity', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('cart_item_quantity_positive_4402679f', sql`quantity > 0`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'favorites',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'cart',
        constraint: 'cart_user_id_key',
        columns: ['user_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'cart_items',
        constraint: 'cart_items_cart_id_product_id_key',
        columns: ['cart_id', 'product_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'favorites',
        constraint: 'favorites_user_id_product_id_key',
        columns: ['user_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'cart_items',
        index: 'cart_items_cart_id_idx_0b3cd05c',
        columns: ['cart_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'cart_items',
        index: 'cart_items_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'favorites',
        index: 'favorites_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'favorites',
        index: 'favorites_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'cart',
        foreignKey: {
          name: 'cart_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'cart_items',
        foreignKey: {
          name: 'cart_items_cart_id_fkey',
          columns: ['cart_id'],
          references: { schema: 'public', table: 'cart', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'cart_items',
        foreignKey: {
          name: 'cart_items_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'favorites',
        foreignKey: {
          name: 'favorites_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'favorites',
        foreignKey: {
          name: 'favorites_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'cart' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'cart_items' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'favorites' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart',
        policy: {
          naming: { kind: 'wire', prefix: 'user_create_cart', hash: 'eaa56c54' },
          tableName: 'cart',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['authenticated'],
          withCheck: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart',
        policy: {
          naming: { kind: 'wire', prefix: 'user_delete_cart', hash: '84193ebf' },
          tableName: 'cart',
          namespaceId: 'public',
          operation: 'delete',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_cart', hash: 'ce0c24a1' },
          tableName: 'cart',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart',
        policy: {
          naming: { kind: 'wire', prefix: 'user_update_cart', hash: '02d9168f' },
          tableName: 'cart',
          namespaceId: 'public',
          operation: 'update',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          withCheck: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart_items',
        policy: {
          naming: { kind: 'wire', prefix: 'user_create_cart_item', hash: '87e0da44' },
          tableName: 'cart_items',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['authenticated'],
          withCheck: sql`
        EXISTS (
          SELECT 1
          FROM public.cart AS c
          WHERE c.id = cart_id
            AND c.user_id = auth.uid()
        )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart_items',
        policy: {
          naming: { kind: 'wire', prefix: 'user_delete_cart_item', hash: '015ea46b' },
          tableName: 'cart_items',
          namespaceId: 'public',
          operation: 'delete',
          roles: ['authenticated'],
          using: sql`
        EXISTS (
          SELECT 1
          FROM public.cart AS c
          WHERE c.id = cart_id
            AND c.user_id = auth.uid()
        )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart_items',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_cart_item', hash: 'efde1dd3' },
          tableName: 'cart_items',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`
        EXISTS (
          SELECT 1
          FROM public.cart AS c
          WHERE c.id = cart_id
            AND c.user_id = auth.uid()
        )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'cart_items',
        policy: {
          naming: { kind: 'wire', prefix: 'user_update_cart_item', hash: '0713dd9f' },
          tableName: 'cart_items',
          namespaceId: 'public',
          operation: 'update',
          roles: ['authenticated'],
          using: sql`
        EXISTS (
          SELECT 1
          FROM public.cart AS c
          WHERE c.id = cart_id
            AND c.user_id = auth.uid()
        )
      `,
          withCheck: sql`
        EXISTS (
          SELECT 1
          FROM public.cart AS c
          WHERE c.id = cart_id
            AND c.user_id = auth.uid()
        )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'favorites',
        policy: {
          naming: { kind: 'wire', prefix: 'user_create_favorites', hash: 'eaa56c54' },
          tableName: 'favorites',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['authenticated'],
          withCheck: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'favorites',
        policy: {
          naming: { kind: 'wire', prefix: 'user_delete_favorites', hash: '84193ebf' },
          tableName: 'favorites',
          namespaceId: 'public',
          operation: 'delete',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'favorites',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_favorites', hash: 'ce0c24a1' },
          tableName: 'favorites',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
