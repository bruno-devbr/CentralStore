import { AppError } from "@/lib/errors/app-error";
import { getError } from "@/lib/errors/get-error";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCategoriesFromDummy } from "@/scripts/dummyjson/fetch";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = createAdminClient();
    const data = await getCategoriesFromDummy();

    const { data: categories, error } = await supabase
      .from("categories")
      .upsert(
        data.map((category) => {
          const { slug, name } = category;

          if (!slug || !name) {
            throw new AppError(
              "INVALID_CATEGORY_DATA",
              400,
              "Category slug and name are required.",
            );
          }

          return {
            id: crypto.randomUUID(),
            dummyjson_slug: slug,
            name,
            slug,
          };
        }),
        {
          onConflict: "dummyjson_slug",
        },
      )
      .select();

    if (error) {
      throw new AppError(
        "CATEGORY_UPSERT_FAILED",
        500,
        "Failed to upsert categories into Supabase.",
      );
    }

    return NextResponse.json({
      success: true,
      imported: categories.length,
    });
  } catch (error) {
    return getError(error);
  }
}
