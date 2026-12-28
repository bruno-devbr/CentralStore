#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/835aff6e117a729dcdeadcf8337aa2472e08fb713a1205aae3c396500b293a0e/contract';
import endContract from '../../snapshots/835aff6e117a729dcdeadcf8337aa2472e08fb713a1205aae3c396500b293a0e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'users' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'users',
        policy: {
          naming: { kind: 'wire', prefix: 'user_read_own', hash: 'b499dcb9' },
          tableName: 'users',
          namespaceId: 'public',
          operation: 'select',
          roles: ['authenticated'],
          using: sql`id = auth.uid()`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'users',
        policy: {
          naming: { kind: 'wire', prefix: 'user_update_own', hash: '988f7d40' },
          tableName: 'users',
          namespaceId: 'public',
          operation: 'update',
          roles: ['authenticated'],
          using: sql`id = auth.uid()`,
          withCheck: sql`id = auth.uid()`,
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
