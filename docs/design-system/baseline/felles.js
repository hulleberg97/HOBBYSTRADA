/* eslint-disable @typescript-eslint/no-require-imports */
// Felles hjelpere for før-bilder og målinger i den visuelle migreringen.
// Brukes av skriptene i denne mappen. Krever at nettsiden kjører lokalt med testdataene (se LES-MEG.md).
//
//   UT=<mappe å lagre i> node <skript>.js          (L=adresse, standard http://localhost:3718)
//
// Bildene lagres som JPEG i UT/bilder/<gruppe>/, målingene i UT/maal/<gruppe>.json.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const L = process.env.L || "http://localhost:3718";
const UT = process.env.UT;
if (!UT) { console.error("Sett UT=<mappe å lagre i>"); process.exit(1); }

// Klokka i nettleseren står stille på dette tidspunktet, så «lagt ut for … siden» blir likt hver gang.
const TID = "2026-12-16T12:00:00+01:00";

const TELEFON_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const ber = (w, h, dpr = 2) => ({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, userAgent: TELEFON_UA });
const mus = (w, h) => ({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });

// Ti vinduer. De tre oppsettene på forsiden er dekket: berøring under 1024 px, mus under 1024 px, og PC fra 1024 px.
const VINDUER = {
  "tel-320": ber(320, 568), "tel-360": ber(360, 740), "tel-390": ber(390, 844), "tel-430": ber(430, 932),
  "brett-768": ber(768, 1024, 1),
  "pc-900": mus(900, 800), "pc-1024": mus(1024, 768), "pc-1280": mus(1280, 800), "pc-1440": mus(1440, 900), "pc-1920": mus(1920, 1080),
};
const ALLE = Object.keys(VINDUER);
const FEM = ["tel-320", "tel-390", "brett-768", "pc-1024", "pc-1440"]; // hele siden tas i disse
const FIRE = ["tel-390", "brett-768", "pc-1024", "pc-1440"];           // sekundære sider
const TRE = ["tel-390", "brett-768", "pc-1440"];                        // tilstander (meny åpen, fokus, feil …)

// Stilegenskapene migreringen endrer. Leses som beregnet stil.
const STIL = ["fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing", "textTransform", "color", "backgroundColor", "backgroundImage",
  "borderTopColor", "borderTopWidth", "borderTopLeftRadius", "boxShadow", "outlineColor", "outlineWidth", "outlineStyle", "opacity"];

function start(gruppe) {
  const bildemappe = path.join(UT, "bilder", gruppe);
  fs.mkdirSync(bildemappe, { recursive: true });
  fs.mkdirSync(path.join(UT, "maal"), { recursive: true });
  const rader = [];
  let nettleser;

  /** Åpner et vindu. Returnerer { side, vindu, feil, lukk }. */
  async function apne(vindu, valg = {}) {
    if (!VINDUER[vindu]) throw new Error("Ukjent vindu: " + vindu);
    nettleser = nettleser || (await chromium.launch());
    const kontekst = await nettleser.newContext({ ...VINDUER[vindu], locale: "nb-NO", timezoneId: "Europe/Oslo", ...valg });
    const side = await kontekst.newPage();
    await side.clock.setFixedTime(new Date(TID));
    const feil = [];
    side.on("pageerror", (e) => feil.push("sidefeil: " + String(e.message).slice(0, 140)));
    side.on("console", (m) => { if (m.type() === "error") feil.push("konsoll: " + m.text().slice(0, 140)); });
    return { side, vindu, feil, lukk: () => kontekst.close() };
  }

  /** Går til en adresse og venter til skrifter og bilder er på plass. Returnerer HTTP-status. */
  async function ga(side, sti, ventMs = 900) {
    const svar = await side.goto(L + sti, { waitUntil: "domcontentloaded", timeout: 45000 });
    await side.waitForLoadState("load", { timeout: 20000 }).catch(() => {});
    await side.evaluate(() => document.fonts.ready).catch(() => {});
    await side.waitForTimeout(ventMs);
    return svar ? svar.status() : 0;
  }

  /** Ruller sakte til bunnen og opp igjen, så bilder som lastes sent, kommer med på bildet av hele siden. */
  async function lastAlt(side) {
    await side.evaluate(async () => {
      const h = document.documentElement.scrollHeight;
      for (let y = 0; y < h; y += Math.max(300, innerHeight * 0.8)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
      scrollTo(0, 0);
    });
    await side.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
    await side.waitForTimeout(350);
  }

  /** Måler elementer: plassering, størrelse, tekst og beregnet stil. `velgere` er { navn: "css-velger" }. Bare synlige elementer måles. */
  async function maal(side, velgere = {}) {
    return side.evaluate(({ velgere, STIL }) => {
      const ut = {};
      for (const [navn, velger] of Object.entries(velgere)) {
        const e = [...document.querySelectorAll(velger)].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(x).visibility !== "hidden"; });
        if (!e) { ut[navn] = null; continue; }
        const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
        const stil = {}; for (const k of STIL) stil[k] = s[k];
        const linjer = (() => { const o = document.createRange(); o.selectNodeContents(e); const ys = new Set([...o.getClientRects()].map((q) => Math.round(q.top))); return ys.size; })();
        ut[navn] = { x: Math.round(r.x * 10) / 10, y: Math.round((r.y + scrollY) * 10) / 10, b: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10,
          tekst: (e.innerText || e.value || "").trim().replace(/\s+/g, " ").slice(0, 80), linjer, kuttet: e.scrollWidth > e.clientWidth + 1, stil };
      }
      return ut;
    }, { velgere, STIL });
  }

  /**
   * Tar bilde og lagrer en rad i målefilen.
   * navn: kort navn på side og tilstand, f.eks. "marked" eller "marked--filter-apent".
   * valg.hel: ta også bilde av hele siden. valg.velgere: elementer som skal måles. valg.element: ta bilde av bare dette elementet (css-velger).
   */
  async function bilde(okt, navn, valg = {}) {
    const { side, vindu, feil } = okt;
    const fil = `${navn}--${vindu}`;
    const info = await side.evaluate(() => ({ url: location.pathname + location.search, rullX: document.documentElement.scrollWidth > innerWidth, sidebredde: document.documentElement.scrollWidth,
      vindusbredde: innerWidth, hoyde: document.documentElement.scrollHeight, tittel: document.title, h1: [...document.querySelectorAll("h1")].filter((h) => h.getBoundingClientRect().width > 0).map((h) => h.innerText.trim().replace(/\s+/g, " ")).join(" | ") }));
    const jpg = { type: "jpeg", quality: 90 };
    if (valg.element) await side.locator(valg.element).first().screenshot({ ...jpg, path: path.join(bildemappe, fil + "--utsnitt.jpg") });
    else await side.screenshot({ ...jpg, path: path.join(bildemappe, fil + ".jpg") });
    if (valg.hel) await side.screenshot({ ...jpg, path: path.join(bildemappe, fil + "--hel.jpg"), fullPage: true });
    const rad = { navn, vindu, ...info, status: valg.status ?? null, hel: Boolean(valg.hel), utsnitt: valg.element || null, merknad: valg.merknad || null,
      maal: valg.velgere ? await maal(side, valg.velgere) : {}, feil: feil.splice(0) };
    rader.push(rad);
    return rad;
  }

  /** Skriver målefilen og lukker nettleseren. Returnerer en kort oppsummering. */
  async function ferdig() {
    fs.writeFileSync(path.join(UT, "maal", gruppe + ".json"), JSON.stringify({ gruppe, adresse: L, tid: TID, rader }, null, 1) + "\n");
    if (nettleser) await nettleser.close();
    const medFeil = rader.filter((r) => r.feil.length), medRull = rader.filter((r) => r.rullX), ikke200 = rader.filter((r) => r.status && r.status !== 200);
    const sammendrag = { gruppe, rader: rader.length, bilder: fs.readdirSync(bildemappe).length, medFeil: medFeil.map((r) => `${r.navn}--${r.vindu}: ${r.feil[0]}`), vannrettRulling: medRull.map((r) => `${r.navn}--${r.vindu}`),
      ikke200: ikke200.map((r) => `${r.navn}--${r.vindu}: ${r.status}`) };
    console.log(JSON.stringify(sammendrag, null, 1));
    return sammendrag;
  }

  return { apne, ga, lastAlt, maal, bilde, ferdig };
}

module.exports = { start, L, UT, TID, VINDUER, ALLE, FEM, FIRE, TRE, STIL };
