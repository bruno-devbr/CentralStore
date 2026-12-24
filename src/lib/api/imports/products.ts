import { client } from "../dummyjson/client";
import type { components } from "../dummyjson/types";

type Product = components["schemas"]["Product"];

export async function getProductsFromDummy() {
  let skip = 0;
  let total = Infinity;

  const limit = 30;

  const products: Product[] = [];

  while (skip < total) {
    const { data, error } = await client.GET("/products", {
      params: {
        query: {
          limit,
          skip,
        },
      },
    });

    if (error) {
      throw new Error("Failed to fetch products from DummyJSON");
    }

    if (!data) {
      throw new Error("DummyJSON returned an empty products response");
    }

    products.push(...(data.products ?? []));

    total = data.total ?? 0;
    skip += limit;
  }

  return {
    products,
    total,
  };
}
