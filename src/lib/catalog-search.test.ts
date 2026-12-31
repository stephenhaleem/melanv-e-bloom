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
test("catalog search understands common texture names and hair type labels", () => {
  const texturedProducts = [
    { title: "Kimi Coil", productType: "U/V Part Wigs", tags: [], description: "Kinky-coily 4A-4B texture" },
    { title: "Lielle Yaki Straight", productType: "Wigs", tags: [], description: "Yaki texture" },
    { title: "ISI Bouncy Bob", productType: "Wigs", tags: [], description: "Bouncy layers" },
  ];
  for (const query of ["4A", "4B", "coil", "kinky"]) {
    assert.deepEqual(searchCatalog(texturedProducts, query), [texturedProducts[0]]);
  }
  assert.deepEqual(searchCatalog(texturedProducts, "yaki"), [texturedProducts[1]]);
  assert.deepEqual(searchCatalog(texturedProducts, "bouncy"), [texturedProducts[2]]);
});
test("saved welcome copy is normalized to the percentage offer", () => {
  assert.equal(
    storefrontCopy("Restock alerts and a £15 welcome credit on your first order."),
    "Restock alerts and 10% off your first order.",
  );
});
test("empty and unmatched queries do not return misleading results", () => {
  assert.deepEqual(searchCatalog(products, "  "), []);
  assert.deepEqual(searchCatalog(products, "missing"), []);
});
