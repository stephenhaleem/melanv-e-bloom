import { test } from "node:test";
import { strict as assert } from "node:assert";
import { searchCatalog } from "./catalog-search.ts";
import { storefrontCopy } from "./storefront-copy.ts";

const products = [
  { title: "Kimi Coil", productType: "U/V Part Wigs", tags: ["Curly"] },
  { title: "Zuri Kinky Straight", productType: "U/V Part Wigs", tags: ["New"] },
  { title: "Burmese Crochet", productType: "Crochet", tags: [] },
];
test("catalog search matches product names irrespective of case", () => {
  assert.deepEqual(
    searchCatalog(products, " Kimi Coil ").map((p) => p.title),
    ["Kimi Coil"],
  );
});
test("catalog search finds construction types and texture tags", () => {
  assert.equal(searchCatalog(products, "crochet")[0]?.title, "Burmese Crochet");
  assert.equal(searchCatalog(products, "curly")[0]?.title, "Kimi Coil");
});
test("Kimi Coil search finds the legacy Shopify product title", () => {
  const legacyKimi = { title: "Kimi Kinky Curl", productType: "U/V Part Wigs", tags: ["Curly"] };
  assert.deepEqual(searchCatalog([legacyKimi], "Kimi Coil"), [legacyKimi]);
  assert.equal(storefrontCopy(legacyKimi.title), "Kimi Coil");
});
test("Shopify spacing variation is presented with the canonical Kimi Coil name", () => {
  const kimi = { title: "Kimi  Coil", productType: "Wig", tags: ["curl"] };
  assert.deepEqual(searchCatalog([kimi], "Kimi Coil"), [kimi]);
  assert.equal(storefrontCopy(kimi.title), "Kimi Coil");
});
test("empty and unmatched queries do not return misleading results", () => {
  assert.deepEqual(searchCatalog(products, "  "), []);
  assert.deepEqual(searchCatalog(products, "missing"), []);
});
