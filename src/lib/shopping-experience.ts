export type ShoppingView = "style" | "texture";

export type Construction =
  | "Half Wig"
  | "U-Part Wig"
  | "V-Part Wig"
  | "U/V-Part Wig";

type ConstructionProduct = {
  title: string;
  productType?: string;
  options?: Array<{ name: string; values: string[] }>;
};

const CONSTRUCTION_SUFFIX =
  /\s+(?:-?\s*)?(?:(?:U\s*\/\s*V)[- ]?Part|\bU-Part|\bV-Part|\bHalf)\s*Wig$/i;

export function getOriginalWigName(title: string): string {
  return title
    .replace(CONSTRUCTION_SUFFIX, "")
    .replace(/\s+(?:U\/V Part|U-Part|V-Part|Half Wig)$/i, "")
    .trim();
}

export function getConstruction(product: ConstructionProduct): Construction | null {
  const identity = `${product.title} ${product.productType ?? ""}`.toLowerCase();
  if (/u\s*\/\s*v(?:\s|-)*part/.test(identity)) return "U/V-Part Wig";
  if (/\bv[- ]?part/.test(identity)) return "V-Part Wig";
  if (/\bu[- ]?part/.test(identity)) return "U-Part Wig";
  if (/\bhalf\s*wig\b/.test(identity)) return "Half Wig";

  const constructionOptions = (product.options ?? [])
    .filter((option) => isConstructionOptionName(option.name))
    .flatMap((option) => option.values)
    .join(" ");
  const text = constructionOptions.toLowerCase();
  if (/u\s*\/\s*v(?:\s|-)*part|u\/v\s*part/.test(text)) return "U/V-Part Wig";
  if (/v[- ]?part/.test(text)) return "V-Part Wig";
  if (/u[- ]?part/.test(text)) return "U-Part Wig";
  if (/\bhalf\s*wig\b/.test(text)) return "Half Wig";
  if (/\bzuri kinky straight\b/.test(identity)) return "U/V-Part Wig";
  return null;
}

function constructionValues(product: ConstructionProduct): string[] {
  return (product.options ?? [])
    .filter((option) => isConstructionOptionName(option.name))
    .flatMap((option) => option.values);
}

export function getStyleListings<T extends ConstructionProduct>(product: T): Array<T & { listingConstruction: Construction }> {
  const values = constructionValues(product);
  const constructions: Construction[] = [];
  if (values.some((value) => /\bhalf\s*wig\b/i.test(value))) constructions.push("Half Wig");
  if (values.some((value) => /\bu[- ]?part\b|\bv[- ]?part\b|\bu\s*\/\s*v[- ]?part\b/i.test(value))) {
    constructions.push("U/V-Part Wig");
  }
  if (constructions.length === 0) {
    const construction = getConstruction(product);
    if (construction) constructions.push(construction);
  }
  if (/\bzuri kinky straight\b/i.test(product.title)) {
    if (!constructions.includes("Half Wig")) constructions.push("Half Wig");
    if (!constructions.includes("U/V-Part Wig")) constructions.push("U/V-Part Wig");
  }
  return constructions.map((listingConstruction) => ({
    ...product,
    listingConstruction,
    title: `${getOriginalWigName(product.title)} ${listingConstruction}`,
    productType: listingConstruction,
  }));
}

export function getStyleListingTitle(product: ConstructionProduct): string {
  const construction = getConstruction(product);
  const originalName = getOriginalWigName(product.title);
  if (!construction) return product.title;
  if (/u\/v|u-part|v-part|half wig/i.test(product.title)) return product.title;
  return `${originalName} ${construction}`;
}

export function isConstructionOptionName(name: string): boolean {
  return /(?:wig\s*)?(?:construction|style|cap)/i.test(name);
}

export function getVisibleVariantOptions(
  product: ConstructionProduct,
  view: ShoppingView,
  listingConstruction?: Construction,
) {
  const construction = listingConstruction ?? getConstruction(product);
  return (product.options ?? [])
    .map((option) => {
      if (!isConstructionOptionName(option.name)) return option;
      if (view === "style" && construction === "Half Wig") return null;
      if (view === "style" && construction === "U/V-Part Wig") {
        return {
          ...option,
          values: option.values.filter((value) => /^(?:U[- ]?Part(?:\s*Wig)?|V[- ]?Part(?:\s*Wig)?)$/i.test(value)),
        };
      }
      if (view === "texture") {
        return {
          ...option,
          values: option.values.filter((value) => !/length|size/i.test(value)),
        };
      }
      return option;
    })
    .filter((option): option is NonNullable<typeof option> => Boolean(option))
    .filter((option) => option.values.length > 1);
}
