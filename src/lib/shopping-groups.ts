export const TEXTURE_GROUPS = [
  { handle: "coils", title: "Coils", match: ["kimi coil", "kimi kinky curl", "zora coil"] },
  { handle: "curls", title: "Curls", match: ["curl", "coil", "wave", "crochet"] },
  { handle: "straight", title: "Straight", match: ["straight", "yaki"] },
  { handle: "bouncy", title: "Bouncy", match: ["bouncy", "bob"] },
];

export function matchesTextureGroup(
  product: { title: string; productType?: string },
  group: (typeof TEXTURE_GROUPS)[number],
) {
  const identity = `${product.title} ${product.productType ?? ""}`.toLowerCase().replace(/\s+/g, " ");

  if (group.handle === "curls") {
    const isExclusiveCoil =
      /\bkimi\b.*\b(?:kinky\s+)?(?:coil|curl)\b/.test(identity) ||
      /\bzora\b.*\bcoil\b/.test(identity);
    if (isExclusiveCoil) return false;
  }

  return group.match.some((match) => identity.includes(match));
}
