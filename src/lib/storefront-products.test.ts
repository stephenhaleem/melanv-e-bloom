import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  cleanProductTitle,
  getProductCardDescriptor,
  getProductCategory,
} from "./storefront-products.ts";

test("Shop categories come exclusively from Shopify product type", () => {
  assert.equal(getProductCategory("U/V Part Wigs"), "wigs");
  assert.equal(getProductCategory("Half Wig"), "wigs");
  assert.equal(getProductCategory("Crochet Hair"), "crochet");
  assert.equal(getProductCategory("Bundles"), "bundles");
  assert.equal(getProductCategory("Clip-ins"), "clip-ins");
  assert.equal(getProductCategory("Other"), null);
});

test("Card labels use useful product details rather than Shopify option placeholders", () => {
  assert.equal(cleanProductTitle("Kimi Coil - TITLE"), "Kimi Coil");
  assert.equal(getProductCardDescriptor("Kimi Coil", "U/V Part Wigs"), "Kinky-coily texture, 4A-4B");
  assert.equal(getProductCardDescriptor("Mina Bob", "Wig"), "Kinky textured bob");
  assert.equal(getProductCardDescriptor("Kimi Coil Clip-ins", "Clip-ins"), "140g/pc");
  assert.equal(getProductCardDescriptor("Zuri Kinky Straight Bundles", "Bundles"), "12A quality · Approx. 100g per bundle");
});
