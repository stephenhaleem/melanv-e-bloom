export function searchCatalog<T extends { title: string; productType: string; tags: string[] }>(products: T[], query: string): T[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return products.filter((product) => {
    const searchable = `${product.title} ${product.productType} ${product.tags.join(" ")}`.toLowerCase();
    return words.every((word) => searchable.includes(word));
  });
}