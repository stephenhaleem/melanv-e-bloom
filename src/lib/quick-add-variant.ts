import type { ShopifyProduct, ShopifyVariant } from "./shopify";

type QuickAddProduct = Pick<ShopifyProduct, "title" | "options" | "variants">;

function isTwentyInchValue(value: string) {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s/_()[\]-]+/g, "");
  return /^20(?:$|[^0-9])/i.test(normalized);
}

function isTwentyInchFourPackTwoHundredGramVariant(variant: ShopifyVariant) {
  const variantValues = [variant.title, ...variant.selectedOptions.map((option) => option.value)];
  const allValues = variantValues
    .join(" ")
    .toLowerCase()
    .replace(/[\s/_()[\]-]+/g, "");
  const hasTwentyInch = variantValues.some(isTwentyInchValue);
  return hasTwentyInch && /4pack/.test(allValues) && /200g/.test(allValues);
}

export function isKinkyCurlCrochetPackProduct(
  product: Pick<ShopifyProduct, "title">,
) {
  return /\bkinky\b.*\b(?:crochet|crotchet)\b/i.test(product.title);
}

export function getQuickAddVariant(product: QuickAddProduct): ShopifyVariant | undefined {
  const availableVariants = product.variants.edges
    .map(({ node }) => node)
    .filter((variant) => variant.availableForSale);
  const isCrochet = /\bcrochet\b|\bcrotchet\b/i.test(product.title);
  const exactFourPackVariant = availableVariants.find(isTwentyInchFourPackTwoHundredGramVariant);
  if (exactFourPackVariant) return exactFourPackVariant;
  if (isCrochet) return undefined;

  const lengthOption = product.options.find((option) =>
    /length|size|pack|weight/i.test(option.name),
  );

  if (!lengthOption) return availableVariants[0];

  return availableVariants.find((variant) =>
    variant.selectedOptions.some(
      (option) => option.name.toLowerCase().includes("length") && isTwentyInchValue(option.value),
    ),
  );
}
