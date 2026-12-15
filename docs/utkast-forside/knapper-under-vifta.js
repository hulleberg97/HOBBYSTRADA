// Skisser: fire forslag til knappene under kortvifta (pilene og infolinjen), tegnet oppå den ekte forsiden på telefon og PC.
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718";
const F = ".fs[data-pc] .fs-styr", K = ".fs[data-pc] .fs-k";
const V = {
  0: "",
  1: `${F} .fs-info{background:linear-gradient(rgb(26,45,82),rgb(12,23,48))!important;box-shadow:inset 0 0 0 1px rgb(207 166 83/.8),0 10px 18px -10px rgb(11 20 38/.55)!important}
      ${K} b{color:#f7f3ea!important;text-transform:uppercase;font-weight:800!important;letter-spacing:0!important}
      ${K} small,${K} .fs-k-sett{color:#e2c27a!important;font-weight:600}
      ${K} strong{color:#fff!important}
      ${K} i{background:rgb(255 255 255/.12)!important;color:#fff!important}
      ${F} .fs-pil{background:linear-gradient(rgb(26,45,82),rgb(12,23,48))!important;color:#f7f3ea!important;box-shadow:inset 0 0 0 1px rgb(207 166 83/.8)!important}
      .tl ${K} b{font-size:calc(var(--m)*9.5)!important}`,
  2: `${F}{gap:0!important;width:fit-content;max-width:calc(100% - 16px);margin-inline:auto!important;padding:5px!important;border-radius:999px;background:#fff;box-shadow:0 0 0 1px rgb(11 20 38/.1),0 14px 24px -16px rgb(11 20 38/.45)}
      .tl ${F}{width:auto;max-width:none;margin-inline:calc(var(--m)*2) calc(var(--m)*8)!important;padding:calc(var(--m)*3)!important}
      ${F} .fs-info{background:none!important;box-shadow:none!important}
      .mag ${F} .fs-info{flex:0 0 calc(var(--kw)*1.45)!important;max-width:none!important}
      ${F} .fs-pil{background:#eef1f6!important;box-shadow:none!important}`,
  3: `${K} strong{display:inline-flex;align-items:center;gap:.4em;background:#0b1426;color:#fff!important;border-radius:999px;padding:.42em .85em}
      ${K} strong::after{content:"→";font-weight:600}
      ${K} i{display:none!important}
      .tl ${K} strong{padding:.3em .7em;font-size:calc(var(--m)*10)!important}
      .tl ${K}{align-items:center!important;row-gap:0!important}
      .tl ${F} .fs-info{height:calc(var(--m)*42)!important}`,
  4: `${F} .fs-info{background:#0b1426!important;border-radius:999px!important;box-shadow:inset 0 1px 0 rgb(255 255 255/.18),0 6px 16px -8px rgb(11 20 38/.6)!important}
      .mag ${F} .fs-info{padding-inline:calc(var(--u)*3.6) calc(var(--u)*1.6)!important}
      .tl ${F} .fs-info{padding-inline:calc(var(--m)*14) calc(var(--m)*12)!important}
      ${K} b,${K} strong{color:#fff!important}
      ${K} small{color:rgb(255 255 255/.72)!important}
      ${K} i{background:rgb(255 255 255/.14)!important;color:#fff!important}
      ${F} .fs-pil{background:transparent!important;box-shadow:inset 0 0 0 1px rgb(11 20 38/.3)!important}`,
};
(async () => {
  const b = await chromium.launch();
  for (const [n, css] of Object.entries(V)) {
    const c = await b.newContext({ ...devices["iPhone 13"] }); const p = await c.newPage(); await p.goto(L + "/", { waitUntil: "networkidle" });
    if (css) await p.addStyleTag({ content: css }); await p.waitForTimeout(600);
    await p.screenshot({ path: `tel-${n}.png`, clip: { x: 0, y: 0, width: 390, height: 452 } });
    const m = await p.evaluate(() => { const b = document.querySelector(".tl .fs-k b"), i = document.querySelector(".tl .fs-info").getBoundingClientRect(), s = document.querySelector(".tl .fs-k strong").getBoundingClientRect(), st = document.querySelector(".tl .fs-styr").getBoundingClientRect(); return { navnKuttet: b.scrollWidth > b.clientWidth + 1, prisInnenfor: s.right <= i.right && s.bottom <= i.bottom + 0.5 && s.top >= i.top - 0.5, styr: [Math.round(st.left), Math.round(st.right)], rull: document.documentElement.scrollWidth > innerWidth }; });
    await c.close();
    const q = await b.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 2 }); await q.goto(L + "/", { waitUntil: "networkidle" });
    if (css) await q.addStyleTag({ content: css }); await q.waitForTimeout(600);
    await q.screenshot({ path: `pc-${n}.png`, clip: { x: 636, y: 500, width: 804, height: 345 } }); await q.close();
    console.log("forslag", n, JSON.stringify(m));
  }
  await b.close();
})().catch(e => { console.log("FEIL", e.message.split("\n").slice(0, 3).join(" | ")); process.exit(1); });
