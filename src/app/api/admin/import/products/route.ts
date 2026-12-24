import { getProductsFromDummy } from "@/lib/api/imports/products";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const data = await getProductsFromDummy();

    const { data: categories, error: categoriesError } = await supabaseAdmin
      .from("categories")
      .select("*");

    if (categoriesError) {
      throw new Error();
    }

    const { error } = await supabaseAdmin.from("products").upsert(
      data.products.map((product) => {
        const category = categories.find((c) => c.slug === product.category);

        if (!category) {
          throw new Error();
        }

        if (product.id === undefined) {
          throw new Error("Product is missing required field: id");
        }

        if (product.price === undefined) {
          throw new Error("Product is missing required field: price");
        }

        if (product.stock === undefined) {
          throw new Error("Product is missing required field: stock");
        }

        if (!product.title) {
          throw new Error("Product is missing required field: title");
        }

        return {
          dummyjson_id: product.id,
          category_id: category.id,
          title: product.title,
          description: product.description ?? "",
          price: product.price,
          discount_percentage: product.discountPercentage ?? 0,
          rating: product.rating ?? 0,
          stock: product.stock,
          tags: product.tags,
          brand: product.brand,
          sku: product.sku,
          weight: product.weight,
          dimensions: product.dimensions,
          warranty_information: product.warrantyInformation,
          shipping_information: product.shippingInformation,
          availability_status: product.availabilityStatus ?? "Unknown",
          minimum_order_quantity: product.minimumOrderQuantity ?? 1,
        };
      }),
      {
        onConflict: "dummyjson_id",
      },
    );

    if (error) {
      throw new Error(`Failed to upsert products: ${error.message}`);
    }

    return NextResponse.json(
      {
        message: "products imported successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Internal server error:", error);

    return NextResponse.json(
      { error: "Failed to import products" },
      { status: 500 },
    );
  }
}
