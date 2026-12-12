import { storefrontCopy } from "./storefront-copy";

type CatalogItem = { handle?: string; title: string; productType: string; tags: string[]; description?: string };

export function isHotTools(item: { productType?: string; title?: string; handle?: string }): boolean {
  return /hot[\s-]*tools/i.test(`${item.productType ?? ""} ${item.title ?? ""} ${item.handle ?? ""}`)
    || /^(signature-straightener|curling-iron|2-in-1-straightener-curler|automatic-curler)$/.test(item.handle ?? "");
}

export function isBackToWork(value: string): boolean {
  return /back[\s-]*to[\s-]*work/i.test(value);
}

export function isRetiredEdit(value: string): boolean {
  return isBackToWork(value) || /summer[\s-]*edit/i.test(value);
}

export function visibleCatalog<T extends CatalogItem>(items: T[]): T[] {
  return items.filter((item) => !isHotTools(item)).map((item) => ({
    ...item,
    title: storefrontCopy(item.title),
    productType: storefrontCopy(item.productType),
    ...(item.description === undefined ? {} : { description: storefrontCopy(item.description) }),
    tags: item.tags.filter((tag) => !isRetiredEdit(tag)).map(storefrontCopy),
  }));
}