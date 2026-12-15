// Forstørrer pilene, infolinjen og de to knappene på telefon, og måler om de står på hele piksler og symmetrisk under kortet.
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718"; const NAVN = process.env.NAVN || "for";
const W = (process.env.W || "375,390,393,402,430").split(",").map(Number);
const live = L.startsWith("https");
(async () => { const b = await chromium.launch(live ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  for (const w of W) { const c = await b.newContext({ ...devices["iPhone 13"], viewport: { width: w, height: 800 }, ignoreHTTPSErrors: true }); const p = await c.newPage(); await p.goto(L + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(600);
    const d = await p.evaluate(() => { const f = n => +n.toFixed(2); const r = e => { const x = e.getBoundingClientRect(); return { x: f(x.left), y: f(x.top), w: f(x.width), h: f(x.height), r: f(x.right) }; };
      const piler = [...document.querySelectorAll(".tl .fs-pil")], pv = r(piler[0]), ph = r(piler[1]); const kort = [...document.querySelectorAll(".tl .fs-kort")].map(e => e.getBoundingClientRect()).sort((a, b) => b.width - a.width)[0];
      const info = r(document.querySelector(".tl .fs-info")), sv = r(piler[0].querySelector("svg")), sc = r(document.querySelector(".tl-scene")); const kn = [...document.querySelectorAll(".tl-knapper a")].map(r); const ks = r(document.querySelector(".tl-knapper svg"));
      const mask = getComputedStyle(document.querySelector(".tl-scene")).webkitMaskImage || getComputedStyle(document.querySelector(".tl-scene")).maskImage;
      return { pilV: pv, pilH: ph, pilIkon: sv, ikonMidtstilt: [f(sv.x - pv.x), f(pv.r - sv.r)], info, kortMidt: f((kort.left + kort.right) / 2), radMidt: f((pv.x + ph.r) / 2), avstandVenstre: f(pv.x - sc.x), avstandHoyre: f(sc.r - ph.r), uttoningVenstreTil: f(sc.x + sc.w * 0.07), uttoningHoyreFra: f(sc.x + sc.w * 0.95), knapper: kn.map(k => [k.x, k.y, k.w, k.h]), knappIkon: [ks.w, ks.h], rull: document.documentElement.scrollWidth > innerWidth };
    });
    console.log("w" + w, JSON.stringify(d));
    const y = d.pilV.y - 14; await p.screenshot({ path: `${NAVN}-piler-${w}.png`, clip: { x: d.pilV.x - 14, y, width: Math.min(w - (d.pilV.x - 14), 230), height: d.info.h + 28 } });
    await p.screenshot({ path: `${NAVN}-knapper-${w}.png`, clip: { x: 0, y: d.knapper[0][1] - 10, width: 200, height: d.knapper[0][3] + 20 } }); await c.close(); }
  await b.close(); })().catch(e => { console.log("FEIL", e.message.split("\n").slice(0, 3).join(" | ")); process.exit(1); });
