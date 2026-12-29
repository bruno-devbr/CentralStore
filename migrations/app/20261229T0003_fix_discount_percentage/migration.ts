#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/2676bf72858a345bf5d3f1b39eecdd6155bcacdd6399db19cb2ed2f4126cf740/contract';
import startContract from '../../snapshots/2676bf72858a345bf5d3f1b39eecdd6155bcacdd6399db19cb2ed2f4126cf740/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/73479b66783f6ea18e7037240f0e7d96a3f953c5bf673cf20cde24129d3ff83c/contract';
import endContract from '../../snapshots/73479b66783f6ea18e7037240f0e7d96a3f953c5bf673cf20cde24129d3ff83c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameColumn({
        schema: 'public',
        table: 'products',
        column: 'discountPercentage',
        to: 'discount_percentage',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
