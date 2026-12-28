#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/9df5ca49592ec54b7e1ce1f0ab907d7de3cd20864df53ae836635de30916216d/contract';
import startContract from '../../snapshots/9df5ca49592ec54b7e1ce1f0ab907d7de3cd20864df53ae836635de30916216d/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a8cfe73e90e222c3d0d611f6fb3606377ddd89471eb74f735407470a2144b1a9/contract';
import endContract from '../../snapshots/a8cfe73e90e222c3d0d611f6fb3606377ddd89471eb74f735407470a2144b1a9/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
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
        table: 'addresses',
        columns: [
          col('city', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('complement', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_default', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('neighborhood', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('postal_code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('recipient_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('state', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('street', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'addresses',
        index: 'addresses_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'addresses',
        foreignKey: {
          name: 'addresses_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'addresses' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'addresses',
        policy: {
          naming: { kind: 'wire', prefix: 'user_create_adress', hash: 'eaa56c54' },
          tableName: 'addresses',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['authenticated'],
          withCheck: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'addresses',
        policy: {
          naming: { kind: 'wire', prefix: 'user_delete_adress', hash: '84193ebf' },
          tableName: 'addresses',
          namespaceId: 'public',
          operation: 'delete',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'addresses',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_adress', hash: 'ce0c24a1' },
          tableName: 'addresses',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`user_id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'addresses',
        policy: {
          naming: { kind: 'wire', prefix: 'user_update_adress', hash: '02d9168f' },
          tableName: 'addresses',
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
