import { getProductsFromDummy } from "./products";

export async function getProductsImagesFromDummy() {
  const products = (await getProductsFromDummy()).products;

  if (products.length === 0) {
    throw new Error("No products found to extract images");
  }

  const data = products.map((product) => ({
    images: product.images ?? [],
    id: product.id,
  }));

  return data;
}
