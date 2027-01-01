import fs from "fs";
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const els = {};
function el(id) {
  if (!els[id]) els[id] = {
    id, textContent: "", innerHTML: "", style: {}, value: "", clientWidth: 420,
    options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
    classList: { toggle() {}, add() {}, remove() {} },
    getContext: () => new Proxy({}, {
      get: (t, k) => (k === "createRadialGradient" || k === "createLinearGradient")
        ? () => ({ addColorStop() {} }) : () => {}
    }),
    addEventListener() {}, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, width: 420 })
  };
  return els[id];
}
global.document = { getElementById: el };
global.localStorage = { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = v; } };
Object.defineProperty(global, "navigator", { value: { language: "zh-CN" } });
global.window = global; global.addEventListener = () => {}; global.requestAnimationFrame = () => {};
eval(script);
const g = window.__game;
const assert = (c, m) => { if (!c) throw new Error("FAIL " + m); console.log("ok", m); };

assert(g.state === "menu", "menu loads");
g.start(true);
assert(g.state === "play" && g.tut === 0, "tutorial starts");
g.move(300);
assert(g.tut === 1, "tutorial step1 aim");
assert(g.drop() === true, "drop works");
assert(g.tut === 2, "tutorial step2 drop");
g.step(1.5);
assert(g.items.length >= 1, "item landed, n=" + g.items.length);

/* force a merge: two identical side by side on the floor */
const before = g.score;
g.spawn(2, 150, 560); g.spawn(2, 205, 560);
g.step(2);
assert(g.merges >= 1 && g.score > before, "merge scored, score=" + g.score);
assert(g.tut === -1, "tutorial completes on first merge");
assert(g.maxLevel >= 3, "merged up to level " + g.maxLevel);

/* chain merge: two galaxies -> supernova bonus */
const s2 = g.score;
g.spawn(7, 130, 300); g.spawn(7, 290, 300);
g.step(0.2);
console.log("after supernova check: score=" + g.score + " items=" + g.items.length);

/* overflow -> game over */
g.start(false);
assert(g.state === "play" && g.score === 0, "restart resets");
for (let row = 0; row < 5; row++)
  for (let col = 0; col < 3; col++)
    g.spawn((row + col) % 2 ? 5 : 6, 90 + col * 120, 560 - row * 128);
g.step(6);
assert(g.state === "over", "overflow ends game, state=" + g.state);

/* restart from game over, long stability sim with random drops */
g.start(false);
for (let i = 0; i < 40 && g.state === "play"; i++) {
  g.move(60 + Math.random() * 300); g.drop(); g.step(0.7);
}
console.log("long sim: state=" + g.state + " score=" + g.score + " items=" + g.items.length + " merges=" + g.merges);
assert(["play", "over"].includes(g.state), "long sim stable, no crash");
console.log("SMOKE PASS");
