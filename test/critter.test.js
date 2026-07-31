"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const Critter = require("../critter.js");

test("generate is deterministic for a given seed", () => {
  const a = Critter.generate(12345);
  const b = Critter.generate(12345);
  assert.deepStrictEqual(a, b, "same seed should produce identical critters");
});

test("different seeds usually produce different critters", () => {
  const a = Critter.generate(1);
  const b = Critter.generate(999999);
  assert.notDeepStrictEqual(a, b);
});

test("generated critter has all required fields", () => {
  const c = Critter.generate(42);
  for (const key of ["name", "rarity", "rarityLabel", "palette", "ear", "eye", "pattern"]) {
    assert.ok(c[key] !== undefined && c[key] !== null, "missing field: " + key);
  }
  assert.ok(typeof c.name === "string" && c.name.length > 0, "name should be non-empty");
});

test("rarity is always one of the defined tiers", () => {
  const valid = new Set(Critter.RARITIES.map((r) => r.key));
  for (let seed = 0; seed < 500; seed++) {
    const c = Critter.generate(seed);
    assert.ok(valid.has(c.rarity), "unexpected rarity: " + c.rarity);
  }
});

test("rarity distribution roughly matches the weights", () => {
  const counts = {};
  const N = 20000;
  for (let seed = 0; seed < N; seed++) {
    const c = Critter.generate(seed);
    counts[c.rarity] = (counts[c.rarity] || 0) + 1;
  }
  // Common should be the most frequent; legendary the least.
  assert.ok(counts.common > counts.uncommon, "common should outnumber uncommon");
  assert.ok((counts.legendary || 0) > 0, "legendary pulls should still happen");
  assert.ok(counts.common > (counts.legendary || 0) * 5, "legendary should be rare");
});

test("toSvg returns valid-looking inline SVG markup", () => {
  const c = Critter.generate(7);
  const svg = Critter.toSvg(c);
  assert.ok(svg.startsWith("<svg"), "should start with <svg>");
  assert.ok(svg.includes("</svg>"), "should be closed");
  assert.ok(svg.includes(c.palette.body), "should use the body color");
  assert.ok(svg.includes(c.name), "aria-label should include the name");
});

test("legendary critters wear a crown, epics wear a bow", () => {
  // Scan seeds until we find one of each and check the accessory rule.
  let sawLegendary = false;
  let sawEpic = false;
  for (let seed = 0; seed < 5000 && !(sawLegendary && sawEpic); seed++) {
    const c = Critter.generate(seed);
    if (c.rarity === "legendary") {
      assert.strictEqual(c.accessory, "crown");
      sawLegendary = true;
    }
    if (c.rarity === "epic") {
      assert.strictEqual(c.accessory, "bow");
      sawEpic = true;
    }
  }
  assert.ok(sawLegendary, "expected at least one legendary in 5000 seeds");
  assert.ok(sawEpic, "expected at least one epic in 5000 seeds");
});

test("index.html loads its scripts and key elements are present", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const needle of [
    'id="box"',
    'id="open-btn"',
    'id="reveal"',
    'id="shelf"',
    'src="critter.js"',
    'src="app.js"',
  ]) {
    assert.ok(html.includes(needle), "index.html missing: " + needle);
  }
});
