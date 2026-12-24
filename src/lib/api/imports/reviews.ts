import { getProductsFromDummy } from "./products";

export async function getProductReviews() {
  const products = (await getProductsFromDummy()).products;

  if (products.length === 0) {
    throw new Error("No products found to extract images");
  }

  const data = products.map((product) => ({
    reviews: product.reviews ?? [],
    id: product.id,
  }));

  return data;
}
