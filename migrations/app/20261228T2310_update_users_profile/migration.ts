#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/05a1aefd0b2bc2c3f8618404fbee17822e43860aa90fbd6cd7da99f29f9457ca/contract';
import endContract from '../../snapshots/05a1aefd0b2bc2c3f8618404fbee17822e43860aa90fbd6cd7da99f29f9457ca/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a8cfe73e90e222c3d0d611f6fb3606377ddd89471eb74f735407470a2144b1a9/contract';
import startContract from '../../snapshots/a8cfe73e90e222c3d0d611f6fb3606377ddd89471eb74f735407470a2144b1a9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameColumn({ schema: 'public', table: 'users', column: 'name', to: 'first_name' }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'addresses',
        column: 'country',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'users',
        column: 'last_name',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
