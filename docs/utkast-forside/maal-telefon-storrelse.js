// Prøver ulike målestokker (--k) for telefontoppen «lik PC» og måler om alt får plass i bredden.
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718";
const KS = (process.env.K || "1,1.25,1.35,1.45,1.55").split(",").map(Number);
const W = (process.env.W || "390").split(",").map(Number);
const EKSTRA = process.env.CSS || "";
(async () => {
  const b = await chromium.launch();
  for (const w of W) for (const k of KS) {
    const c = await b.newContext({ ...devices["iPhone 13"], viewport: { width: w, height: 760 } });
    const p = await c.newPage(); await p.goto(L + "/", { waitUntil: "networkidle" });
    await p.addStyleTag({ content: `.tl{--k:${k}}` + EKSTRA });
    await p.waitForTimeout(500);
    const d = await p.evaluate(() => {
      const r = (q) => { const e = document.querySelector(q); if (!e) return null; const x = e.getBoundingClientRect(); return { x: Math.round(x.left * 10) / 10, r: Math.round(x.right * 10) / 10, w: Math.round(x.width * 10) / 10, h: Math.round(x.height * 10) / 10, y: Math.round(x.top) }; };
      const tekst = r(".tl-tekst"), h = [...document.querySelectorAll(".tl-h > span")].map(e => { const g = document.createRange(); g.selectNodeContents(e); return Math.round(g.getBoundingClientRect().right); });
      const pr = (() => { const e = document.querySelector(".tl-tekst p"); const g = document.createRange(); g.selectNodeContents(e); const x = g.getBoundingClientRect(); return { r: Math.round(x.right), h: Math.round(x.height), fs: parseFloat(getComputedStyle(e).fontSize).toFixed(1) }; })();
      const kn = [...document.querySelectorAll(".tl-knapper a")].map(e => { const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.right), Math.round(x.height * 10) / 10, parseFloat(getComputedStyle(e).fontSize).toFixed(1)]; });
      const logo = document.querySelector("header a"); 
      return { kolH: Math.round(tekst.r), h1: parseFloat(getComputedStyle(document.querySelector(".tl-h")).fontSize).toFixed(1), h1R: h, p: pr, kn, scene: r(".tl-scene"), styr: r(".tl .fs-styr"), info: r(".tl .fs-info"), pil: r(".tl .fs-pil"), kort: r('.tl .fs-kort[data-d="0"], .tl .fs-kort'), topp: r(".tl").h, faner: r(".kun-mobil [role=tablist], .kun-mobil .fb-faner, .kun-mobil nav")?.y, logoX: logo ? Math.round(logo.getBoundingClientRect().left) : null, rull: document.documentElement.scrollWidth > innerWidth };
    });
    console.log(`w${w} k${k}`, JSON.stringify(d));
    if (w === 390) await p.screenshot({ path: `k-${k}.png`, clip: { x: 0, y: 0, width: 390, height: 520 } });
    await c.close();
  }
  await b.close();
})().catch(e => { console.log("FEIL", e.message.split("\n").slice(0, 3).join(" | ")); process.exit(1); });
