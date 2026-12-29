#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/05a1aefd0b2bc2c3f8618404fbee17822e43860aa90fbd6cd7da99f29f9457ca/contract';
import startContract from '../../snapshots/05a1aefd0b2bc2c3f8618404fbee17822e43860aa90fbd6cd7da99f29f9457ca/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/2676bf72858a345bf5d3f1b39eecdd6155bcacdd6399db19cb2ed2f4126cf740/contract';
import endContract from '../../snapshots/2676bf72858a345bf5d3f1b39eecdd6155bcacdd6399db19cb2ed2f4126cf740/contract.json' with { type: 'json' };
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
        table: 'categories',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('dummyjson_slug', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'products',
        columns: [
          col('availability_status', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('brand', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('category_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('dimensions', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('discountPercentage', 'numeric(5,2)', {
            codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 5, scale: 2 } },
          }),
          col('dummyjson_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('images', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('meta', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('minimum_order_quantity', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('price', 'numeric(12,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col('rating', 'numeric(3,2)', {
            codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 3, scale: 2 } },
          }),
          col('return_policy', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shipping_information', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sku', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('stock', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('tags', 'text[]', { notNull: true, codecRef: { codecId: 'pg/text@1', many: true } }),
          col('thumbnail', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('warranty_information', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('weight', 'numeric(10,2)', {
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'products_images_elem_not_null_2f12556f',
            sql`array_position("images", NULL) IS NULL`,
          ),
          checkExpression(
            'products_tags_elem_not_null_aecbe9e2',
            sql`array_position("tags", NULL) IS NULL`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'categories',
        constraint: 'categories_dummyjson_slug_key',
        columns: ['dummyjson_slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'categories',
        constraint: 'categories_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'products',
        constraint: 'products_dummyjson_id_key',
        columns: ['dummyjson_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'products',
        index: 'products_category_id_idx_da7213d4',
        columns: ['category_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'products',
        foreignKey: {
          name: 'products_category_id_fkey',
          columns: ['category_id'],
          references: { schema: 'public', table: 'categories', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'categories' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'products' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'categories',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_category', hash: 'fe8f1189' },
          tableName: 'categories',
          namespaceId: 'public',
          operation: 'select',
          roles: ['anon', 'authenticated'],
          using: sql`true`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'products',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_product', hash: 'fe8f1189' },
          tableName: 'products',
          namespaceId: 'public',
          operation: 'select',
          roles: ['anon', 'authenticated'],
          using: sql`true`,
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
