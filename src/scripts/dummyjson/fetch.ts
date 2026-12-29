import { client } from "@/lib/dummyjson/client";
import { components } from "@/lib/dummyjson/schema";
import { AppError } from "@/lib/errors/app-error";

export async function getCategoriesFromDummy() {
  const { data, error } = await client.GET("/products/categories");

  if (error || !data) {
    throw new AppError(
      "DUMMYJSON_FETCH_CATEGORIES_ERROR",
      502,
      "Failed to fetch categories from DummyJSON.",
    );
  }

  return data;
}

export async function getProductsFromDummy() {
  let skip = 0;
  let total: number | undefined;
  const products: components["schemas"]["Product"][] = [];

  do {
    const { data, error } = await client.GET("/products", {
      params: {
        query: {
          limit: 30,
          skip,
        },
      },
    });

    if (error || !data) {
      throw new AppError(
        "DUMMYJSON_FETCH_PRODUCTS_ERROR",
        502,
        "Failed to fetch products from DummyJSON.",
      );
    }

    products.push(...(data.products ?? []));
    total = data.total;
    skip += data.limit ?? 30;
  } while (total !== undefined && skip < total);

  return {
    products,
    total,
  };
}
