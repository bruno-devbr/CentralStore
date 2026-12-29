#!/usr/bin/env -S node
import type { Contract as Start } from "../../snapshots/d11bab6be6f611cec24765fa7e9eebfbb8a3ea85ff711a6380819a3c0651037c/contract";
import startContract from "../../snapshots/d11bab6be6f611cec24765fa7e9eebfbb8a3ea85ff711a6380819a3c0651037c/contract.json" with { type: "json" };
import type { Contract as End } from "../../snapshots/db601c2b6af0ec7a0043102571a259e3e7a2d65fa8cd2a49b64d81c21089fcb7/contract";
import endContract from "../../snapshots/db601c2b6af0ec7a0043102571a259e3e7a2d65fa8cd2a49b64d81c21089fcb7/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  col,
  placeholder,
  sql,
} from "@prisma/orm-postgres/migration";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";

const { sql: db } = postgres({
  contract: contractFromJson<End>(endContract),
});

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: "public",
        table: "order_items",
        column: col("product_title", "text", {
          codecRef: { codecId: "pg/text@1" },
        }),
      }),
      this.dataTransform(
        this.endContract,
        "backfill-order_items-product_title",
        {
          backfillsColumn: {
            schema: "public",
            table: "order_items",
            column: "product_title",
          },

          check: () =>
            db.public.order_items
              .select("id")
              .where((f, fns) => fns.eq(f.product_title, null))
              .limit(1),

          run: () =>
            db.public.order_items
              .update((f, fns) => ({
                product_title: fns.raw`
          (
            SELECT p.title
            FROM public.products AS p
            WHERE p.id = ${f.product_id}
          )
        `.returns("pg/text@1"),
              }))
              .where((f, fns) => fns.eq(f.product_title, null)),
        },
      ),
      this.setNotNull({
        schema: "public",
        table: "order_items",
        column: "product_title",
      }),
      this.createIndex({
        schema: "public",
        table: "addresses",
        index: "addresses_one_default_per_user_edfc551a",
        columns: ["user_id"],
        extras: { where: sql`(is_default = true)`, unique: true },
      }),
      this.createRlsPolicy({
        schema: "public",
        table: "reviews",
        policy: {
          naming: {
            kind: "wire",
            prefix: "user_create_review",
            hash: "e36cbebf",
          },
          tableName: "reviews",
          namespaceId: "public",
          operation: "insert",
          roles: ["authenticated"],
          withCheck: sql`
        user_id = auth.uid()
        AND EXISTS (
          SELECT 1
          FROM public.orders AS o
          INNER JOIN public.order_items AS oi
            ON oi.order_id = o.id
          WHERE o.user_id = auth.uid()
            AND o.payment_status = 'paid'
            AND oi.product_id = reviews.product_id
        )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: "public",
        table: "reviews",
        policy: {
          naming: {
            kind: "wire",
            prefix: "user_update_review",
            hash: "6f67753d",
          },
          tableName: "reviews",
          namespaceId: "public",
          operation: "update",
          roles: ["authenticated"],
          using: sql`user_id = auth.uid()`,
          withCheck: sql`
        user_id = auth.uid()
        AND EXISTS (
          SELECT 1
          FROM public.orders AS o
          INNER JOIN public.order_items AS oi
            ON oi.order_id = o.id
          WHERE o.user_id = auth.uid()
            AND o.payment_status = 'paid'
            AND oi.product_id = reviews.product_id
        )
      `,
          permissive: true,
        },
      }),
      this.dropRlsPolicy({
        schema: "public",
        table: "reviews",
        policy: "user_create_review_eaa56c54",
      }),
      this.dropRlsPolicy({
        schema: "public",
        table: "reviews",
        policy: "user_update_review_02d9168f",
      }),
      this.dropRlsPolicy({
        schema: "public",
        table: "users",
        policy: "user_update_own_988f7d40",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
