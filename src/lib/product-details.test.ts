import { test } from "node:test";
import { strict as assert } from "node:assert";
import { getProductDetails } from "./product-details.ts";

const points = (name: string, type: string, options?: { name: string; values: string[] }[]) =>
  Object.fromEntries(getProductDetails(name, type, options).points);

test("wig details use current length and construction options", () => {
  const details = points("Kimi Coil", "U/V Part Wigs", [
    { name: "Length", values: ['14"', '18"', '26"'] },
    { name: "Construction", values: ["V-Part", "Half Wig"] },
  ]);
  assert.equal(details.Hair, "100% virgin human hair");
  assert.equal(details.Texture, "Kinky-coily, 4A-4B");
  assert.equal(details.Lengths, "14, 18, 26 inches, measured stretched");
  assert.equal(details.Construction, "V-Part or Half Wig");
  assert.equal(details.Cap, "Universal size, 22.5 inch head circumference, adjustable fit");
});

test("bundle, clip-in, and crochet guidance is tailored by Shopify product type", () => {
  assert.match(points("Zuri Kinky Straight Bundles", "Bundles").Fullness, /3 bundles.*4 for extra extra drama fullness/);
  assert.equal(points("Kimi Coil Clip-ins", "Clip-ins").Weight, "140g/pc");
  assert.match(points("Crochet Hair", "Crochet")["Pack options"], /1 pack, 4 packs or 5 packs/);
});
