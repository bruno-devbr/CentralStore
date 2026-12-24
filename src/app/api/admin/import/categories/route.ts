import { getCategoriesFromDummy } from "@/lib/api/imports/categories";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const data = await getCategoriesFromDummy();

    const { error } = await supabaseAdmin.from("categories").upsert(
      data.map((category) => {
        if (!category.name || !category.slug) {
          throw new Error("Category is missing required fields: name or slug");
        }

        return {
          name: category.name,
          slug: category.slug,
        };
      }),
      {
        onConflict: "slug",
      },
    );

    if (error) {
      throw new Error(`Failed to upsert categories: ${error.message}`);
    }

    return NextResponse.json(
      {
        message: "Categories imported successfully",
        imported: data.length,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Internal server error:", error);

    return NextResponse.json(
      { error: "Failed to import categories" },
      { status: 500 },
    );
  }
}
