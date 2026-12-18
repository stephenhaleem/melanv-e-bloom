export type HomeStyleGroup = "u-v-part-wigs" | "half-wigs" | "crochet";

type StorefrontProduct = {
  title: string;
  productType: string;
};

export function isCrochetStyleLabel(label: string): boolean {
  return /cro(?:t)?chet/i.test(label);
}

export function matchesHomeStyleGroup(product: StorefrontProduct, group: HomeStyleGroup): boolean {
  if (group === "crochet") {
    return isCrochetStyleLabel(`${product.title} ${product.productType}`);
  }

  return /kimi (kinky )?curl|zora coil|bouncy/i.test(product.title);
}
