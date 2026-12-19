import { test } from "node:test";
import { strict as assert } from "node:assert";
import { matchesTextureGroup, TEXTURE_GROUPS } from "./shopping-groups.ts";

const byHandle = (handle: string) => TEXTURE_GROUPS.find((group) => group.handle === handle)!;

test("Coils contains only Kimi and Zora while remaining curly products stay in Curls", () => {
  assert.equal(matchesTextureGroup({ title: "Kimi Coil" }, byHandle("coils")), true);
  assert.equal(matchesTextureGroup({ title: "Kimi  Coil" }, byHandle("coils")), true);
  assert.equal(matchesTextureGroup({ title: "Kimi Kinky Curl" }, byHandle("coils")), true);
  assert.equal(matchesTextureGroup({ title: "Zora Coil" }, byHandle("coils")), true);
  assert.equal(matchesTextureGroup({ title: "Kinky Coil Half Wig" }, byHandle("coils")), false);

  assert.equal(matchesTextureGroup({ title: "Kimi Coil" }, byHandle("curls")), false);
  assert.equal(matchesTextureGroup({ title: "Kimi Kinky Curl" }, byHandle("curls")), false);
  assert.equal(matchesTextureGroup({ title: "Zora Coil" }, byHandle("curls")), false);
  assert.equal(matchesTextureGroup({ title: "Kinky Coil Half Wig" }, byHandle("curls")), true);
  assert.equal(matchesTextureGroup({ title: "Kinky Curl Crochet Hair" }, byHandle("curls")), true);
});

test("texture groups include Straight and Bouncy categories", () => {
  assert.deepEqual(
    TEXTURE_GROUPS.map((group) => group.title),
    ["Coils", "Curls", "Straight", "Bouncy"],
  );
  assert.equal(matchesTextureGroup({ title: "Zuri Kinky Straight" }, byHandle("straight")), true);
  assert.equal(matchesTextureGroup({ title: "ISI Bouncy" }, byHandle("bouncy")), true);
});
