import type { ShopifyProduct, ShopifyVariant } from "./shopify";

type QuickAddProduct = Pick<ShopifyProduct, "options" | "variants">;

function isTwentyInchValue(value: string) {
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "");
  return /^20(?:"|″|in(?:ch(?:es)?)?)?$/.test(normalized);
}

export function getQuickAddVariant(product: QuickAddProduct): ShopifyVariant | undefined {
  const availableVariants = product.variants.edges
    .map(({ node }) => node)
    .filter((variant) => variant.availableForSale);
  const lengthOption = product.options.find((option) =>
    option.name.toLowerCase().includes("length"),
  );

  if (!lengthOption) return availableVariants[0];

  return availableVariants.find((variant) =>
    variant.selectedOptions.some(
      (option) =>
        option.name.toLowerCase().includes("length") && isTwentyInchValue(option.value),
    ),
  );
}
