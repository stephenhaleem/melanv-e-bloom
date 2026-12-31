import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  getOriginalWigName,
  getConstruction,
  getStyleListings,
  getStyleListingTitle,
  getVisibleVariantOptions,
} from "./shopping-experience.ts";

test("texture names preserve the original wig identity", () => {
  assert.equal(getOriginalWigName("Kinky Coil Half Wig"), "Kinky Coil");
  assert.equal(getOriginalWigName("Zora Coil U/V-Part Wig"), "Zora Coil");
});

test("style listings remain separate by construction", () => {
  assert.equal(getStyleListingTitle({ title: "Zora Coil", productType: "Half Wig" }), "Zora Coil Half Wig");
  assert.equal(
    getStyleListingTitle({ title: "Kinky Coil", productType: "U/V Part Wigs" }),
    "Kinky Coil U/V-Part Wig",
  );
});

test("Zuri Kinky Straight is included in both the U/V-part and half-wig groups", () => {
  const listings = getStyleListings({
    title: "Zuri Kinky Straight",
    productType: "U/V Part Wigs",
    options: [{ name: "Wig Construction", values: ["U-Part", "V-Part"] }],
  });
  assert.deepEqual(
    listings.map(({ listingConstruction }) => listingConstruction),
    ["U/V-Part Wig", "Half Wig"],
  );
});

test("construction variants produce separate style listings", () => {
  const listings = getStyleListings({
    title: "Kinky Coil",
    productType: "Wig",
    options: [{ name: "Wig Construction", values: ["Half Wig", "U-Part", "V-Part"] }],
  });
  assert.deepEqual(
    listings.map(({ title, listingConstruction }) => [title, listingConstruction]),
    [
      ["Kinky Coil Half Wig", "Half Wig"],
      ["Kinky Coil U/V-Part Wig", "U/V-Part Wig"],
    ],
  );
});

test("construction selector appears only when multiple construction variants exist", () => {
  const product = {
    title: "Kinky Coil Half Wig",
    productType: "Half Wig",
    options: [{ name: "Construction", values: ["Half Wig"] }, { name: "Length", values: ['14"', '16"'] }],
  };
  assert.deepEqual(
    getVisibleVariantOptions(product, "style").map((option) => option.name),
    ["Length"],
  );
});

test("construction selector offers every available construction variant", () => {
  const product = {
    title: "Kinky Coil U/V-Part Wig",
    productType: "U/V Part Wigs",
    options: [{ name: "Construction", values: ["Half Wig", "U-Part", "V-Part"] }],
  };
  assert.deepEqual(
    getVisibleVariantOptions(product, "style"),
    [{ name: "Construction", values: ["Half Wig", "U-Part", "V-Part"] }],
  );
});
