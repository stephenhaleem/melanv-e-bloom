export type ProductCategory = "wigs" | "crochet" | "bundles" | "clip-ins";

const PLACEHOLDER_WORDS = /\b(?:style|length|title|color|colour)\b/gi;

export function getProductCategory(productType: string): ProductCategory | null {
  const type = productType.trim().toLowerCase();
  if (/\bwig(?:s)?\b/.test(type)) return "wigs";
  if (/\bcrochet\b/.test(type)) return "crochet";
  if (/\bbundle(?:s)?\b/.test(type)) return "bundles";
  if (/\bclip[\s-]*ins?\b/.test(type)) return "clip-ins";
  return null;
}

export function cleanProductTitle(title: string): string {
  const cleaned = title
    .replace(PLACEHOLDER_WORDS, "")
    .replace(/\s*[-–—:|]\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || "Textured hair";
}

export function getProductCardDescriptor(title: string, productType: string): string {
  const category = getProductCategory(productType);
  if (category === "bundles") return "12A quality · Approx. 100g per bundle";
  if (category === "clip-ins") return "140g/pc";
  if (category === "crochet") return "Textured crochet hair";

  const identity = `${title} ${productType}`.toLowerCase();
  if (/\b(?:coil|coily|kinky\s+curl)\b/.test(identity)) return "Kinky-coily texture, 4A-4B";
  if (/\bbob\b/.test(identity)) return "Kinky textured bob";
  if (/\byaki\b/.test(identity)) return "Yaki straight texture";
  if (/\bkinky\s+straight\b/.test(identity)) return "Kinky straight texture";
  if (/\bbouncy\b/.test(identity)) return "Bouncy texture";
  if (/\bcurl(?:y)?\b/.test(identity)) return "Curly texture";
  return "Textured wig";
}
