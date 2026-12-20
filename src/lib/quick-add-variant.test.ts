import { test } from "node:test";
import { strict as assert } from "node:assert";
import type { ShopifyProduct, ShopifyVariant } from "./shopify.ts";
import {
  getQuickAddVariant,
  isKinkyCurlCrochetPackProduct,
} from "./quick-add-variant.ts";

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

function product(
  variants: ShopifyVariant[],
  optionName = "Length",
  title = "Synthetic Hair",
): Pick<ShopifyProduct, "title" | "options" | "variants"> {
  return {
    title,
    options: [{ name: optionName, values: variants.map(({ title }) => title) }],
    variants: { edges: variants.map((node) => ({ node })) },
  };
}

test("quick add selects the available 20-inch variant", () => {
  const twenty = variant("20", "20 inches");
  assert.equal(getQuickAddVariant(product([variant("18", '18"'), twenty])), twenty);
});

test("quick add recognizes the 20-inch 4-pack 200g variant", () => {
  const twenty = variant("20-pack", "20 Inch (4 Pack/200g)");
  assert.equal(
    getQuickAddVariant(
      product([variant("18", "18 Inch (4 Pack/200g)"), twenty], "Size", "Crochet Hair"),
    ),
    twenty,
  );
});

test("quick add selects separate Shopify 20 inch, 4 pack, and 200g options", () => {
  const crochet = variant("one-pack", "20 Inch / 1 Pack / 50g");
  crochet.selectedOptions = [
    { name: "Length", value: "20 Inch" },
    { name: "Pack", value: "1 Pack" },
    { name: "Weight", value: "50g" },
  ];
  const fourPack = variant("four-pack", "20 Inch / 4 Pack / 200g");
  fourPack.selectedOptions = [
    { name: "Length", value: "20 Inch" },
    { name: "Pack", value: "4 Pack" },
    { name: "Weight", value: "200g" },
  ];
  assert.equal(
    getQuickAddVariant(product([crochet, fourPack], "Length", "Kinky Curl Crotchet Human Hair")),
    fourPack,
  );
});

test("crochet quick add does not fall back to another 20-inch variant", () => {
  const onePack = variant("one-pack", "20 Inch / 1 Pack / 50g");
  assert.equal(
    getQuickAddVariant(product([onePack], "Length", "Kinky Curl Crotchet Human Hair")),
    undefined,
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
  assert.equal(
    getQuickAddVariant(product([variant("sold-out", "Signature", false), oneSize], "Style")),
    oneSize,
  );
});

test("only kinky curl crochet products use the 4/pack label", () => {
  assert.equal(
    isKinkyCurlCrochetPackProduct({ title: "Kinky Curl Crochet Human Hair" }),
    true,
  );
  assert.equal(
    isKinkyCurlCrochetPackProduct({ title: "Kinky Curl Crotchet Human Hair" }),
    true,
  );
  assert.equal(isKinkyCurlCrochetPackProduct({ title: "Zuri Kinky Straight" }), false);
  assert.equal(isKinkyCurlCrochetPackProduct({ title: "Coco Curl" }), false);
});
