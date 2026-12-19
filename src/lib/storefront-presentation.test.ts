import { test } from "node:test";
import { strict as assert } from "node:assert";
import { isBackToWork, isHotTools, isRetiredEdit, visibleCatalog } from "./storefront-presentation";

test("Hot Tools products are hidden from the visible catalog", () => {
  const tools = ["signature-straightener", "curling-iron", "2-in-1-straightener-curler", "automatic-curler"];
  for (const handle of tools) assert.equal(isHotTools({ handle }), true);
  assert.deepEqual(visibleCatalog([{ title: "Signature Straightener", productType: "Hot Tools", tags: [] }]), []);
});

test("Back to Work labels and collections are removed without hiding the hair", () => {
  assert.equal(isBackToWork("The Back to Work Edit"), true);
  assert.equal(isBackToWork("back-to-work"), true);
  assert.equal(isBackToWork("Signature"), false);
  assert.deepEqual(visibleCatalog([{ title: "Zuri Kinky Straight", productType: "U/V Part Wigs", tags: ["Back to Work", "New"] }]),
    [{ title: "Zuri Kinky Straight", productType: "U/V Part Wigs", tags: ["New"] }]);
});

test("Summer Edit is retired without removing its hair products", () => {
  assert.equal(isRetiredEdit("Summer Edit"), true);
  assert.equal(isRetiredEdit("summer-edit"), true);
  assert.equal(isRetiredEdit("Summer Crochet"), false);
  assert.deepEqual(visibleCatalog([{ title: "Summer Crochet", productType: "Crochet", tags: ["Summer Edit", "Loved"] }]),
    [{ title: "Summer Crochet", productType: "Crochet", tags: ["Loved"] }]);
});
