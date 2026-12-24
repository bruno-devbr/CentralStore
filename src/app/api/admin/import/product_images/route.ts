import { getProductsImagesFromDummy } from "@/lib/api/imports/product_images";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const data = await getProductsImagesFromDummy();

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
