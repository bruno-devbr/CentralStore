import { AppError } from "@/lib/errors/app-error";
import { getError } from "@/lib/errors/get-error";
import { createAdminClient } from "@/lib/supabase/admin";
import { getProductsFromDummy } from "@/scripts/dummyjson/fetch";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = createAdminClient();
    const data = await getProductsFromDummy();

    const { data: categories, error: categoriesError } = await supabase
      .from("categories")
      .select("*");

    if (categoriesError || !categories) {
      throw new AppError(
        "SUPABASE_FETCH_CATEGORIES_ERROR",
        502,
        "Failed to get categories from supabase",
      );
    }

    const { data: productsData, error: productsError } = await supabase
      .from("products")
      .upsert(
        data.products.map((product) => {
          const category = categories.find((c) => c.slug === product.category);

          if (!category) {
            throw new AppError(
              "PRODUCT_CATEGORY_NOT_FOUND",
              422,
              `Category "${product.category}" was not found in Supabase.`,
            );
          }

          return {
            id: crypto.randomUUID(),
            dummyjson_id: product.id,
            category_id: category.id,
            title: product.title,
            description: product.description,
            price: product.price,
            discount_percentage: product.discountPercentage,
            rating: product.rating,
            stock: product.stock,
            tags: product.tags,
            brand: product.brand,
            sku: product.sku,
            weight: product.weight,
            dimensions: product.dimensions,
            warranty_information: product.warrantyInformation,
            shipping_information: product.shippingInformation,
            availability_status: product.availabilityStatus,
            return_policy: product.returnPolicy,
            minimum_order_quantity: product.minimumOrderQuantity,
            meta: product.meta,
            thumbnail: product.thumbnail,
            images: product.images,
          };
        }),
        { onConflict: "dummyjson_id" },
      )
      .select();

    if (productsError || !productsData) {
      throw new AppError(
        "SUPABASE_UPSERT_PRODUCTS_ERROR",
        502,
        "Failed to import products into Supabase.",
      );
    }

    return NextResponse.json({
      success: true,
      imported: productsData.length,
    });
  } catch (error) {
    return getError(error);
  }
}
