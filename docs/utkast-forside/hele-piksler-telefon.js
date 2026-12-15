// Sjekker at pilene og infolinjen på telefon står på hele piksler (plass og størrelse), på flere telefonbredder.
const { chromium, devices } = require("playwright");
const L = process.env.L || "http://localhost:3718"; const live = L.startsWith("https");
(async () => { const b = await chromium.launch(live ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  for (const w of [360, 375, 390, 393, 402, 414, 430]) { const c = await b.newContext({ ...devices["iPhone 13"], viewport: { width: w, height: 800 }, ignoreHTTPSErrors: true }); const p = await c.newPage(); await p.goto(L + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(600);
    const d = await p.evaluate(() => { const f = n => +n.toFixed(2); const r = e => { const x = e.getBoundingClientRect(); return [f(x.left), f(x.top), f(x.width), f(x.height)]; }; const piler = [...document.querySelectorAll(".tl .fs-pil")]; const sc = document.querySelector(".tl-scene").getBoundingClientRect();
      const alle = { pilV: r(piler[0]), ikon: r(piler[0].querySelector("svg")), info: r(document.querySelector(".tl .fs-info")), pilH: r(piler[1]) }; const hele = Object.values(alle).every(a => a.every(n => Math.abs(n - Math.round(n)) < 0.02));
      return { ...alle, hele, luftVH: [f(alle.pilV[0] - sc.left), f(sc.right - alle.pilH[0] - alle.pilH[2])], kant: getComputedStyle(piler[0]).boxShadow.slice(0, 60), rull: document.documentElement.scrollWidth > innerWidth }; });
    console.log("w" + w, d.hele ? "✓ hele piksler" : "✗ IKKE hele", JSON.stringify(d)); if (w === 393) { await p.screenshot({ path: "ny-piler-393.png", clip: { x: d.pilV[0] - 14, y: d.pilV[1] - 19, width: 393 - (d.pilV[0] - 14), height: d.info[3] + 28 } }); await p.screenshot({ path: "ny-hel.png", clip: { x: 0, y: 0, width: 393, height: 470 } }); } await c.close(); }
  await b.close(); })().catch(e => { console.log("FEIL", e.message.split("\n").slice(0, 3).join(" | ")); process.exit(1); });
