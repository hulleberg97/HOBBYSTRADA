// Går gjennom alle kortene i karusellen og sjekker om navn eller sett kuttes i infolinjen. Prøver også et langt navn med merket «Annonseløft».
const { chromium, devices } = require("playwright");
(async () => { const b = await chromium.launch();
  for (const w of [320, 390]) { const c = await b.newContext({ ...devices["iPhone 13"], viewport: { width: w, height: 760 } }); const p = await c.newPage(); await p.goto("http://localhost:3718/", { waitUntil: "networkidle" }); await p.waitForTimeout(400);
    const sett = new Set(); const rader = [];
    for (let i = 0; i < 9; i++) { const d = await p.evaluate(() => { const k = document.querySelector(".tl .fs-k"), n = k.querySelector("b"), s = k.querySelector(".fs-k-sett"); return { navn: n.textContent, navnKuttet: n.scrollWidth > n.clientWidth + 1, sett: s.textContent, settKuttet: s.scrollWidth > s.clientWidth + 1 }; });
      if (!sett.has(d.navn)) { sett.add(d.navn); rader.push(d); } await p.locator('.tl .fs-pil[aria-label="Neste kort"]').click(); await p.waitForTimeout(700); }
    console.log("w" + w, "kort:", rader.length, "| navn kuttet:", rader.filter(r => r.navnKuttet).map(r => r.navn).join(", ") || "ingen", "| sett kuttet:", rader.filter(r => r.settKuttet).map(r => r.sett).join(", ") || "ingen");
    const ut = await p.evaluate(() => { const k = document.querySelector(".tl .fs-k"), n = k.querySelector("b"), s = k.querySelector(".fs-k-sett"), sm = k.querySelector("small"); n.textContent = "Lucá Williams-Barnett"; s.textContent = "Topps Chrome UEFA Club Competitions"; const m = document.createElement("span"); m.className = "fs-k-loft"; m.textContent = "Annonseløft"; sm.appendChild(m);
      const st = k.querySelector("strong").getBoundingClientRect(), mr = m.getBoundingClientRect(), i = document.querySelector(".tl .fs-info").getBoundingClientRect();
      return { langtNavnKuttet: n.scrollWidth > n.clientWidth + 1, merkeHeltSynlig: mr.left >= i.left && mr.right <= st.left && m.scrollWidth <= m.clientWidth + 1, merkeTekst: +parseFloat(getComputedStyle(m).fontSize).toFixed(1), prisInnenfor: st.right <= i.right }; });
    console.log("   langt navn + Annonseløft:", JSON.stringify(ut)); if (w === 390) await p.screenshot({ path: "lang.png", clip: { x: 150, y: 330, width: 240, height: 110 } }); await c.close(); }
  await b.close(); })();
