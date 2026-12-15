// Måler den telefontilpassede toppen (.tl.tl-tilpasset): hva som får plass i bredden, og størrelser. VARS="--h1:34;--tk:44" prøver andre verdier.
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718";
const W = (process.env.W || "390").split(",").map(Number);
const VARS = process.env.VARS || ""; const CSS = process.env.CSS || ""; const NAVN = process.env.NAVN || "p";
const live = L.startsWith("https");
(async () => {
  const b = await chromium.launch(live ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  for (const w of W) {
    const c = await b.newContext({ ...devices["iPhone 13"], viewport: { width: w, height: w >= 700 ? 1024 : 760 }, ignoreHTTPSErrors: true });
    const p = await c.newPage(); await p.goto(L + "/", { waitUntil: "networkidle" });
    if (VARS || CSS) await p.addStyleTag({ content: `.tl.tl-tilpasset{${VARS}}` + CSS });
    await p.waitForTimeout(500);
    const d = await p.evaluate(() => {
      const R = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
      const q = (s) => document.querySelector(s), r = (s) => { const e = q(s); if (!e) return null; const x = e.getBoundingClientRect(); return { x: +x.left.toFixed(1), r: +x.right.toFixed(1), w: +x.width.toFixed(1), h: +x.height.toFixed(1), y: Math.round(x.top) }; };
      const fs = (s) => +parseFloat(getComputedStyle(q(s)).fontSize).toFixed(1);
      const kn = [...document.querySelectorAll(".tl-knapper a")].map(e => e.getBoundingClientRect());
      const kort = [...document.querySelectorAll(".tl .fs-kort")].map(e => e.getBoundingClientRect()).sort((a, b) => b.width - a.width)[0];
      const b = q(".tl .fs-k b"), st = q(".tl .fs-k strong");
      return { sceneX: r(".tl-scene").x, h1: fs(".tl-h"), h1R: Math.round(Math.max(...[...document.querySelectorAll(".tl-h > span")].map(e => R(e).right))),
        p: fs(".tl-tekst p"), pLinjer: Math.round(R(q(".tl-tekst p")).height / (fs(".tl-tekst p") * 1.4)), pR: Math.round(R(q(".tl-tekst p")).right),
        knTekst: fs(".tl-knapper a"), knH: +kn[0].height.toFixed(1), knR: Math.round(kn[1].right), knRad: Math.abs(kn[0].top - kn[1].top) < 2,
        kort: +kort.width.toFixed(1), kortX: [Math.round(kort.left), Math.round(kort.right)], pil: r(".tl .fs-pil").w, info: r(".tl .fs-info"), navn: fs(".tl .fs-k b"), navnKuttet: b.scrollWidth > b.clientWidth + 1, pris: fs(".tl .fs-k strong"), prisR: Math.round(st.getBoundingClientRect().right),
        plate: +parseFloat(getComputedStyle(q(".tl .fan-slab p")).fontSize).toFixed(1), topp: r(".tl").h, toppBunn: Math.round(r(".tl").y + r(".tl").h), rull: document.documentElement.scrollWidth > innerWidth };
    });
    console.log("w" + w, JSON.stringify(d));
    await p.screenshot({ path: `${NAVN}-${w}.png` });
    await c.close();
  }
  await b.close();
})().catch(e => { console.log("FEIL", e.message.split("\n").slice(0, 3).join(" | ")); process.exit(1); });
