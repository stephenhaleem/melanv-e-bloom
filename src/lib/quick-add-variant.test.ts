import { test } from "node:test";
import { strict as assert } from "node:assert";
import type { ShopifyProduct, ShopifyVariant } from "./shopify.ts";
import { getQuickAddVariant } from "./quick-add-variant.ts";

function variant(id: string, length: string, availableForSale = true): ShopifyVariant {
  return {
    id,
    title: length,
    availableForSale,
    price: { amount: "100.00", currencyCode: "GBP" },
    compareAtPrice: null,
    selectedOptions: [{ name: "Length", value: length }],
    image: null,
  };
}

function product(variants: ShopifyVariant[], optionName = "Length"): Pick<ShopifyProduct, "options" | "variants"> {
  return {
    options: [{ name: optionName, values: variants.map(({ title }) => title) }],
    variants: { edges: variants.map((node) => ({ node })) },
  };
}

test("quick add selects the available 20-inch variant", () => {
  const twenty = variant("20", "20 inches");
  assert.equal(getQuickAddVariant(product([variant("18", '18"'), twenty])), twenty);
});

test("quick add recognizes 20-inch pack and weight option values", () => {
  const twenty = variant("20-pack", "20 Inch / 1 Pack / 50g");
  assert.equal(
    getQuickAddVariant(product([variant("18", "18 Inch / 1 Pack / 50g"), twenty], "Size")),
    twenty,
  );
});

test("quick add does not substitute another length when 20 inches is unavailable", () => {
  assert.equal(
    getQuickAddVariant(product([variant("20", '20"', false), variant("22", '22"')])),
    undefined,
  );
});

test("quick add uses the first available variant when the product has no length option", () => {
  const oneSize = variant("one-size", "Signature");
  assert.equal(getQuickAddVariant(product([variant("sold-out", "Signature", false), oneSize], "Style")), oneSize);
});
