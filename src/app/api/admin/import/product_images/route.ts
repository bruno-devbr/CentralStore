import { getProductsImagesFromDummy } from "@/lib/api/imports/product_images";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const data = await getProductsImagesFromDummy();

    const { data: productsList, error: productsListError } = await supabaseAdmin
      .from("products")
      .select("*");

    if (productsListError) {
      throw new Error(`Failed to fetch products: ${productsListError.message}`);
    }

    let imported = 0;

    await Promise.all(
      data.map(async (item) => {
        const product = productsList.find((p) => p.dummyjson_id === item.id);

        if (!product?.id) {
          throw new Error(`Product not found: DummyJSON ID ${item.id}`);
        }

        const images = item.images.map((image, index) => ({
          product_id: product.id,
          storage_path: image,
          position: index,
          is_thumbnail: index === 0,
        }));

        if (images.length === 0) {
          return;
        }

        const { error } = await supabaseAdmin
          .from("products_images")
          .upsert(images);

        if (error) {
          throw new Error(
            `Failed to import images for product ${item.id}: ${error.message}`,
          );
        }

        imported += images.length;
      }),
    );

    return NextResponse.json(
      {
        message: "Product images imported successfully",
        products: data.length,
        imported,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Internal server error:", error);

    return NextResponse.json(
      {
        error: "Failed to import product images",
        details:
          error instanceof Error
            ? error.message
            : "Unknown internal server error",
      },
      { status: 500 },
    );
  }
}
