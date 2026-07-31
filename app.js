/* Pocket Critter Box — page wiring (browser only). */
(function () {
  "use strict";

  const box = document.getElementById("box");
  const openBtn = document.getElementById("open-btn");
  const stage = document.getElementById("stage");
  const reveal = document.getElementById("reveal");
  const art = document.getElementById("critter-art");
  const critName = document.getElementById("critter-name");
  const critRarity = document.getElementById("critter-rarity");
  const shelf = document.getElementById("shelf");
  const countEl = document.getElementById("count");
  const emptyMsg = document.getElementById("shelf-empty");

  const STORAGE_KEY = "pocket-critter-box.collection";

  function loadCollection() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCollection(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      /* storage may be unavailable (private mode); the toy still works */
    }
  }

  let collection = loadCollection();

  function randomSeed() {
    // 32-bit seed; combine time + entropy so each pull is unique.
    return (Math.floor(Math.random() * 0xffffffff) ^ Date.now()) >>> 0;
  }

  function renderShelf() {
    countEl.textContent = collection.length;
    shelf.innerHTML = "";
    emptyMsg.style.display = collection.length ? "none" : "block";
    // Newest first.
    collection
      .slice()
      .reverse()
      .forEach(function (seed) {
        const c = Critter.generate(seed);
        const cell = document.createElement("div");
        cell.className = "cell rarity-" + c.rarity;
        cell.title = c.name + " — " + c.rarityLabel;
        cell.innerHTML = Critter.toSvg(c);
        shelf.appendChild(cell);
      });
  }

  function showReveal(c) {
    art.innerHTML = Critter.toSvg(c);
    critName.textContent = c.name;
    critRarity.textContent = c.rarityLabel;
    critRarity.className = "rarity-badge rarity-" + c.rarity;
    reveal.style.setProperty("--glow", c.glow);
    reveal.className = "reveal show rarity-" + c.rarity;
  }

  let busy = false;

  function openBox() {
    if (busy) return;
    busy = true;
    reveal.className = "reveal";
    box.classList.add("shaking");
    openBtn.disabled = true;

    window.setTimeout(function () {
      const seed = randomSeed();
      const c = Critter.generate(seed);
      collection.push(seed);
      saveCollection(collection);

      box.classList.remove("shaking");
      box.classList.add("opening");

      window.setTimeout(function () {
        showReveal(c);
        renderShelf();
        box.classList.remove("opening");
        openBtn.disabled = false;
        openBtn.textContent = "Open another";
        busy = false;
      }, 450);
    }, 900);
  }

  openBtn.addEventListener("click", openBox);
  box.addEventListener("click", function () {
    if (!busy) openBox();
  });

  renderShelf();

  // Expose a tiny hook so the smoke test / console can drive a pull.
  window.__pcb = { openBox: openBox, get collection() { return collection; } };
})();
