import { getCategoriesFromDummy } from "@/lib/api/imports/categories";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const data = await getCategoriesFromDummy();

    return NextResponse.json(data, {
      status: 200,
    });
  } catch (error) {
    console.error("Internal server error:", error);

    return NextResponse.json(
      { error: "Failed to import categories" },
      { status: 500 },
    );
  }
}
