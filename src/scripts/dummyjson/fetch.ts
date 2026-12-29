import { client } from "@/lib/dummyjson/client";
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
