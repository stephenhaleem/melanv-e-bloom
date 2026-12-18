import { test } from "node:test";
import { strict as assert } from "node:assert";
import { isCrochetStyleLabel, matchesHomeStyleGroup } from "./home-collection-matching.ts";

const products = [
  { title: "Kimi Kinky Curl", productType: "U/V Part Wigs" },
  { title: "Zora Coil", productType: "Half Wig" },
  { title: "ISI Bouncy", productType: "Layered Wigs" },
  { title: "Lola Bouncy", productType: "Layered Wigs" },
  { title: "Alima Bouncy", productType: "Half Wig" },
  { title: "Burmese Crochet", productType: "Crochet" },
  { title: "Kinky Curl Crochet Hair", productType: "Crochet" },
  { title: "Kinky Curl Crotchet Hair", productType: "Crochet" },
  { title: "Zuri Kinky Straight", productType: "U/V Part Wigs" },
];

test("U/V part and half-wig home groups show the shared featured wig set", () => {
  const expected = ["Kimi Kinky Curl", "Zora Coil", "ISI Bouncy", "Lola Bouncy", "Alima Bouncy"];
  for (const group of ["u-v-part-wigs", "half-wigs"] as const) {
    assert.deepEqual(
      products
        .filter((product) => matchesHomeStyleGroup(product, group))
        .map((product) => product.title),
      expected,
    );
  }
});

test("crochet home group shows crochet products only", () => {
  assert.deepEqual(
    products
      .filter((product) => matchesHomeStyleGroup(product, "crochet"))
      .map((product) => product.title),
    ["Burmese Crochet", "Kinky Curl Crochet Hair", "Kinky Curl Crotchet Hair"],
  );
});

test("crochet and crotchet style labels are recognized as the same group", () => {
  assert.equal(isCrochetStyleLabel("Crochet Hair"), true);
  assert.equal(isCrochetStyleLabel("Crotchet Hair"), true);
  assert.equal(isCrochetStyleLabel("Straight Hair"), false);
});
