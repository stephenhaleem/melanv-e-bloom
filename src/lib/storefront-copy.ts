/** Clean presentation text, including previously saved store copy. */
export function storefrontCopy(value: string): string {
  return value
    .replace(/\bkimi\s+kinky\s+curl\b/gi, "Kimi Coil")
    .replace(/\bkimi\s+coil\b/gi, "Kimi Coil")
    .replace(/\b(?:concierge|conceirge|concie?rge)\b/gi, (word) => /^[A-Z]/.test(word) ? "Team" : "team")
    .replace(/\b(?:atelier|atellier|maison|couture)\b/gi, "MELANVÉE")
    .replace(/\b(?:the|our) house\b/gi, "our textured hair collection")
    .replace(/^House$/i, "About MELANVÉE")
    .replace(/\bwardrobe of textures\b/gi, "collection of textured hair")
    .replace(/\bsilhouette\b/gi, "shape")
    .replace(/(\d)[–—](?=\d)/g, "$1 to ")
    .replace(/\s*[–—]\s*/g, ", ")
    .replace(/^,\s*/, "");
}