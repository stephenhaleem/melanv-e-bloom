import { test } from "node:test";
import { strict as assert } from "node:assert";
import { searchCatalog } from "./catalog-search";

const products = [
  { title: "Kimi Curl", productType: "U/V Part Wigs", tags: ["Curly"] },
  { title: "Zuri Kinky Straight", productType: "U/V Part Wigs", tags: ["New"] },
  { title: "Burmese Crochet", productType: "Crochet", tags: [] },
];
test("catalog search matches product names irrespective of case", () => {
  assert.deepEqual(searchCatalog(products, " KIMI curl ").map((p) => p.title), ["Kimi Curl"]);
});
test("catalog search finds construction types and texture tags", () => {
  assert.equal(searchCatalog(products, "crochet")[0]?.title, "Burmese Crochet");
  assert.equal(searchCatalog(products, "curly")[0]?.title, "Kimi Curl");
});
test("empty and unmatched queries do not return misleading results", () => {
  assert.deepEqual(searchCatalog(products, "  "), []);
  assert.deepEqual(searchCatalog(products, "missing"), []);
});