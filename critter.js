/*
 * Pocket Critter Box — core generation logic.
 *
 * Pure, dependency-free functions that turn a numeric seed into a unique
 * critter (rarity, palette, features, name) and render it as inline SVG.
 * Everything here is deterministic: the same seed always yields the same
 * critter, which is what makes the collection reproducible and testable.
 *
 * Works both in the browser (attaches to window.Critter) and in Node
 * (module.exports) so the same code powers the page and the test suite.
 */
(function () {
  "use strict";

  // --- Seeded RNG (mulberry32): small, fast, deterministic ----------------
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  // --- Rarity tiers -------------------------------------------------------
  // Weights are relative; they need not sum to 100.
  const RARITIES = [
    { key: "common", label: "Common", weight: 50, glow: "#9aa7b2" },
    { key: "uncommon", label: "Uncommon", weight: 27, glow: "#3fb970" },
    { key: "rare", label: "Rare", weight: 15, glow: "#3a86ff" },
    { key: "epic", label: "Epic", weight: 6, glow: "#b45cff" },
    { key: "legendary", label: "Legendary", weight: 2, glow: "#ffb703" },
  ];

  function pickRarity(rng) {
    const total = RARITIES.reduce((s, r) => s + r.weight, 0);
    let roll = rng() * total;
    for (const r of RARITIES) {
      if (roll < r.weight) return r;
      roll -= r.weight;
    }
    return RARITIES[0];
  }

  // --- Palettes -----------------------------------------------------------
  const PALETTES = [
    { body: "#ffadad", belly: "#fff0f0", ear: "#ff8fa3" },
    { body: "#ffd6a5", belly: "#fff6ea", ear: "#ffb877" },
    { body: "#fdffb6", belly: "#fffff0", ear: "#eaf07a" },
    { body: "#caffbf", belly: "#f2fff0", ear: "#9be88a" },
    { body: "#9bf6ff", belly: "#effcff", ear: "#6fd8e6" },
    { body: "#a0c4ff", belly: "#eef4ff", ear: "#7aa7f0" },
    { body: "#bdb2ff", belly: "#f3f0ff", ear: "#9a8bf0" },
    { body: "#ffc6ff", belly: "#fff0ff", ear: "#f09af0" },
  ];

  // --- Name generator -----------------------------------------------------
  const NAME_PARTS_A = ["Bo", "Mo", "Pip", "Lu", "Tam", "Fen", "Gru", "Ny", "Ori", "Zib", "Wob", "Kip"];
  const NAME_PARTS_B = ["blin", "mo", "puff", "kin", "boo", "zle", "nub", "wick", "let", "dob", "fizz", "top"];

  function makeName(rng) {
    return pick(rng, NAME_PARTS_A) + pick(rng, NAME_PARTS_B);
  }

  // --- Critter assembly ---------------------------------------------------
  const EAR_TYPES = ["round", "pointy", "floppy", "none"];
  const EYE_TYPES = ["dot", "sparkle", "sleepy", "wide"];
  const PATTERNS = ["belly", "spots", "plain"];

  function generate(seed) {
    const rng = makeRng(seed);
    const rarity = pickRarity(rng);
    const palette = pick(rng, PALETTES);
    return {
      seed: seed >>> 0,
      name: makeName(rng),
      rarity: rarity.key,
      rarityLabel: rarity.label,
      glow: rarity.glow,
      palette: palette,
      ear: pick(rng, EAR_TYPES),
      eye: pick(rng, EYE_TYPES),
      pattern: pick(rng, PATTERNS),
      cheeks: rng() < 0.6,
      // Only the two top tiers ever wear something fancy.
      accessory:
        rarity.key === "legendary" ? "crown" : rarity.key === "epic" ? "bow" : "none",
    };
  }

  // --- SVG rendering ------------------------------------------------------
  function ears(c) {
    const { ear } = c.palette;
    switch (c.ear) {
      case "round":
        return `
          <circle cx="66" cy="58" r="16" fill="${ear}"/>
          <circle cx="134" cy="58" r="16" fill="${ear}"/>`;
      case "pointy":
        return `
          <polygon points="58,72 62,34 84,66" fill="${ear}"/>
          <polygon points="142,72 138,34 116,66" fill="${ear}"/>`;
      case "floppy":
        return `
          <ellipse cx="60" cy="82" rx="12" ry="24" fill="${ear}"/>
          <ellipse cx="140" cy="82" rx="12" ry="24" fill="${ear}"/>`;
      default:
        return "";
    }
  }

  function eyes(c) {
    switch (c.eye) {
      case "sparkle":
        return `
          <circle cx="82" cy="104" r="9" fill="#2b2b2b"/>
          <circle cx="118" cy="104" r="9" fill="#2b2b2b"/>
          <circle cx="85" cy="101" r="3" fill="#fff"/>
          <circle cx="121" cy="101" r="3" fill="#fff"/>`;
      case "sleepy":
        return `
          <path d="M74 104 q8 8 16 0" stroke="#2b2b2b" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M110 104 q8 8 16 0" stroke="#2b2b2b" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      case "wide":
        return `
          <circle cx="82" cy="104" r="11" fill="#fff" stroke="#2b2b2b" stroke-width="3"/>
          <circle cx="118" cy="104" r="11" fill="#fff" stroke="#2b2b2b" stroke-width="3"/>
          <circle cx="82" cy="105" r="5" fill="#2b2b2b"/>
          <circle cx="118" cy="105" r="5" fill="#2b2b2b"/>`;
      default: // dot
        return `
          <circle cx="82" cy="104" r="6" fill="#2b2b2b"/>
          <circle cx="118" cy="104" r="6" fill="#2b2b2b"/>`;
    }
  }

  function patternLayer(c) {
    if (c.pattern === "belly") {
      return `<ellipse cx="100" cy="128" rx="34" ry="30" fill="${c.palette.belly}"/>`;
    }
    if (c.pattern === "spots") {
      return `
        <circle cx="72" cy="130" r="8" fill="${c.palette.belly}"/>
        <circle cx="128" cy="132" r="7" fill="${c.palette.belly}"/>
        <circle cx="100" cy="150" r="6" fill="${c.palette.belly}"/>`;
    }
    return "";
  }

  function accessory(c) {
    if (c.accessory === "crown") {
      return `
        <polygon points="80,52 90,32 100,50 110,32 120,52"
                 fill="#ffd700" stroke="#e0a500" stroke-width="2"/>
        <circle cx="90" cy="32" r="3" fill="#ff6b6b"/>
        <circle cx="110" cy="32" r="3" fill="#ff6b6b"/>`;
    }
    if (c.accessory === "bow") {
      return `
        <polygon points="100,50 82,42 82,58" fill="#ff6b9d"/>
        <polygon points="100,50 118,42 118,58" fill="#ff6b9d"/>
        <circle cx="100" cy="50" r="5" fill="#e84e86"/>`;
    }
    return "";
  }

  function cheeks(c) {
    if (!c.cheeks) return "";
    return `
      <circle cx="68" cy="118" r="7" fill="#ff9aa2" opacity="0.7"/>
      <circle cx="132" cy="118" r="7" fill="#ff9aa2" opacity="0.7"/>`;
  }

  function toSvg(c) {
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.name} the ${c.rarityLabel} critter">
      ${ears(c)}
      <ellipse cx="100" cy="118" rx="62" ry="60" fill="${c.palette.body}"/>
      ${patternLayer(c)}
      ${cheeks(c)}
      ${eyes(c)}
      <path d="M92 120 q8 8 16 0" stroke="#2b2b2b" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${accessory(c)}
    </svg>`;
  }

  const api = { makeRng, pickRarity, generate, toSvg, RARITIES };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api; // Node / test runner
  } else {
    window.Critter = api; // browser
  }
})();
