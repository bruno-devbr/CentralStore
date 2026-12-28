#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/835aff6e117a729dcdeadcf8337aa2472e08fb713a1205aae3c396500b293a0e/contract';
import startContract from '../../snapshots/835aff6e117a729dcdeadcf8337aa2472e08fb713a1205aae3c396500b293a0e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/9df5ca49592ec54b7e1ce1f0ab907d7de3cd20864df53ae836635de30916216d/contract';
import endContract from '../../snapshots/9df5ca49592ec54b7e1ce1f0ab907d7de3cd20864df53ae836635de30916216d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.setDefault({
        schema: 'public',
        table: 'users',
        column: col('updated_at', 'timestamptz(3)', {
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
