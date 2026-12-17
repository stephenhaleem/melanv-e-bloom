type Details = { intro: string; points: [string, string][] };

const BY_TYPE: Record<string, (name: string) => Details> = {};

export function getProductDetails(name: string, type: string): Details {
  return BY_TYPE[type]?.(name) ?? { intro: "", points: [] };
}
