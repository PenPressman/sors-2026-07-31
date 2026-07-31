# Pocket Critter Box

A tiny single-page toy that turns the blind-box unboxing thrill into a click.
Shake the mystery box, pop the lid, and out comes a **one-of-a-kind, procedurally
drawn critter** with a random rarity tier — from plain-old Common all the way up
to a crown-wearing Legendary. Every critter you pull is saved to your shelf so you
can build a little collection.

Everything is original: the creatures are drawn on the fly with inline SVG from a
seeded random number generator, so there are no images, brands, or characters
involved — just fate (*sors*, a random draw) and some rounded shapes.

## Features

- **Unboxing animation** — the box shakes, the lid pops off, and your critter bobs
  into view.
- **Five rarity tiers** — Common, Uncommon, Rare, Epic, Legendary, with weighted
  odds (Legendary is genuinely rare).
- **Procedural critters** — random palette, ears, eyes, patterns, cheeks, and
  fancy accessories for the top tiers, all from a numeric seed.
- **Persistent shelf** — your pulls are stored in the browser's `localStorage`,
  so your collection survives a refresh.

## How to run

No build step, no dependencies. Just open the page:

```bash
# from the project directory
open index.html          # macOS
# or: xdg-open index.html # Linux
# or simply double-click index.html in your file manager
```

If your browser blocks `localStorage` on `file://` URLs, serve it locally instead:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Running the tests

The test suite uses Node's built-in test runner (Node 18+), so there's nothing to
install:

```bash
node --test
```

## What "working correctly" looks like

- `node --test` reports **8 passing tests, 0 failing** (deterministic generation,
  valid rarity tiers, sane rarity distribution over 20k pulls, well-formed SVG,
  the crown/bow accessory rule, and an `index.html` smoke check).
- Opening `index.html` shows a pink mystery box and an **Open the box** button.
  Clicking it plays the shake-and-pop animation and reveals a named critter with a
  colored rarity badge.
- Each pull adds a critter to the **Your shelf** grid and bumps the counter; the
  shelf is still there after you reload the page.

## Project layout

| File                    | What it does                                            |
| ----------------------- | ------------------------------------------------------- |
| `index.html`            | Page markup                                             |
| `styles.css`            | Layout, animation, and rarity styling                   |
| `critter.js`            | Seeded RNG, critter generation, and SVG rendering       |
| `app.js`                | Page wiring: unboxing, the shelf, and `localStorage`    |
| `test/critter.test.js`  | Automated tests                                         |
