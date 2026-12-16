/* eslint-disable @typescript-eslint/no-require-imports */
// Før-bilder og målinger av forsiden og det som er felles for alle sider:
// forsiden i de tre oppsettene (berøring under 1024 px, mus under 1024 px, PC fra 1024 px) med tilstander,
// toppmenyen, bunnmenyen på telefon, bunnteksten, boksen om informasjonskapsler, passordsiden (/privat) og 404-siden.
//
//   UT=<mappe å lagre i> node docs/design-system/baseline/forside-nav.js
const fs = require("fs");
const path = require("path");
const { start, UT, ALLE, FEM, FIRE, TRE } = require("./felles.js");

const GRUPPE = "forside-nav";
const BILDER = path.join(UT, "bilder", GRUPPE);
// Egen bildemappe tømmes først, så en ny kjøring ikke blander gamle og nye bilder
fs.rmSync(BILDER, { recursive: true, force: true });
const t = start(GRUPPE);

const erBeroring = (vindu) => vindu.startsWith("tel-") || vindu === "brett-768";
const bredde = (vindu) => Number(vindu.split("-")[1]);
const erPc = (vindu) => !erBeroring(vindu);
/** Annonse uten bunnmeny: der står søk og meldinger i toppmenyen også på telefon. */
const ANNONSE = "/annonse/zinedine-zidane-topps-los-blancos-pp-zz-mfy0d";
/** Et tomt sted å legge musa, så ingenting står med «mus over» når bildet tas. */
const FRI = { x: 4, y: 420 };

// ───────────────────────── Velgere ─────────────────────────

/** Toppmenyen. Bare det som faktisk vises i vinduet er med, så en måling som mangler betyr at noe er galt. */
function toppVelgere(vindu, medBunnmeny = true) {
  const b = bredde(vindu);
  const iBunn = erBeroring(vindu) && b < 1024 && medBunnmeny; // søk, meldinger og «Legg ut kort» ligger da i bunnmenyen
  const v = {
    topp: "header.sticky",
    toppInnhold: "header.sticky > div",
    logo: "header.sticky a[aria-label^='HOBBYSTRADA'] img",
    favoritter: "header.sticky a[aria-label='Favoritter']",
    favorittIkon: "header.sticky a[aria-label='Favoritter'] svg",
  };
  if (b >= 1280) {
    v.menyMarkedet = "header.sticky nav[aria-label='Hovedmeny'] a[href='/marked']";
    v.menyHjelp = "header.sticky nav[aria-label='Hovedmeny'] button";
  } else v.menyknapp = "header.sticky button[aria-label$='meny']";
  if (b >= 640) v.loggInn = "header.sticky a[href='/auth/login']";
  if (!iBunn) {
    v.sok = "header.sticky button[aria-label$='øk']";
    v.meldinger = "header.sticky a[aria-label='Meldinger']";
    if (b >= 640) v.leggUt = "header.sticky a.selg-topp";
  }
  return v;
}

/** Toppen av forsiden. «rot» er .kun-mobil (berøring under 1024 px) eller .mag (mus og PC). */
function toppenAvForsiden(vindu, midt = 1) {
  const mobil = erBeroring(vindu);
  const rot = mobil ? ".kun-mobil" : ".mag";
  const kort = `${rot} .fs-kort:nth-child(${midt})`;
  return {
    h1: mobil ? ".kun-mobil h1.tl-h" : ".mag h1.mt-h",
    h1Linje1: mobil ? ".kun-mobil .tl-h > span:first-child" : ".mag .mt-h .mag-l:first-child",
    h1Linje2: mobil ? ".kun-mobil .tl-h > span:last-child" : ".mag .mt-h .mag-l:last-child",
    h1Strek: `${rot} .mt-strek`,
    undertekst: mobil ? ".kun-mobil .tl-tekst p" : ".mag .mt-d p",
    tekstblokk: mobil ? ".kun-mobil .tl-tekst" : ".mag .mag-topp",
    knapper: mobil ? ".kun-mobil .tl-knapper" : ".mag .mag-knapper",
    knapp1: mobil ? ".kun-mobil .tl-knapper a:first-child" : ".mag .mag-knapper a:first-child",
    knapp2: mobil ? ".kun-mobil .tl-knapper a:last-child" : ".mag .mag-knapper a.knapp-selg",
    scene: mobil ? ".kun-mobil .tl-scene" : ".mag .mag-kortscene",
    vifte: `${rot} .fs`,
    bane: `${rot} .fs-bane`,
    midtkort: kort,
    holder: `${kort} .fan-slab`,
    navneplate: `${kort} .fan-slab > div:first-child`,
    navneplateLogo: `${kort} .fan-slab > div:first-child > svg`,
    navneplateNavn: `${kort} .fan-slab > div:first-child p:first-child`,
    navneplateSett: `${kort} .fan-slab > div:first-child p:last-child`,
    kortvindu: `${kort} .fan-window`,
    holderMerke: `${kort} .fan-slab > span`,
    sidekortVenstre: `${rot} .fs-kort:nth-child(${midt === 1 ? 8 : midt - 1}) .fan-slab`,
    sidekortHoyre: `${rot} .fs-kort:nth-child(${midt + 1}) .fan-slab`,
    styrerad: `${rot} .fs-styr`,
    pilForrige: `${rot} .fs-pil[aria-label='Forrige kort']`,
    pilNeste: `${rot} .fs-pil[aria-label='Neste kort']`,
    pilIkon: `${rot} .fs-pil[aria-label='Neste kort'] svg`,
    infolinje: `${rot} .fs-info`,
    infoNavn: `${rot} .fs-k b`,
    infoUnderlinje: `${rot} .fs-k small`,
    infoSett: `${rot} .fs-k-sett`,
    infoLoft: `${rot} .fs-k-loft`,
    infoPris: `${rot} .fs-k strong`,
  };
}

/** Resten av forsiden: faner eller kategorirad, annonsekort og seksjonene som er felles for alle oppsett. */
function restenAvForsiden(vindu) {
  const mobil = erBeroring(vindu);
  const rot = mobil ? ".kun-mobil" : "section.kun-pc";
  const v = {
    kort: `${rot} .group:has(> a > .card-frame)`,
    kortramme: `${rot} .card-frame`,
    kortbilde: `${rot} .card-frame img`,
    kortFavoritt: `${rot} .group > button[aria-pressed]`,
    kortLoftmerke: `${rot} .merke-rad > span[title]:not(.eks-merke)`,
    kortTittel: `${rot} .card-title`,
    kortPris: `${rot} .card-pris > span:first-child`,
    kortVisninger: `${rot} .card-pris > span[title]`,
    kortMeta: `${rot} .card-meta`,
    kortVipps: `${rot} .card-meta > span[title]`,
    kortTid: `${rot} .card-time`,
    etikett: ".seksjon-alt .eyebrow",
    seksjonH2: ".seksjon-alt h2",
    seksjonIngress: ".seksjon-alt h2 + p",
    stegboks: ".seksjon-alt .rounded-3xl",
    stegEtikett: ".seksjon-alt .rounded-3xl > p",
    stegTall: ".seksjon-alt ol li > span",
    stegTittel: ".seksjon-alt ol li p:first-child",
    stegTekst: ".seksjon-alt ol li p:last-child",
    stegKnappLys: ".seksjon-alt .rounded-3xl > a[href='/marked']",
    stegKnappMork: ".seksjon-alt .rounded-3xl > a[href='/selg']",
    tryggH2: "#trygg-handel h2",
    tryggBoks: "#trygg-handel .rounded-3xl",
    tryggIkon: "#trygg-handel .rounded-3xl > span",
    tryggH3: "#trygg-handel h3",
    tryggTekst: "#trygg-handel h3 + p",
    tryggKnapp: "#trygg-handel a[href='/kontakt']",
    loftKnapp: ".seksjon-alt a.bg-primary[href='/annonseloft']",
    loftkort: ".boost-card",
    loftkortNavn: ".boost-card h3",
    loftkortDager: ".boost-card h3 + span",
    loftkortPris: ".boost-card p > .font-heading",
    loftkortFordel: ".boost-card ul li",
    loftkortVelg: ".boost-card > span",
  };
  if (mobil) {
    Object.assign(v, {
      faner: ".kun-mobil [aria-label='Korttype']",
      faneValgt: ".kun-mobil [aria-label='Korttype'] button[aria-pressed='true']",
      faneUvalgt: ".kun-mobil [aria-label='Korttype'] button[aria-pressed='false']",
      kortrutenett: ".kun-mobil [aria-label='Korttype'] + div",
      seAlleKnapp: ".kun-mobil a.h-12.justify-center",
      selgBoks: ".kun-mobil div:has(> h2)",
      selgBoksH2: ".kun-mobil div > h2",
      selgBoksTekst: ".kun-mobil div > h2 + p",
      selgBoksKnapp: ".kun-mobil div:has(> h2) > a",
    });
  } else {
    Object.assign(v, {
      kategorirad: ".kat-rad",
      kategori: ".kat-rad a",
      kategoriIkon: ".kat-rad a svg",
      kategoriNavn: ".kat-rad a > span:nth-of-type(1)",
      kategoriAntall: ".kat-rad a > span:nth-of-type(2)",
      radH2: "section.kun-pc h2.font-heading",
      radIngress: "section.kun-pc h2.font-heading + p",
      radSeAlle: "section.kun-pc a.tap",
      kortrutenett: "section.kun-pc .grid.mt-6",
    });
  }
  return v;
}

const BUNNMENY = {
  bunnmeny: ".bunnmeny",
  hjem: ".bunnmeny a[href='/']",
  hjemIkon: ".bunnmeny a[href='/'] svg",
  sok: ".bunnmeny a[href='/sok']",
  selg: ".bunnmeny a[href='/selg']",
  selgSirkel: ".bunnmeny a[href='/selg'] > span",
  meldinger: ".bunnmeny a[href^='/auth/login?next=/meldinger']",
  loggInn: ".bunnmeny a[href^='/auth/login?next=/account']",
};

const BUNNTEKST = {
  bunntekst: "footer",
  logo: "footer img[alt='HOBBYSTRADA']",
  ingress: "footer a[aria-label='HOBBYSTRADA'] + p",
  instagram: "footer a[aria-label*='Instagram']",
  kolonner: "footer .fot-kol",
  kolonnetittel: "footer .fot-kol p",
  kolonnelenke: "footer .fot-kol a",
  bunnlinje: "footer .mt-14",
  opphavsrett: "footer .mt-14 > p",
  vilkarlenke: "footer .mt-14 a[href='/vilkar']",
  kakeknapp: "footer .mt-14 button",
};

const SAMTYKKE = { boks: ".kake", tittel: ".kake > p:first-child", tekst: ".kake > p:nth-child(2)", lesMer: ".kake a", lukk: ".kake button" };

const PRIVAT = {
  h1: "main h1",
  ingress: "main h1 + p",
  skjema: "main form",
  ledetekst: "main label[for='passord']",
  felt: "#passord",
  knapp: "main form button",
};

/**
 * Målinger som kan mangle uten at noe er galt med skriptet: på telefon klemmes settnavnet i infolinjen under vifta helt sammen
 * når kortet har merket «Annonseløft», og bredden kan da bli 0 px (felles.js måler bare det som har en størrelse).
 */
const KAN_VARE_TOM = new Set(["infoSett"]);

const IKKE_FUNNET = { kode: "main p.font-mono-data", h1: "main h1", ingress: "main h1 + p", knapp: "main a[href='/marked']", lenke: "main a[href='/']" };

// ───────────────────────── Hjelpere ─────────────────────────

/** Trykk: tap() på berøringsskjerm, klikk med mus ellers. */
const trykk = (okt, velger) => (erBeroring(okt.vindu) ? okt.side.locator(velger).first().tap() : okt.side.locator(velger).first().click());

/** Venter til overganger og animasjoner på elementet (og det som ligger i det) er ferdige. */
async function ferdigAnimert(side, velger) {
  await side.locator(velger).first().evaluate((e) =>
    Promise.race([
      Promise.all(e.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))),
      new Promise((r) => setTimeout(r, 2500)),
    ]),
  );
  await side.waitForTimeout(120);
}

/** Vifta som vises (telefonutgaven og PC-utgaven ligger begge på siden, én er skjult): kortet i midten, og om raden står i ro. */
function vifte(side) {
  return side.evaluate(() => {
    const f = [...document.querySelectorAll(".fs")].find((e) => e.getBoundingClientRect().width > 0);
    if (!f) return null;
    const kort = [...f.querySelectorAll(".fs-kort")];
    const flytt = (k) => Math.abs(parseFloat((k.style.transform.match(/translateX\((-?[\d.]+)%/) || [0, "999"])[1]));
    const naermest = kort.reduce((best, k, i) => (flytt(k) < flytt(kort[best]) ? i : best), 0);
    const iRo = kort[naermest].style.transform === "translateX(0%) scale(1)";
    const navn = (kort[naermest].getAttribute("aria-label") || "").split(",")[0];
    return { midt: naermest, antall: kort.length, iRo, kort: kort[naermest].getAttribute("aria-label"), infoStemmer: (f.querySelector(".fs-k b")?.textContent || "") === navn };
  });
}

/** Venter til vifta står i ro (på kort «midt» hvis det er oppgitt) og infolinjen under viser det samme kortet. */
async function vifteIRo(side, midt = null) {
  await side.waitForFunction((onsket) => {
    const f = [...document.querySelectorAll(".fs")].find((e) => e.getBoundingClientRect().width > 0);
    if (!f) return false;
    const kort = [...f.querySelectorAll(".fs-kort")];
    const i = kort.findIndex((k) => k.style.transform === "translateX(0%) scale(1)");
    if (i < 0 || (onsket !== null && i !== onsket)) return false;
    return (f.querySelector(".fs-k b")?.textContent || "") === (kort[i].getAttribute("aria-label") || "").split(",")[0];
  }, midt, { timeout: 8000 });
  await ferdigAnimert(side, ".fs-info >> visible=true");
  // Kortene tegnes skarpt på nytt like etter at de har stanset
  await side.waitForTimeout(300);
}

/**
 * Setter vifta på første kort og holder den i ro. Vifta går til neste kort hvert 3,8 s, men venter 8 s etter at noen har bladd.
 * Her trykkes pilknappene fra skriptet (uten mus, så ingen knapp står med «mus over»): først frem og tilbake så ventetiden starter,
 * så tilbake til første kort hvis vifta rakk å gå videre. Etterpå står den stille på første kort i 8 s.
 */
async function stillVifte(side) {
  const pil = (retning, ganger) =>
    side.evaluate(({ retning, ganger }) => {
      const f = [...document.querySelectorAll(".fs")].find((e) => e.getBoundingClientRect().width > 0);
      const knapp = f.querySelector(`.fs-pil[aria-label='${retning} kort']`);
      for (let i = 0; i < ganger; i++) knapp.click();
    }, { retning, ganger });
  await pil("Neste", 1);
  await pil("Forrige", 1);
  await vifteIRo(side);
  const { midt, antall } = await vifte(side);
  if (midt !== 0) await (midt <= antall / 2 ? pil("Forrige", midt) : pil("Neste", antall - midt));
  await vifteIRo(side, 0);
}

/** Hvor teksten slutter og kortet i midten begynner, og hvor bred overskriftens tekst faktisk er. */
function avstandTekstKort(side) {
  return side.evaluate(() => {
    const synlig = (e) => e.getBoundingClientRect().width > 0;
    const r1 = (n) => Math.round(n * 10) / 10;
    const h1 = [...document.querySelectorAll("h1")].find(synlig);
    const knapper = [...document.querySelectorAll(".tl-knapper, .mag-knapper")].find(synlig);
    const f = [...document.querySelectorAll(".fs")].find(synlig);
    const midt = [...f.querySelectorAll(".fs-kort")].find((k) => k.style.transform === "translateX(0%) scale(1)") || f.querySelector(".fs-kort");
    const omrade = document.createRange();
    omrade.selectNodeContents(h1);
    const biter = [...omrade.getClientRects()].filter((q) => q.width > 0);
    const h1Venstre = Math.min(...biter.map((q) => q.left)), h1Hoyre = Math.max(...biter.map((q) => q.right));
    // Linjer i overskriften: tekstbiter som ligger mer enn en halv linjehøyde under den forrige, er en ny linje
    const halv = parseFloat(getComputedStyle(h1).lineHeight) / 2;
    const h1Linjer = biter.map((q) => q.top).sort((a, b) => a - b).filter((y, i, alle) => i === 0 || y - alle[i - 1] > halv).length;
    const sisteKnapp = knapper.lastElementChild.getBoundingClientRect();
    const k = midt.getBoundingClientRect();
    const tekstHoyre = Math.max(h1Hoyre, sisteKnapp.right);
    const ved = k.left >= tekstHoyre - 1; // teksten står til venstre for kortet (delt oppsett), ellers over det
    // Feltet vifta ligger i (.tl-scene / .mag-kortscene) begynner til venstre for kortet i midten: der vises sidekortene, tonet ut mot kanten
    const scene = [...document.querySelectorAll(".tl-scene, .mag-kortscene")].find(synlig).getBoundingClientRect();
    return { oppsett: ved ? "tekst til venstre, vifte til høyre" : "tekst over vifta", h1Tekstbredde: r1(h1Hoyre - h1Venstre), h1Linjer, tekstHoyre: r1(tekstHoyre), kortVenstre: r1(k.left),
      vannrett: r1(k.left - tekstHoyre), sceneVenstre: r1(scene.left), tilScene: r1(scene.left - tekstHoyre), knapperBunn: r1(sisteKnapp.bottom + scrollY), kortTopp: r1(k.top + scrollY), loddrett: r1(k.top - sisteKnapp.bottom) };
  });
}

/** Trykker Tab til elementet «velger» har fokus. Tab gir synlig fokusring (:focus-visible). */
async function tabTil(side, velger, maks = 45) {
  for (let i = 0; i < maks; i++) {
    await side.keyboard.press("Tab");
    const der = await side.evaluate((v) => Boolean(document.activeElement && document.activeElement.matches(v) && document.activeElement.matches(":focus-visible")), velger);
    if (der) return i + 1;
  }
  throw new Error("Tab nådde ikke " + velger);
}

/**
 * Berøringsvinduer: Playwrights bilde av hele siden (fullPage), og av elementer som er høyere enn vinduet, slår av
 * berøringsemuleringen i Chromium. Siden bytter da til oppsettet for mus (pointer: fine), og både bildet og målingene
 * etterpå blir av feil oppsett. Her tas derfor slike bilder som striper: siden rulles ett vindu om gangen, hvert vindu
 * klippes mellom toppmenyen og bunnmenyen, og stripene settes sammen på et lerret i en tom fane. Oppsettet røres ikke.
 * Toppmenyen kommer med i første stripe og bunnmenyen i siste, slik de står øverst og nederst på siden.
 * «fra» og «til» er hvilke rader av siden som skal med (hele siden hvis de ikke er oppgitt).
 */
async function stripebilde(okt, fil, fra = 0, til = null) {
  const { side } = okt;
  const m = await side.evaluate(() => {
    const topp = document.querySelector("header.sticky");
    const bunn = document.querySelector(".bunnmeny");
    const bunnTopp = bunn && bunn.getBoundingClientRect().height > 0 ? bunn.getBoundingClientRect().top : null;
    return { b: innerWidth, h: innerHeight, hoyde: document.documentElement.scrollHeight, dpr: devicePixelRatio, rull: scrollY,
      // Toppmenyen kaster skygge nedover, og den runde «Selg»-knappen stikker opp over bunnmenyen: det klippes 24 px utenfor begge
      topp: topp ? Math.ceil(topp.getBoundingClientRect().height) + 24 : 0,
      bunn: bunnTopp === null ? 0 : Math.ceil(innerHeight - bunnTopp) + 24 };
  });
  const slutt = til ?? m.hoyde;
  const maksRull = Math.max(0, m.hoyde - m.h);
  const lerret = await side.context().newPage();
  await lerret.evaluate(({ b, h }) => {
    const c = document.createElement("canvas");
    c.width = b;
    c.height = h;
    window.lerret = c;
  }, { b: Math.round(m.b * m.dpr), h: Math.round((slutt - fra) * m.dpr) });
  let dekket = fra;
  while (dekket < slutt) {
    const rull = Math.max(0, Math.min(maksRull, dekket === 0 ? 0 : dekket - m.topp));
    const y0 = dekket - rull;
    const y1 = Math.min(rull >= maksRull ? m.h : m.h - m.bunn, slutt - rull);
    await side.evaluate((y) => new Promise((r) => { scrollTo({ top: y, behavior: "instant" }); requestAnimationFrame(() => requestAnimationFrame(r)); }), rull);
    await side.waitForTimeout(80);
    const png = await side.screenshot({ type: "png", clip: { x: 0, y: y0, width: m.b, height: y1 - y0 } });
    await lerret.evaluate(async ({ data, y }) => {
      const flis = new Image();
      flis.src = "data:image/png;base64," + data;
      await flis.decode();
      window.lerret.getContext("2d").drawImage(flis, 0, y);
    }, { data: png.toString("base64"), y: Math.round((dekket - fra) * m.dpr) });
    dekket = rull + y1;
  }
  const jpeg = await lerret.evaluate(() => window.lerret.toDataURL("image/jpeg", 0.9).split(",")[1]);
  await lerret.close();
  fs.writeFileSync(path.join(BILDER, fil), Buffer.from(jpeg, "base64"));
  await side.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), m.rull);
}

/** Stopper hvis berøringsemuleringen er slått av (se stripebilde). Da ville resten vært av feil oppsett. */
async function kreverBeroring(okt) {
  if (!erBeroring(okt.vindu)) return;
  const grov = await okt.side.evaluate(() => matchMedia("(pointer: coarse)").matches);
  if (!grov) throw new Error("berøringsemuleringen er slått av; bildet er av oppsettet for mus");
}

/**
 * Venter til det som synes i vinduet er ferdig: bildene er hentet og pakket ut, og overganger og animasjoner er ferdige.
 * Uten dette kunne et bilde bli tatt mens et annonsebilde ennå var uskarpt, eller midt i en overgang.
 *
 * Samme kortbilde står flere steder på forsiden (i vifta og på annonsekortet), i flere størrelser. Chromium bruker en større
 * utgave som alt er hentet i stedet for å hente en mindre, så hvilken utgave et annonsekort fikk, kom an på hva som rakk å
 * starte først da siden ble lastet. Det ga små forskjeller i kortbildene fra kjøring til kjøring. Her får hvert bilde som er
 * lastet, velge utgave på nytt (srcset settes til samme verdi). Da er alt hentet, og valget blir det samme hver gang.
 */
async function roligSide(side) {
  await side.evaluate(async () => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    const iVindu = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
    const lastet = (b) => (b.complete ? b.decode().catch(() => {}) : new Promise((r) => { b.addEventListener("load", r, { once: true }); b.addEventListener("error", r, { once: true }); }));
    const medUtgaver = [...document.images].filter((b) => b.getAttribute("srcset") && b.complete && b.currentSrc);
    for (const b of medUtgaver) b.setAttribute("srcset", b.getAttribute("srcset"));
    await Promise.race([Promise.all(medUtgaver.map(lastet)), pause(4000)]);
    await Promise.race([Promise.all([...document.images].filter(iVindu).map(lastet)), pause(4000)]);
    const ferdige = document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}));
    await Promise.race([Promise.all(ferdige), pause(2500)]);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await side.waitForTimeout(250);
}

/** Som bilde() i felles.js, men venter først til siden er rolig, og i berøringsvinduer tas bildet av hele siden som striper (se stripebilde). */
async function bilde(okt, navn, valg = {}) {
  await roligSide(okt.side);
  if (!erBeroring(okt.vindu)) return t.bilde(okt, navn, valg);
  const { hel, ...rest } = valg;
  await kreverBeroring(okt);
  const rad = await t.bilde(okt, navn, rest);
  if (hel) {
    await stripebilde(okt, `${navn}--${okt.vindu}--hel.jpg`);
    rad.hel = true;
  }
  await kreverBeroring(okt);
  return rad;
}

/**
 * Utsnitt i berøringsvinduer som felles.js ikke kan ta riktig: rad og målinger lages av bilde(), vindusbildet det tar slettes,
 * og «lag» tar utsnittet selv og lagrer det som <navn>--<vindu>--utsnitt.jpg.
 */
async function egetUtsnitt(okt, navn, valg, utsnitt, lag) {
  const rad = await bilde(okt, navn, valg);
  fs.rmSync(path.join(BILDER, `${navn}--${okt.vindu}.jpg`));
  await lag(`${navn}--${okt.vindu}--utsnitt.jpg`);
  rad.utsnitt = utsnitt;
  await kreverBeroring(okt);
  return rad;
}

/** Kjører ett steg. Går noe galt, skrives det ut og resten fortsetter, så ett feil steg ikke stopper alt. */
const feilet = [];
async function steg(navn, vindu, fn) {
  const okt = await t.apne(vindu);
  try {
    await fn(okt);
  } catch (e) {
    feilet.push(`${navn}--${vindu}: ${String(e.message).split("\n")[0]}`);
    console.log("FEIL", navn, vindu, String(e.message).split("\n").slice(0, 2).join(" | "));
  } finally {
    await okt.lukk();
  }
}

// ───────────────────────── Forsiden ─────────────────────────

/**
 * Forsiden (nivå A), og i samme sidelasting utsnitt av toppmenyen, bunnmenyen og bunnteksten.
 * Vinduer uten bilde av hele siden: bildet tas rett etter lasting, før vifta har byttet kort første gang.
 * Vinduer med bilde av hele siden: lastAlt tar lengre tid enn 3,8 s, så vifta settes tilbake på første kort før bildet.
 */
async function forside(okt) {
  const { side, vindu } = okt;
  const hel = FEM.includes(vindu);
  let status, rad, forLasting;
  for (let forsok = 1; forsok <= 3; forsok++) {
    status = await t.ga(side, "/");
    forLasting = await vifte(side);
    if (hel) {
      await t.lastAlt(side);
      await stillVifte(side);
    }
    const a = await avstandTekstKort(side);
    const merknad = [
      `midt i vifta: ${forLasting.kort} (kort 1 av ${forLasting.antall})`,
      hel ? "vifta er satt tilbake på første kort etter at hele siden var lastet" : "tatt før vifta byttet kort første gang",
      `oppsett: ${a.oppsett}`,
      `overskriften står på ${a.h1Linjer} ${a.h1Linjer === 1 ? "linje" : "linjer"}, teksten er ${a.h1Tekstbredde} px bred`,
      a.vannrett >= 0 ? `avstand fra tekst (x ${a.tekstHoyre}) til kortet i midten (x ${a.kortVenstre}): ${a.vannrett} px, og til feltet vifta ligger i (x ${a.sceneVenstre}): ${a.tilScene} px` : `avstand fra knappene (y ${a.knapperBunn}) ned til kortet i midten (y ${a.kortTopp}): ${a.loddrett} px`,
    ].join(" · ");
    rad = await bilde(okt, "forside", { hel, status, merknad, velgere: { ...toppenAvForsiden(vindu), ...restenAvForsiden(vindu), ...toppVelgere(vindu) } });
    // De samme tallene som i merknaden, som egne felt i målefilen, så senere faser kan sammenligne dem direkte
    rad.vifte = { midtkort: forLasting.kort, kortNr: forLasting.midt + 1, antallKort: forLasting.antall };
    rad.tekstOgKort = a;
    const etter = await vifte(side);
    if (forLasting.midt === 0 && etter.midt === 0 && etter.iRo) break;
    // Vifta rakk å bytte kort: raden forkastes og siden lastes på nytt
    if (forsok === 3) throw new Error("vifta sto ikke på første kort da bildet ble tatt");
    rad.forkastet = true; // tas ut av målefilen til slutt; bildet skrives over av neste forsøk
  }
  await fellesUtsnitt(okt, status);
  return rad;
}

/** Utsnitt av toppmenyen (alle vinduer), bunnmenyen (berøring) og bunnteksten (FIRE), tatt på forsiden. */
async function fellesUtsnitt(okt, status) {
  const { side, vindu } = okt;
  await side.evaluate(() => scrollTo(0, 0));
  await bilde(okt, "toppmeny", { element: "header.sticky", status, velgere: toppVelgere(vindu), merknad: "på forsiden, øverst på siden" });
  if (erBeroring(vindu)) await bunnmenyUtsnitt(okt, "bunnmeny--forside", status);
  if (!FIRE.includes(vindu)) return;
  if (erPc(vindu)) {
    await side.locator("footer").scrollIntoViewIfNeeded();
    await bilde(okt, "bunntekst", { element: "footer", status, velgere: BUNNTEKST, merknad: "på forsiden" });
    return;
  }
  // Berøring: bunnteksten er høyere enn vinduet på telefon, så utsnittet tas som striper. Vindusbildet felles.js tar, slettes.
  const topp = await side.locator("footer").evaluate((e) => { e.scrollIntoView({ block: "end" }); return Math.round(e.getBoundingClientRect().top + scrollY); });
  await egetUtsnitt(okt, "bunntekst", { status, velgere: BUNNTEKST, merknad: "på forsiden; bunnteksten har ekstra luft nederst, der bunnmenyen ligger over; utsnittet er satt sammen av striper" }, "footer", (fil) => stripebilde(okt, fil, topp));
}

/** Etter ett trykk på neste-pil: kort 2 står i midten og infolinjen har byttet. */
async function vifteNeste(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  await trykk(okt, toppenAvForsiden(vindu).pilNeste);
  if (erPc(vindu)) await side.mouse.move(FRI.x, FRI.y);
  await vifteIRo(side, 1);
  const v = await vifte(side);
  const henger = await side.locator(toppenAvForsiden(vindu).pilNeste).first().evaluate((e) => e.matches(":hover"));
  const pil = erPc(vindu) ? "musa er flyttet bort fra pilen" : henger ? "pilen står mørk etter trykket (på berøring blir «mus over» hengende til neste trykk et annet sted)" : "pilen er lys igjen etter trykket";
  const rad = await bilde(okt, "forside--vifte-neste", { status, velgere: toppenAvForsiden(vindu, 2), merknad: `etter ett trykk på «Neste kort»: ${v.kort} (kort 2 av ${v.antall}) står i midten; ${pil}` });
  rad.vifte = { midtkort: v.kort, kortNr: v.midt + 1, antallKort: v.antall };
}

/** Mus over et element i toppen av forsiden (PC). Vifta holdes i ro på første kort. */
async function musOver(okt, navn, velger, hva, ekstra = {}) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  const stil = () => side.locator(velger).first().evaluate((e) => Object.fromEntries([...getComputedStyle(e)].map((k) => [k, getComputedStyle(e).getPropertyValue(k)])));
  const uten = await stil();
  await side.locator(velger).first().hover();
  await side.waitForFunction((v) => [...document.querySelectorAll(v)].some((e) => e.matches(":hover")), velger);
  await ferdigAnimert(side, velger);
  const med = await stil();
  // Hva «mus over» faktisk endrer på elementet (hele den beregnede stilen, ikke bare det som måles ellers)
  const endret = Object.keys(uten).filter((k) => uten[k] !== med[k]);
  const rad = await bilde(okt, navn, { status, velgere: { ...toppenAvForsiden(vindu), ...ekstra },
    merknad: `mus over ${hva}; ${endret.length ? `endrer ${endret.join(", ")}` : "ingenting i stilen på elementet endrer seg (ingen synlig «mus over»)"}` });
  rad.musOverEndrer = endret;
}

/** Tastaturfokus på første knapp i toppen av forsiden. */
async function knappFokus(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  const v = toppenAvForsiden(vindu);
  const antall = await tabTil(side, v.knapp1);
  await ferdigAnimert(side, v.knapp1);
  await bilde(okt, "forside--knapp1-fokus", { status, velgere: v, merknad: `tastaturfokus på «Se alle annonser» etter ${antall} trykk på Tab` });
}

/** Valgt kategorifane (bare berøring: på PC er kategoriene lenker til markedet, ikke faner). */
async function faneValgt(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  const fane = ".kun-mobil [aria-label='Korttype'] button:nth-child(2)";
  await side.locator(".kun-mobil [aria-label='Korttype']").evaluate((e) => e.scrollIntoView({ block: "start" }));
  await side.evaluate(() => scrollBy(0, -96)); // plass til toppmenyen over fanene
  await trykk(okt, fane);
  await side.locator(`${fane}[aria-pressed='true']`).waitFor();
  await ferdigAnimert(side, ".kun-mobil [aria-label='Korttype']");
  await side.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
  const navn = await side.locator(fane).innerText();
  const antall = await side.locator(".kun-mobil .card-frame").count();
  await bilde(okt, "forside--fane-valgt", { status, velgere: restenAvForsiden(vindu), merknad: `fanen «${navn.trim()}» er valgt, ${antall} annonsekort vises` });
}

/** Mus over et annonsekort (PC): bildet forstørres litt og tittelen understrekes. */
async function kortMusOver(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  const kort = "section.kun-pc .group:has(> a > .card-frame)";
  await side.locator(kort).first().evaluate((e) => e.scrollIntoView({ block: "center" }));
  await side.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
  await side.locator(`${kort} .card-frame`).first().hover();
  await side.waitForFunction((v) => document.querySelector(v).matches(":hover"), kort);
  await ferdigAnimert(side, kort);
  const tittel = await side.locator(`${kort} .card-title`).first().innerText();
  await bilde(okt, "forside--kort-hover", { status, velgere: { ...restenAvForsiden(vindu), kortBildeflate: `${kort} .card-frame > div:first-child` }, merknad: `mus over annonsekortet «${tittel.trim()}» (første kort under «Utvalgte kort»)` });
}

/** Mus over en kategori i kategoriraden (PC). */
async function kategoriMusOver(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await side.locator(".kat-rad").evaluate((e) => e.scrollIntoView({ block: "center" }));
  await side.locator(".kat-rad a").first().hover();
  await side.waitForFunction(() => document.querySelector(".kat-rad a").matches(":hover"));
  await ferdigAnimert(side, ".kat-rad a");
  await bilde(okt, "forside--kategori-hover", { status, velgere: restenAvForsiden(vindu), merknad: "mus over første kategori («Autografkort») i kategoriraden" });
}

// ───────────────────────── Toppmenyen ─────────────────────────

/** Menyen «Slik fungerer det» åpen (finnes fra 1280 px). */
async function hjelpApen(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  await trykk(okt, "header.sticky nav[aria-label='Hovedmeny'] button");
  const meny = "header.sticky nav[aria-label='Hovedmeny'] button + div";
  await side.locator(meny).waitFor();
  await side.mouse.move(FRI.x, FRI.y);
  await ferdigAnimert(side, "header.sticky nav[aria-label='Hovedmeny']");
  await bilde(okt, "toppmeny--hjelp-apen", { status, merknad: "menyen «Slik fungerer det» åpen; musa er flyttet bort fra knappen",
    velgere: { ...toppVelgere(vindu), meny, menypunkt: `${meny} a`, menypunktTittel: `${meny} a span:first-child`, menypunktHjelp: `${meny} a span:last-child`, pil: "header.sticky nav[aria-label='Hovedmeny'] button svg" } });
}

/** Mobilmenyen åpen (under 1280 px). */
async function mobilmenyApen(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  await trykk(okt, "header.sticky button[aria-label='Åpne meny']");
  const meny = "nav[aria-label='Mobilmeny']";
  await side.locator(meny).waitFor();
  await side.locator("header.sticky button[aria-label='Lukk meny']").waitFor();
  if (erPc(vindu)) await side.mouse.move(FRI.x, FRI.y);
  const velgere = { ...toppVelgere(vindu), panel: "header.sticky + div.fixed", meny, hovedpunkt: `${meny} > a`, hovedpunktPil: `${meny} > a span`, overskrift: `${meny} > p`, hjelpepunkt: `${meny} ul a` };
  if (bredde(vindu) < 640) Object.assign(velgere, { knapperad: "header.sticky + div.fixed > div.grid", loggInnKnapp: "header.sticky + div.fixed > div.grid a[href='/auth/login']", leggUtKnapp: "header.sticky + div.fixed > div.grid a[href='/selg']" });
  await bilde(okt, "toppmeny--mobilmeny-apen", { status, velgere, merknad: "mobilmenyen åpen fra menyknappen; siden bak er låst" });
}

/** Søkefeltet i toppmenyen i fokus med tekst og forslag. På berøring ligger søk i bunnmenyen, så der brukes en annonseside. */
async function sokFokus(okt) {
  const { side, vindu } = okt;
  const sti = erBeroring(vindu) ? ANNONSE : "/";
  const status = await t.ga(side, sti);
  if (sti === "/") await stillVifte(side);
  await trykk(okt, "header.sticky button[aria-label='Søk']");
  const felt = "header.sticky form[role='search'] input";
  await side.locator(felt).waitFor();
  if (erPc(vindu)) await side.mouse.move(FRI.x, FRI.y);
  await side.locator(felt).pressSequentially("ron", { delay: 40 });
  await side.locator("header.sticky [role='listbox'] [role='option']").first().waitFor();
  const forslag = await side.locator("header.sticky [role='listbox'] [role='option']").count();
  await bilde(okt, "toppmeny--sok-fokus", { status, merknad: `søkefeltet i toppmenyen i fokus med teksten «ron», ${forslag} forslag vises (${sti === "/" ? "forsiden" : "annonseside, der søk står i toppmenyen også på berøring"})`,
    velgere: { ...toppVelgere(vindu, false), sokeskjema: "header.sticky form[role='search']", felt, feltIkon: "header.sticky form[role='search'] label > svg", forslagsliste: "header.sticky [role='listbox']", forslag: "header.sticky [role='option']",
      forslagTekst: "header.sticky [role='option'] span:first-child", forslagType: "header.sticky [role='option'] span:last-child", lukkSok: "header.sticky button[aria-label='Lukk søk']" } });
}

/** Tastaturfokus på et menypunkt: «Markedet» i toppmenyen (fra 1280 px), ellers første punkt i mobilmenyen, åpnet med tastaturet. */
async function menypunktFokus(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  let mal, merknad;
  if (bredde(vindu) >= 1280) {
    mal = "header.sticky nav[aria-label='Hovedmeny'] a[href='/marked']";
    merknad = `tastaturfokus på «Markedet» i toppmenyen etter ${await tabTil(side, mal)} trykk på Tab`;
  } else {
    await tabTil(side, "header.sticky button[aria-label='Åpne meny']");
    await side.keyboard.press("Enter");
    await side.locator("nav[aria-label='Mobilmeny']").waitFor();
    mal = "nav[aria-label='Mobilmeny'] > a[href='/marked']";
    await tabTil(side, mal, 3);
    merknad = "mobilmenyen åpnet med Tab og Enter; tastaturfokus på første punkt, «Markedet»";
  }
  await ferdigAnimert(side, mal);
  await bilde(okt, "toppmeny--menypunkt-fokus", { status, merknad, velgere: { ...toppVelgere(vindu), iFokus: mal } });
}

/** Første trykk på Tab viser snarveien «Hopp til innhold» øverst til venstre (felles for alle sider). */
async function hoppTilInnhold(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await stillVifte(side);
  await tabTil(side, "a[href='#innhold']", 1);
  await bilde(okt, "toppmeny--hopp-til-innhold", { status, merknad: "første trykk på Tab: snarveien «Hopp til innhold» vises over toppmenyen", velgere: { ...toppVelgere(vindu), snarvei: "a[href='#innhold']" } });
}

// ───────────────────────── Bunnmenyen, bunnteksten, samtykkeboksen ─────────────────────────

/** Utsnitt av bunnmenyen. Merknaden sier hvilket punkt som er markert som gjeldende side. */
async function bunnmenyUtsnitt(okt, navn, status = null) {
  const { side } = okt;
  await side.locator(".bunnmeny").waitFor();
  // Markeringen settes først i nettleseren, like etter at siden er blitt aktiv
  await side.waitForTimeout(250);
  const gjeldende = await side.evaluate(() => [...document.querySelectorAll(".bunnmeny a[aria-current='page']")].map((a) => a.innerText.trim()));
  const sti = await side.evaluate(() => location.pathname);
  const velgere = { ...BUNNMENY };
  if (gjeldende.length) Object.assign(velgere, { gjeldende: ".bunnmeny a[aria-current='page']", ikkeGjeldende: ".bunnmeny a:not([aria-current]):not([href='/selg'])" });
  const merknad = `bunnmenyen på ${sti}: ${gjeldende.length ? `«${gjeldende.join(", ")}» er markert som gjeldende side` : "ingen punkter er markert som gjeldende side"}`;
  // Den runde «Selg»-knappen stikker opp over menyen, så utsnittet tas 20 px høyere enn selve menyen
  const r = await side.locator(".bunnmeny").boundingBox();
  await egetUtsnitt(okt, navn, { status, velgere, merknad }, ".bunnmeny (med 20 px over, så hele «Selg»-knappen er med)", (fil) =>
    side.screenshot({ type: "jpeg", quality: 90, path: path.join(BILDER, fil), clip: { x: r.x, y: r.y - 20, width: r.width, height: r.height + 20 } }));
}

/** Bunnmenyen på en annen side enn forsiden. */
async function bunnmenyPa(okt, sti, navn) {
  const status = await t.ga(okt.side, sti);
  await bunnmenyUtsnitt(okt, navn, status);
}

/** Boksen om informasjonskapsler, åpnet fra lenken i bunnteksten. */
async function samtykke(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/");
  await t.lastAlt(side);
  await side.locator(BUNNTEKST.kakeknapp).scrollIntoViewIfNeeded();
  await trykk(okt, BUNNTEKST.kakeknapp);
  await side.locator(".kake[role='dialog']").waitFor();
  if (erPc(vindu)) await side.mouse.move(FRI.x, FRI.y);
  await ferdigAnimert(side, ".kake");
  await bilde(okt, "samtykke--apen", { status, velgere: { ...SAMTYKKE, kakeknapp: BUNNTEKST.kakeknapp }, merknad: `åpnet fra «Om informasjonskapsler» i bunnteksten${erBeroring(vindu) ? "; boksen står over bunnmenyen" : ""}` });
}

// ───────────────────────── Passordsiden og 404 ─────────────────────────

/** Passordsiden (nivå B). Passordfeltet får markøren av seg selv når siden åpnes. */
async function privat(okt, sti, navn) {
  const { side, vindu } = okt;
  const status = await t.ga(side, sti);
  await side.locator("#passord").waitFor();
  const iFokus = await side.evaluate(() => document.activeElement?.id === "passord");
  await t.lastAlt(side);
  const velgere = { ...PRIVAT, ...toppVelgere(vindu, false), bunntekst: "footer" };
  if (sti.includes("feil")) velgere.feilmelding = "main form p.text-destructive";
  await bilde(okt, navn, { hel: true, status, velgere, merknad: `passordfeltet ${iFokus ? "har markøren fra start (autofokus)" : "har IKKE markøren"}${sti.includes("feil") ? "; feilmeldingen kommer av ?feil=1 i adressen" : ""}; ingen bunnmeny på denne siden` });
}

/** 404-siden (nivå B). Adressen finnes ikke, så statusen skal være 404. */
async function ikkeFunnet(okt) {
  const { side, vindu } = okt;
  const status = await t.ga(side, "/finnes-ikke");
  await t.lastAlt(side);
  await bilde(okt, "404", { hel: true, status, velgere: { ...IKKE_FUNNET, ...toppVelgere(vindu), bunntekst: "footer" }, merknad: "adressen /finnes-ikke; status 404 er riktig" });
}

// ───────────────────────── Kjøring ─────────────────────────

(async () => {
  // Nivå A: forsiden i alle ti vinduer, med utsnitt av det som er felles
  for (const vindu of ALLE) await steg("forside", vindu, forside);

  // Nivå C: tilstander på forsiden og i toppmenyen
  for (const vindu of TRE) {
    await steg("forside--vifte-neste", vindu, vifteNeste);
    await steg("forside--knapp1-fokus", vindu, knappFokus);
    await steg("toppmeny--menypunkt-fokus", vindu, menypunktFokus);
    await steg("toppmeny--hopp-til-innhold", vindu, hoppTilInnhold);
    await steg("toppmeny--sok-fokus", vindu, sokFokus);
    await steg("samtykke--apen", vindu, samtykke);
    if (erBeroring(vindu)) {
      await steg("forside--fane-valgt", vindu, faneValgt);
      await steg("bunnmeny--marked", vindu, (o) => bunnmenyPa(o, "/marked", "bunnmeny--marked"));
      await steg("bunnmeny--sok", vindu, (o) => bunnmenyPa(o, "/sok", "bunnmeny--sok"));
    } else {
      const v = toppenAvForsiden(vindu);
      await steg("forside--knapp1-hover", vindu, (o) => musOver(o, "forside--knapp1-hover", v.knapp1, "«Se alle annonser»"));
      await steg("forside--knapp2-hover", vindu, (o) => musOver(o, "forside--knapp2-hover", v.knapp2, "«Legg ut kort»"));
      await steg("forside--pil-hover", vindu, (o) => musOver(o, "forside--pil-hover", v.pilNeste, "pilen «Neste kort» (uten å trykke)"));
      await steg("forside--infolinje-hover", vindu, (o) => musOver(o, "forside--infolinje-hover", v.infolinje, "infolinjen under vifta"));
      await steg("forside--kort-hover", vindu, kortMusOver);
      await steg("forside--kategori-hover", vindu, kategoriMusOver);
    }
    if (bredde(vindu) >= 1280) await steg("toppmeny--hjelp-apen", vindu, hjelpApen);
    else await steg("toppmeny--mobilmeny-apen", vindu, mobilmenyApen);
  }

  // Nivå B: passordsiden med feiltilstand, og 404
  for (const vindu of FIRE) {
    await steg("privat", vindu, (o) => privat(o, "/privat", "privat"));
    await steg("privat--feil", vindu, (o) => privat(o, "/privat?feil=1", "privat--feil"));
    await steg("404", vindu, ikkeFunnet);
  }

  const sammendrag = await t.ferdig();
  const fil = path.join(UT, "maal", GRUPPE + ".json");
  const maalfil = JSON.parse(fs.readFileSync(fil, "utf8"));
  if (maalfil.rader.some((r) => r.forkastet)) {
    maalfil.rader = maalfil.rader.filter((r) => !r.forkastet);
    fs.writeFileSync(fil, JSON.stringify(maalfil, null, 1) + "\n");
  }
  // Målinger som mangler: velgeren traff ikke noe synlig. Skal være tomt, bortsett fra det som står i KAN_VARE_TOM.
  const tomme = maalfil.rader.flatMap((r) => Object.entries(r.maal).filter(([, m]) => m === null).map(([k]) => ({ k, hvor: `${r.navn}--${r.vindu}: ${k}` })));
  const mangler = tomme.filter((x) => !KAN_VARE_TOM.has(x.k)).map((x) => x.hvor);
  // 404-siden gir alltid én feil i konsollen (selve siden svarer 404). Alt annet i konsollen er uventet.
  const uventet = sammendrag.medFeil.filter((f) => !/^404--.*status of 404/.test(f));
  console.log(JSON.stringify({ manglendeMaalinger: mangler, tommeSomVentet: tomme.filter((x) => KAN_VARE_TOM.has(x.k)).map((x) => x.hvor), feiledeSteg: feilet, uventetIKonsollen: uventet }, null, 1));
  if (feilet.length || uventet.length || mangler.length) process.exitCode = 1;
})().catch((e) => {
  console.log("FEIL", String(e.message).split("\n").slice(0, 3).join(" | "));
  process.exit(1);
});
