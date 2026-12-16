export type HomeStyleGroup = "u-v-part-wigs" | "half-wigs" | "crochet";

type StorefrontProduct = {
  title: string;
  productType: string;
};

export function matchesHomeStyleGroup(product: StorefrontProduct, group: HomeStyleGroup): boolean {
  if (group === "crochet") {
    return /crochet/i.test(`${product.title} ${product.productType}`);
  }

  return /kimi curl|zora coil|bouncy/i.test(product.title);
}
