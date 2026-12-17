import type { ShopifyProduct, ShopifyVariant } from "./shopify";

type QuickAddProduct = Pick<ShopifyProduct, "options" | "variants">;

function isTwentyInchValue(value: string) {
  const normalized = value.trim().toLowerCase().replace(/[\s/_()[\]-]+/g, "");
  return /^20(?:$|[^0-9])/i.test(normalized);
}

export function getQuickAddVariant(product: QuickAddProduct): ShopifyVariant | undefined {
  const availableVariants = product.variants.edges
    .map(({ node }) => node)
    .filter((variant) => variant.availableForSale);
  const lengthOption = product.options.find((option) =>
    /length|size|pack|weight/i.test(option.name),
  );

  if (!lengthOption) return availableVariants[0];

  return availableVariants.find((variant) =>
    variant.selectedOptions.some(
      (option) =>
        option.name.toLowerCase().includes("length") && isTwentyInchValue(option.value),
    ),
  );
}
