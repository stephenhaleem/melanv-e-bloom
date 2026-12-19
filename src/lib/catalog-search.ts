export function searchCatalog<T extends { title: string; productType: string; tags: string[] }>(products: T[], query: string): T[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return products.filter((product) => {
    const kimiCoilAlias = /\bkimi\b.*\bkinky\s+curl\b/i.test(product.title) ? "kimi coil" : "";
    const searchable = `${product.title} ${kimiCoilAlias} ${product.productType} ${product.tags.join(" ")}`.toLowerCase();
    return words.every((word) => searchable.includes(word));
  });
}