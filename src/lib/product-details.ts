import { getProductCategory } from "./storefront-products.ts";

type ProductOption = { name: string; values: string[] };
type Details = { intro: string; points: [string, string][] };

function getTexture(name: string): string {
  const identity = name.toLowerCase();
  if (/\b(?:coil|coily|kinky\s+curl)\b/.test(identity)) return "Kinky-coily, 4A-4B";
  if (/\bbob\b/.test(identity)) return "Kinky textured bob";
  if (/\byaki\b/.test(identity)) return "Yaki straight";
  if (/\bkinky\s+straight\b/.test(identity)) return "Kinky straight";
  if (/\bbouncy\b/.test(identity)) return "Bouncy";
  if (/\bcurl(?:y)?\b/.test(identity)) return "Curly";
  return "Textured hair";
}

function formatLengths(options: ProductOption[]): string {
  const lengths = options.find(({ name }) => /length/i.test(name))?.values ?? [];
  if (!lengths.length) return "Available options, measured stretched";
  return `${lengths.map((value) => value.replace(/["”]/g, "")).join(", ")} inches, measured stretched`;
}

export function getProductDetails(name: string, type: string, options: ProductOption[] = []): Details {
  const category = getProductCategory(type);
  const points: [string, string][] = [
    ["Hair", "100% virgin human hair"],
    ["Texture", getTexture(name)],
    ["Colour", "Natural black/brown (1B)"],
  ];

  if (category === "bundles") {
    points.push(
      ["Quality", "12A quality, approx. 100g per bundle"],
      ["Fullness", "3 bundles should be enough for a full install. Choose 4 for extra extra drama fullness."],
    );
  } else if (category === "clip-ins") {
    points.push(
      ["Weight", "140g/pc"],
      ["Fullness", "A single set gives natural fullness; a double set (for example, 18+18) gives maximum fullness."],
    );
  } else if (category === "crochet") {
    points.push(
      ["Pack options", "Choose 1 pack, 4 packs or 5 packs. Most customers choose 4 packs for a full head; 5 packs add extra fullness. 1 pack remains available as a regular option."],
    );
  } else if (category === "wigs") {
    const constructions = options.find(({ name: optionName }) => /construction|style|cap/i.test(optionName))?.values;
    points.push(
      ["Lengths", formatLengths(options)],
      ["Construction", constructions?.join(" or ") || "V-Part or Half Wig"],
      ["Density", "250% for full hair"],
      ["Cap", "Universal size, 22.5 inch head circumference, adjustable fit"],
    );
  }
  if (category !== "wigs" && options.some(({ name: optionName }) => /length/i.test(optionName))) {
    points.push(["Lengths", formatLengths(options)]);
  }

  points.push(
    ["Length guide", "Coily and curly textures will appear shorter when worn because of natural shrinkage. Bouncy and looser textures will fall longer."],
  );

  return { intro: "", points };
}
