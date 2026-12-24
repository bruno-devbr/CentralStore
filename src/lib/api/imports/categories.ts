import { client } from "../dummyjson/client";

export async function getCategoriesFromDummy() {
  const { data, error } = await client.GET("/products/categories");

  if (error) {
    throw new Error("Failed to fetch categories from DummyJSON");
  }

  if (!data) {
    throw new Error("DummyJSON returned an empty response");
  }

  return data;
}
