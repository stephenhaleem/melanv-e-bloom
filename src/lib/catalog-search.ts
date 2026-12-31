const SEARCH_SYNONYMS: Record<string, string[]> = {
  "4a": ["4a", "4b", "coil", "coily", "kinky"],
  "4b": ["4a", "4b", "coil", "coily", "kinky"],
  coil: ["coil", "coily", "4a", "4b"],
  coily: ["coil", "coily", "4a", "4b"],
  kinky: ["kinky", "coil", "coily", "4a", "4b"],
  yaki: ["yaki", "straight"],
  bouncy: ["bouncy", "bob"],
};

export function searchCatalog<T extends { title: string; productType: string; tags: string[]; description?: string }>(products: T[], query: string): T[] {
  const words = query.trim().toLowerCase().replace(/[-_/]+/g, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return products.filter((product) => {
    const kimiCoilAlias = /\bkimi\b.*\bkinky\s+curl\b/i.test(product.title) ? "kimi coil" : "";
    const identity = `${product.title} ${kimiCoilAlias} ${product.productType} ${product.tags.join(" ")} ${product.description ?? ""}`.toLowerCase();
    const coilyTextureTerms = /\b(?:coil|coily|kinky\s+curl)\b/.test(identity) ? "4a 4b kinky coily coil" : "";
    const searchable = `${identity} ${coilyTextureTerms}`;
    return words.every((word) => {
      const synonyms = SEARCH_SYNONYMS[word];
      return synonyms
        ? synonyms.some((synonym) => searchable.includes(synonym))
        : searchable.includes(word);
    });
  });
}