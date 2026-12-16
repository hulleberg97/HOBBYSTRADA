/* eslint-disable @typescript-eslint/no-require-imports */
// Før-bilder og målinger av markedet, søk og lister:
// /marked (med tilstander: chip, filterpanel, side 2, ingen treff, mus over, hjerte, varsel om nye kort, søkeforslag),
// /sok (tom, med treff, uten treff), /solgt, /favoritter (tom og fylt) og /selger/hobbystrada.
//
//   UT=<mappe å lagre i> node docs/design-system/baseline/marked-sok.js
const fs = require("fs");
const path = require("path");
const { start, UT, VINDUER, ALLE, FEM, FIRE, TRE } = require("./felles.js");

const GRUPPE = "marked-sok";
// Start alltid med tom bildemappe, så en ny kjøring ikke blander gamle og nye bilder
fs.rmSync(path.join(UT, "bilder", GRUPPE), { recursive: true, force: true });
const t = start(GRUPPE);

// De seks vanlige testannonsene, én per tilstand
const HAALAND = "erling-braut-haaland-topps-museum-ucc-mar-eh-xxa13"; // Toppannonse (krone)
const RONALDINHO = "ronaldinho-topps-chrome-ucc-autograf-0125"; // Fremhevet
const RONALDO = "ronaldo-topps-chrome-sapphire-cla-r9-5sh1w"; // Topp av listen
const ZIDANE = "zinedine-zidane-topps-los-blancos-pp-zz-mfy0d"; // vanlig, selger uten Vipps-merke
const SCHWEINSTEIGER = "bastian-schweinsteiger-topps-museum-ucc-42-50-x6ce0"; // langt navn

const bredde = (vindu) => VINDUER[vindu].viewport.width;
const beroring = (vindu) => Boolean(VINDUER[vindu].hasTouch);
const PC = (vinduer) => vinduer.filter((v) => !beroring(v));
const MD = (vinduer) => vinduer.filter((v) => bredde(v) >= 768); // søkefeltet i markedet finnes fra 768 px
const TOPPSOK = (vinduer) => vinduer.filter((v) => !beroring(v)); // søkeknappen i toppmenyen finnes bare med mus

let antallFeil = 0;
/** Kjører ett steg. Feil meldes med «FEIL», og resten av skriptet går videre. */
async function steg(navn, vindu, jobb) {
  const okt = await t.apne(vindu);
  try {
    await jobb(okt);
    await kreverBeroring(okt);
  } catch (e) {
    antallFeil += 1;
    console.log(`FEIL ${navn}--${vindu}: ${String(e.message).split("\n").slice(0, 2).join(" | ")}`);
  } finally {
    await okt.lukk();
  }
}

// ---------- Små hjelpere ----------

/** Venter til React har tatt over elementet, så trykk faktisk virker. */
const hydrert = (side, velger) =>
  side.waitForFunction((v) => { const e = document.querySelector(v); return Boolean(e) && Object.keys(e).some((k) => k.startsWith("__reactProps")); }, velger, { timeout: 15000 });

const synlig = (side, velger) => side.locator(velger).first().waitFor({ state: "visible", timeout: 15000 });

/** Trykker: tap() i berøringsvinduer, klikk ellers. På PC flyttes musa bort etterpå, så bildet ikke viser «mus over». */
async function trykk(okt, velger) {
  const mal = okt.side.locator(velger).first();
  await mal.scrollIntoViewIfNeeded();
  if (beroring(okt.vindu)) await mal.tap();
  else {
    await mal.click();
    await okt.side.mouse.move(2, 2);
  }
}

/** Venter til en beregnet stilegenskap har fått en verdi. Returnerer false hvis det aldri skjer. */
const ventStil = (side, velger, egenskap, verdi) =>
  side.waitForFunction(({ velger, egenskap, verdi }) => { const e = document.querySelector(velger); return Boolean(e) && getComputedStyle(e)[egenskap] === verdi; },
    { velger, egenskap, verdi }, { timeout: 4000 }).then(() => true, () => false);

/** Venter til fargene på elementet har falt til ro etter en overgang (like i tre målinger på rad). Avhenger ikke av hvilke farger som brukes. */
const iRo = (side, velger) =>
  side.waitForFunction(({ velger }) => {
    const e = document.querySelector(velger);
    if (!e) return false;
    const s = getComputedStyle(e);
    const na = [s.color, s.backgroundColor, s.backgroundImage, s.boxShadow, s.borderTopColor, s.scale, s.opacity].join("|");
    const m = (window.__ro ||= { sist: "", like: 0 });
    m.like = m.sist === na ? m.like + 1 : 0;
    m.sist = na;
    return m.like >= 3;
  }, { velger }, { polling: 120, timeout: 5000 }).then(() => true, () => false);

/** Leser beregnet stil som felles.js ikke måler (scale, text-decoration, fill …). Brukes i merknaden på raden. */
const les = (side, velger, egenskaper) =>
  side.evaluate(({ velger, egenskaper }) => { const e = document.querySelector(velger); if (!e) return null; const s = getComputedStyle(e); return Object.fromEntries(egenskaper.map((k) => [k, s[k]])); }, { velger, egenskaper });

/** Holder musa over et element, venter til stilen (på `maalt`) har endret seg og falt til ro, og beskriver hva som endret seg. */
async function musOver(side, velger, maalt = velger) {
  const EGENSKAPER = ["color", "backgroundColor", "backgroundImage", "boxShadow", "scale", "translate", "transform", "filter", "opacity", "textDecorationLine"];
  const forst = await les(side, maalt, EGENSKAPER);
  await side.hover(velger);
  const endret = await side.waitForFunction(({ velger, forst }) => { const s = getComputedStyle(document.querySelector(velger)); return Object.keys(forst).some((k) => s[k] !== forst[k]); },
    { velger: maalt, forst }, { timeout: 4000 }).then(() => true, () => false);
  await side.waitForTimeout(600); // overgangene varer 150–500 ms
  const etter = await les(side, maalt, EGENSKAPER);
  const ulike = EGENSKAPER.filter((k) => forst[k] !== etter[k]).map((k) => `${k}: ${forst[k]} -> ${etter[k]}`);
  return endret && ulike.length ? `Endret ved mus over: ${ulike.join("; ")}.` : "Ingen stilendring ved mus over.";
}

/** Skriver bokstav for bokstav, slik en bruker gjør, så forslagslisten åpner seg. */
async function skriv(okt, velger, tekst) {
  await trykk(okt, velger);
  await okt.side.locator(velger).first().pressSequentially(tekst, { delay: 40 });
}

// ---------- Velgere ----------

const kort = (slug) => `main .group:has(> a[href="/annonse/${slug}"])`;
const EKS_KORT = "main .group:has(.eks-merke)";

/** Alt på ett annonsekort. */
const heltKort = (p, k) => ({
  [p]: k,
  [`${p}Ramme`]: `${k} .card-frame`,
  [`${p}Bilde`]: `${k} .card-frame img`,
  [`${p}Hjerte`]: `${k} > button[aria-pressed]`,
  [`${p}HjerteIkon`]: `${k} > button[aria-pressed] svg`,
  [`${p}Typemerke`]: `${k} .card-frame > span[title]`,
  [`${p}Tittel`]: `${k} .card-title`,
  [`${p}Pris`]: `${k} .card-pris > span:first-child`,
  [`${p}Visninger`]: `${k} .card-pris > span[title$="visninger"]`,
  [`${p}Meta`]: `${k} .card-meta`,
  [`${p}Sted`]: `${k} .card-meta > span:first-child`,
  [`${p}Tid`]: `${k} .card-time`,
});

const felles = (vindu) => ({
  toppmeny: "header.sticky",
  logo: 'header a[aria-label^="HOBBYSTRADA"]',
  favorittlenke: 'header a[href="/favoritter"]',
  bunntekst: "footer",
  ...(beroring(vindu) && bredde(vindu) < 1024 ? { bunnmeny: ".bunnmeny", bunnmenyLenke: ".bunnmeny a" } : {}),
});

const hode = { etikett: "main .eyebrow", h1: "main h1" };

/** Markedet: topp, filterlinje, de seks slags kort, sidevelger og selg-boksen. */
const markedVelgere = (vindu) => ({
  ...felles(vindu),
  brodsmuler: ".markt-sti", // skjult av globals.css i dag, se merknaden på raden
  h1: ".markt-tittel h1",
  ...(bredde(vindu) >= 768 ? { sokeskjema: ".markt-sok", sokefelt: "#market-search", sokeknapp: '.markt-sok button[type="submit"]', alleKort: ".markt-rad1 nav li:first-child button", prisvalg: "#products-price", listetittel: "#annonser h2" } : {}),
  filterlinje: ".filter-bar",
  filterknapp: ".markt-rad1 nav li:nth-child(2) button",
  sortering: "#products-sort",
  sorteringspil: "#products-sort + svg",
  sorteringslenke: '.markt-rad1 a[href^="/vilkar"]',
  ...(bredde(vindu) >= 640 ? { korttypeEtikett: ".markt-rad2 > span" } : {}),
  chip: ".markt-rad2 button",
  antall: "#annonser [aria-live]",
  solgtLenke: '#annonser a[href="/solgt"]',
  ...heltKort("toppannonse", kort(HAALAND)),
  toppannonseMerke: `${kort(HAALAND)} .merke-rad span[title="Toppannonse"]`,
  toppannonseKrone: `${kort(HAALAND)} .merke-rad span[title="Toppannonse"] svg`,
  toppannonseVipps: `${kort(HAALAND)} .card-meta [title^="Selgeren har bekreftet"]`,
  toppannonseVippsIkon: `${kort(HAALAND)} .card-meta [title^="Selgeren har bekreftet"] svg`,
  fremhevetRamme: `${kort(RONALDINHO)} .card-frame`,
  fremhevetMerke: `${kort(RONALDINHO)} .merke-rad span[title="Fremhevet"]`,
  toppAvListenRamme: `${kort(RONALDO)} .card-frame`,
  toppAvListenMerke: `${kort(RONALDO)} .merke-rad span[title="Topp av listen"]`,
  vanligRamme: `${kort(ZIDANE)} .card-frame`,
  vanligTittel: `${kort(ZIDANE)} .card-title`,
  vanligMeta: `${kort(ZIDANE)} .card-meta`,
  langtNavnTittel: `${kort(SCHWEINSTEIGER)} .card-title`,
  langtNavnPris: `${kort(SCHWEINSTEIGER)} .card-pris > span:first-child`,
  eksempelRamme: `${EKS_KORT} .card-frame`,
  eksempelMerke: `${EKS_KORT} .eks-merke`,
  ...(bredde(vindu) >= 640 ? { eksempelIkon: `${EKS_KORT} .eks-ikon` } : {}),
  eksempelHjerte: `${EKS_KORT} > button[aria-pressed]`,
  sidevelger: 'nav[aria-label="Sider"]',
  sideAktiv: 'nav[aria-label="Sider"] button[aria-current="page"]',
  sideAnnen: 'nav[aria-label="Sider"] button[data-current="false"]',
  sideForrige: 'nav[aria-label="Sider"] button[aria-label="Forrige side"]',
  sideNeste: 'nav[aria-label="Sider"] button[aria-label="Neste side"]',
  selgBoks: "#annonser section",
  selgBoksTittel: "#annonser section h2",
  selgBoksKnapp: '#annonser section a[href="/selg"]',
  selgBoksAndreknapp: '#annonser section a[href="/annonseloft"]',
});

/** Raden med aktive filtre, som bare vises når noe er valgt. */
const aktiveFiltre = {
  aktivtFilter: '#annonser button:has(svg[aria-label="Fjern"])',
  nullstillAlle: "#annonser button.underline",
  varsleKnapp: "#annonser span.inline-flex > button",
  varsleIkon: "#annonser span.inline-flex > button svg",
  antall: "#annonser [aria-live]",
};

const PANEL = '[role="dialog"][aria-label="Filtre"]';
const panelVelgere = {
  panel: PANEL,
  bakteppe: '#annonser > div[aria-hidden="true"].fixed',
  panelTittel: `${PANEL} h2`,
  panelLukk: `${PANEL} button[aria-label="Lukk filtre"]`,
  panelEtikett: `${PANEL} p.uppercase`,
  panelChip: `${PANEL} button[aria-pressed="false"]`,
  panelPrisFra: `${PANEL} input[aria-label="Pris fra"]`,
  panelValg: `${PANEL} select`,
  panelAvkryssing: `${PANEL} input[type="checkbox"]`,
  panelAvkryssingTekst: `${PANEL} label.cursor-pointer`,
  panelBunn: `${PANEL} > div:last-child`,
  panelNullstill: `${PANEL} > div:last-child button:first-child`,
  panelVis: `${PANEL} > div:last-child button:last-child`,
  filterknapp: ".markt-rad1 nav li:nth-child(2) button",
};
const panelValgt = { panelChipValgt: `${PANEL} button[aria-pressed="true"]`, filterknappTeller: ".markt-rad1 nav li:nth-child(2) button span.font-mono-data" };

/** /sok. `variant`: "tom" (ingen søk), "treff" eller "uten" (ingen treff). Bare det som finnes i varianten måles. */
const sokVelgere = (vindu, variant) => {
  const tomBoks = "main div.rounded-3xl.text-center";
  const sokt = { h1Sokeord: "main h1 span", tomKnapp: 'main button[aria-label="Tøm søk"]' };
  const populaere = { populaerEtikett: "main section p.text-xs", populaerChip: "main section .flex-wrap button" };
  return {
    ...felles(vindu),
    ...hode,
    sokeskjema: 'main form[role="search"]',
    sokeikon: 'main form[role="search"] > svg',
    sokefelt: "#search-input",
    sokeknapp: 'main form[role="search"] button[type="submit"]',
    ...(variant === "tom" ? populaere : sokt),
    ...(variant === "uten" ? { ...populaere, tomBoks, tomTittel: `${tomBoks} p.font-heading`, tomTekst: `${tomBoks} p.text-sm`, nyesteTittel: "main h2" } : { eksempelMerke: "main .eks-merke" }),
    antall: "main p[aria-live]",
    antallTall: "main p[aria-live] > span",
    sorteringslenke: 'main a[href^="/vilkar"]',
    filterlenke: 'main a[href^="/marked"]',
    ...heltKort("kort", "main .group"),
    loftMerke: "main .merke-rad span[title]:not(.eks-merke)",
    vippsMerke: 'main .card-meta [title^="Selgeren har bekreftet"]',
  };
};

const solgtVelgere = (vindu) => ({
  ...felles(vindu),
  ...hode,
  ingress: "main section p.max-w-xl",
  sokeskjema: 'main form[role="search"]',
  sokefelt: "#sold-search",
  tomBoks: "main div.rounded-3xl.text-center",
  tomTittel: "main div.rounded-3xl.text-center p.font-heading",
  tomTekst: "main div.rounded-3xl.text-center p.text-sm",
  fotnote: "main p.mt-6.text-xs",
});

/** /favoritter. `fylt`: to favoritter er lagt til. */
const favorittVelgere = (vindu, fylt) => {
  const tomBoks = "main div.rounded-3xl.text-center";
  return {
    ...felles(vindu),
    ...hode,
    ingress: "main section p.max-w-xl",
    ...(fylt
      ? { favorittTeller: 'header a[href="/favoritter"] span', hjerteTrykket: 'main .group > button[aria-pressed="true"]', hjerteTrykketIkon: 'main .group > button[aria-pressed="true"] svg' }
      : { tomBoks, tomIkon: `${tomBoks} > svg`, tomTittel: `${tomBoks} p.font-heading`, tomTekst: `${tomBoks} p.text-sm`, utforskKnapp: `${tomBoks} a[href="/marked"]`, nyesteTittel: "main h2" }),
    ...heltKort("kort", "main .group"),
  };
};

const selgerVelgere = (vindu) => ({
  ...felles(vindu),
  ...hode,
  avatar: "main section span.rounded-full.bg-primary",
  vippsMerke: 'main section:first-child [title^="Selgeren har bekreftet"]',
  fakta: "main section:first-child ul li",
  faktaIkon: "main section:first-child ul li svg",
  eksempelvarsel: "main p.bg-slate-900",
  tilSalgsTittel: "main section h2",
  ...heltKort("kort", "main .group"),
  loftMerke: 'main .merke-rad span[title="Toppannonse"]',
  eksempelMerke: "main .eks-merke",
  solgtRutenett: "main .opacity-80",
  solgtMerke: "main .opacity-80 .merke-rad span",
  solgtTid: "main .opacity-80 .card-time",
});

// ---------- Kontroller som skal med i merknaden ----------

/** Vises gullrammen på Toppannonse og Fremhevet? Ser etter gullfargene (#cfa653 og --accent) i beregnet stil på rammen. */
async function gullramme(side) {
  const svar = await side.evaluate(({ topp, fremhevet, vanlig }) => {
    const GULL = ["207, 166, 83", "208, 158, 57"];
    const les = (v) => { const e = document.querySelector(`${v} .card-frame`); if (!e) return null; const s = getComputedStyle(e); return { skygge: s.boxShadow, kant: `${s.borderTopWidth} ${s.borderTopColor}`, omriss: `${s.outlineStyle} ${s.outlineWidth}` }; };
    const a = les(topp), b = les(fremhevet), c = les(vanlig);
    if (!a || !b || !c) return "gullramme: fant ikke kortene";
    const gull = (x) => (GULL.some((g) => x.skygge.includes(g) || x.kant.includes(g)) ? "ja" : "nei");
    return `gullramme i beregnet stil: Toppannonse=${gull(a)}, Fremhevet=${gull(b)}; box-shadow lik vanlig kort: ${a.skygge === c.skygge && b.skygge === c.skygge ? "ja" : "nei"}`;
  }, { topp: kort(HAALAND), fremhevet: kort(RONALDINHO), vanlig: kort(ZIDANE) });
  return svar;
}

// ---------- Bilde av hele siden ----------

/** Stopper hvis berøringsemuleringen er slått av (se bildeMedHel). Da ville bilder og målinger vært av oppsettet for mus. */
async function kreverBeroring(okt) {
  if (!beroring(okt.vindu)) return;
  const grov = await okt.side.evaluate(() => matchMedia("(pointer: coarse)").matches);
  if (!grov) throw new Error("berøringsemuleringen er slått av; bildet er av oppsettet for mus");
}

/**
 * Det som står fast i vinduet mens siden rulles: toppmenyen (og filterlinjen i markedet fra 768 px) øverst, bunnmenyen nederst.
 * Gir høyden på hver av dem, pluss 24 px for skyggen under toppmenyen og «Selg»-knappen som stikker opp over bunnmenyen.
 */
const fastIVindu = (side) =>
  side.evaluate(() => {
    let topp = 0, bunn = 0;
    for (const e of document.querySelectorAll("body *")) {
      const s = getComputedStyle(e);
      if (s.position !== "sticky" && s.position !== "fixed") continue;
      const r = e.getBoundingClientRect();
      if (r.width < innerWidth / 2 || r.height === 0 || s.visibility === "hidden" || s.opacity === "0") continue;
      if (s.position === "sticky") {
        if (s.top !== "auto") topp = Math.max(topp, parseFloat(s.top) + r.height);
      } else if (r.bottom <= innerHeight / 2) topp = Math.max(topp, r.bottom);
      else if (r.top >= innerHeight / 2) bunn = Math.max(bunn, innerHeight - r.top);
    }
    return { topp: topp ? Math.ceil(topp) + 24 : 0, bunn: bunn ? Math.ceil(bunn) + 24 : 0 };
  });

/**
 * Bilde av hele siden satt sammen av striper: siden rulles ett vindu om gangen, hvert vindu klippes mellom det som står
 * fast øverst og nederst, og stripene settes sammen på et lerret i en tom fane. Vinduet og oppsettet røres ikke.
 * Toppmenyen kommer med i første stripe og bunnmenyen i siste, slik de står øverst og nederst på siden.
 */
async function stripebilde(okt, fil) {
  const { side } = okt;
  const m = await side.evaluate(() => ({ b: innerWidth, h: innerHeight, hoyde: document.documentElement.scrollHeight, dpr: devicePixelRatio, rull: scrollY }));
  const fast = await fastIVindu(side);
  if (m.hoyde * m.dpr > 16384) throw new Error(`siden er ${m.hoyde} px høy; lerretet tåler ikke mer enn ${Math.floor(16384 / m.dpr)} px`);
  if (m.h - fast.topp - fast.bunn < 100) throw new Error("for lite av vinduet er fritt mellom toppmeny og bunnmeny");
  const maksRull = Math.max(0, m.hoyde - m.h);
  const lerret = await side.context().newPage();
  await lerret.evaluate(({ b, h }) => { const c = document.createElement("canvas"); c.width = b; c.height = h; window.lerret = c; }, { b: Math.round(m.b * m.dpr), h: Math.round(m.hoyde * m.dpr) });
  let dekket = 0;
  while (dekket < m.hoyde) {
    const rull = Math.max(0, Math.min(maksRull, dekket === 0 ? 0 : dekket - fast.topp));
    const y0 = dekket - rull;
    const y1 = Math.min(rull >= maksRull ? m.h : m.h - fast.bunn, m.hoyde - rull);
    // Rull, og vent til bildene som nå er i vinduet er pakket ut og tegnet
    await side.evaluate(async (y) => {
      scrollTo({ top: y, behavior: "instant" });
      const iVindu = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
      await Promise.all([...document.images].filter((b) => b.complete && iVindu(b)).map((b) => b.decode().catch(() => {})));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, rull);
    await side.waitForTimeout(80);
    const png = await side.screenshot({ type: "png", clip: { x: 0, y: y0, width: m.b, height: y1 - y0 } });
    await lerret.evaluate(async ({ data, y }) => {
      const flis = new Image();
      flis.src = "data:image/png;base64," + data;
      await flis.decode();
      window.lerret.getContext("2d").drawImage(flis, 0, y);
    }, { data: png.toString("base64"), y: Math.round(dekket * m.dpr) });
    dekket = rull + y1;
  }
  const jpeg = await lerret.evaluate(() => window.lerret.toDataURL("image/jpeg", 0.9).split(",")[1]);
  await lerret.close();
  fs.writeFileSync(path.join(UT, "bilder", GRUPPE, fil), Buffer.from(jpeg, "base64"));
  await side.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), m.rull);
}

/**
 * Som bilde() i felles.js med valg.hel, men riktig i berøringsvinduer og når vinduet er rullet.
 * Playwrights «fullPage» slår av berøringsemuleringen i Chromium (pointer: coarse blir pointer: fine) til neste sidelasting.
 * Da vises PC-oppsettet (ingen bunnmeny, flere knapper i toppmenyen), både på bildet av hele siden og i målingene etterpå.
 * Å strekke vinduet til sidens høyde går heller ikke: korte sider vokser da, fordi innholdet har en minstehøyde på 62 % av vinduet.
 * Her tas derfor vanlig bilde og målinger først. Hele siden tas som striper i berøringsvinduer (se stripebilde).
 * Med mus brukes «fullPage», men fra toppen av siden: er vinduet rullet, tegnes toppmenyen og filterlinjen midt på bildet.
 */
async function bildeMedHel(okt, navn, valg) {
  const { side, vindu } = okt;
  await kreverBeroring(okt);
  const rad = await t.bilde(okt, navn, { ...valg, hel: false });
  const fil = `${navn}--${vindu}--hel.jpg`;
  if (beroring(vindu)) {
    await stripebilde(okt, fil);
    rad.merknad = [rad.merknad, "Hele siden er satt sammen av striper, så berøringsoppsettet beholdes; toppmenyen står øverst og bunnmenyen nederst på bildet."].filter(Boolean).join(" ");
  } else {
    const rull = await side.evaluate(() => scrollY);
    const rullTil = (y) => side.evaluate((y) => new Promise((r) => { scrollTo({ top: y, behavior: "instant" }); requestAnimationFrame(() => requestAnimationFrame(r)); }), y);
    if (rull) await rullTil(0);
    await side.screenshot({ type: "jpeg", quality: 90, fullPage: true, path: path.join(UT, "bilder", GRUPPE, fil) });
    if (rull) await rullTil(rull);
  }
  await kreverBeroring(okt);
  rad.hel = true;
  return rad;
}

// ---------- Sidebilder (nivå A og B) ----------

/** Vanlig bilde, og bilde av hele siden når `hel` er satt. */
async function sidebilde(okt, navn, sti, velgere, { hel = false, klar, merknad } = {}) {
  const status = await t.ga(okt.side, sti);
  if (klar) await synlig(okt.side, klar);
  if (hel) await t.lastAlt(okt.side);
  const tekst = typeof merknad === "function" ? await merknad(okt.side) : merknad;
  return hel ? bildeMedHel(okt, navn, { status, velgere, merknad: tekst }) : t.bilde(okt, navn, { status, velgere, merknad: tekst });
}

/** /marked, nivå A. */
async function marked(okt) {
  await sidebilde(okt, "marked", "/marked", markedVelgere(okt.vindu), {
    hel: FEM.includes(okt.vindu),
    klar: `${kort(HAALAND)} .card-frame img`,
    merknad: async (side) => `brodsmuler er null fordi .markt-sti er skjult (display:none) i globals.css; ${await gullramme(side)}`,
  });
}

/** /sok, nivå A: tom, med treff og uten treff. */
async function sok(okt) {
  const hel = FEM.includes(okt.vindu);
  await sidebilde(okt, "sok", "/sok", sokVelgere(okt.vindu, "tom"), { hel, klar: "main .group .card-frame img" });
  await sidebilde(okt, "sok--treff", "/sok?q=ronaldo", sokVelgere(okt.vindu, "treff"), { hel, klar: `${kort(RONALDO)} .card-frame img` });
  await sidebilde(okt, "sok--uten-treff", "/sok?q=zzzz", sokVelgere(okt.vindu, "uten"), { hel, klar: "main div.rounded-3xl.text-center" });
}

/** Sekundære sider, nivå B. Favoritter er tom her, fordi økten er ny. */
async function sekundare(okt) {
  await sidebilde(okt, "solgt", "/solgt", solgtVelgere(okt.vindu), { hel: true, klar: "main div.rounded-3xl.text-center", merknad: "Lokalt finnes ingen solgte kort i arkivet (krever database), så siden er tom." });
  await sidebilde(okt, "favoritter", "/favoritter", favorittVelgere(okt.vindu, false), { hel: true, klar: "main div.rounded-3xl.text-center" });
  await sidebilde(okt, "selger", "/selger/hobbystrada", selgerVelgere(okt.vindu), {
    hel: true, klar: "main .group .card-frame img",
    merknad: "Lokalt samler /selger/hobbystrada alle 28 testannonser under navnet til den første («Testselger A»). Alle annonsesider lenker hit.",
  });
}

/** /favoritter med to favoritter. De legges til ved å trykke hjerter i markedet i samme økt. */
async function favoritterFylt(okt) {
  const { side } = okt;
  await t.ga(side, "/marked");
  await hydrert(side, `${kort(HAALAND)} > button`);
  for (const slug of [HAALAND, ZIDANE]) {
    await trykk(okt, `${kort(slug)} > button[aria-pressed]`);
    await synlig(side, `${kort(slug)} > button[aria-pressed="true"]`);
  }
  const status = await t.ga(side, "/favoritter");
  await side.waitForFunction(() => document.querySelectorAll('main .group > button[aria-pressed="true"]').length === 2, null, { timeout: 15000 });
  await t.lastAlt(side);
  await bildeMedHel(okt, "favoritter--fylt", { status, velgere: favorittVelgere(okt.vindu, true), merknad: "To favoritter lagt til med hjertet i markedet: Haaland (Toppannonse) og Zidane." });
}

// ---------- Tilstander i markedet (nivå C) ----------

/** Åpner markedet og venter til knappene virker. */
async function apneMarked(okt, sti = "/marked") {
  const status = await t.ga(okt.side, sti);
  await hydrert(okt.side, ".markt-rad2 button");
  return status;
}

async function chipValgt(okt) {
  const status = await apneMarked(okt);
  await trykk(okt, ".markt-rad2 button");
  await synlig(okt.side, '.markt-rad2 button[aria-pressed="true"]');
  await synlig(okt.side, aktiveFiltre.aktivtFilter);
  await iRo(okt.side, '.markt-rad2 button[aria-pressed="true"]');
  await t.bilde(okt, "marked--chip-valgt", { status, velgere: { chipValgt: '.markt-rad2 button[aria-pressed="true"]', chipIkkeValgt: '.markt-rad2 button[aria-pressed="false"]', filterknapp: panelVelgere.filterknapp,
    filterknappTeller: panelValgt.filterknappTeller, ...(bredde(okt.vindu) >= 768 ? { alleKort: ".markt-rad1 nav li:first-child button", listetittel: "#annonser h2" } : {}), ...aktiveFiltre } });
}

async function apnePanel(okt) {
  const { side } = okt;
  await trykk(okt, panelVelgere.filterknapp);
  await synlig(side, PANEL);
  // Panelet glir inn. Vent til det står stille på plass og bakteppet er helt mørkt.
  await side.waitForFunction((v) => { const r = document.querySelector(v).getBoundingClientRect(); return r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5; }, PANEL, { timeout: 5000 });
  await ventStil(side, panelVelgere.bakteppe, "opacity", "1");
  await side.waitForTimeout(250);
}

async function filterApent(okt) {
  const status = await apneMarked(okt);
  await apnePanel(okt);
  const merknad = bredde(okt.vindu) < 640 ? "Telefon: panelet er et ark fra bunnen (dialog)." : "Fra 640 px: panelet er en 440 px bred dialog til høyre.";
  await t.bilde(okt, "marked--filter-apent", { status, velgere: panelVelgere, merknad });
}

async function filterValgt(okt) {
  const status = await apneMarked(okt);
  await apnePanel(okt);
  const chip = `${PANEL} button:text-is("/25 eller lavere")`;
  await trykk(okt, chip);
  await synlig(okt.side, `${PANEL} button[aria-pressed="true"]`);
  await synlig(okt.side, panelValgt.filterknappTeller);
  await iRo(okt.side, `${PANEL} button[aria-pressed="true"]`);
  await t.bilde(okt, "marked--filter-valgt", { status, velgere: { ...panelVelgere, ...panelValgt }, merknad: "Valgt i panelet: Opplag «/25 eller lavere»." });
}

async function side2(okt) {
  const status = await apneMarked(okt, "/marked?side=2");
  await synlig(okt.side, 'nav[aria-label="Sider"] button[aria-current="page"]:text-is("2")');
  await t.lastAlt(okt.side);
  // Sidevelgeren ligger under kortene. Den rulles til midten av vinduet, så det vanlige bildet viser at side 2 er valgt.
  await okt.side.evaluate(() => document.querySelector('nav[aria-label="Sider"]').scrollIntoView({ block: "center", behavior: "instant" }));
  await okt.side.waitForTimeout(250);
  const v = markedVelgere(okt.vindu);
  await bildeMedHel(okt, "marked--side-2", { status, merknad: "Tre annonser på side 2. Vinduet er rullet så sidevelgeren står midt i bildet; toppen av siden vises på bildet av hele siden.",
    velgere: { sidevelger: v.sidevelger, sideAktiv: v.sideAktiv, sideAnnen: v.sideAnnen, sideForrige: v.sideForrige, sideNeste: v.sideNeste, antall: v.antall, kortRamme: "main .group .card-frame", eksempelMerke: v.eksempelMerke } });
}

async function ingenTreff(okt) {
  const status = await apneMarked(okt, "/marked?q=zzzz");
  await synlig(okt.side, '#annonser p:text-is("Ingen annonser passer")');
  await t.bilde(okt, "marked--ingen-treff", { status, velgere: { tomBoks: "#annonser div.rounded-3xl.text-center", tomTittel: "#annonser div.rounded-3xl.text-center p.font-heading", tomTekst: "#annonser div.rounded-3xl.text-center p.text-sm",
    ...(bredde(okt.vindu) >= 768 ? { listetittel: "#annonser h2", sokefelt: "#market-search" } : {}), ...aktiveFiltre } });
}

async function kortMusOver(okt) {
  const status = await apneMarked(okt);
  const k = kort(HAALAND);
  const bilde = await musOver(okt.side, `${k} .card-title`, `${k} .card-frame > div`);
  const tittel = await les(okt.side, `${k} .card-title`, ["textDecorationLine"]);
  await t.bilde(okt, "marked--kort-mus-over", { status, velgere: heltKort("kort", k), merknad: `Musa over kortet til Haaland. Bildet i rammen: ${bilde} Tittelen: text-decoration ${tittel.textDecorationLine}.` });
}

async function hjerteMusOver(okt) {
  const status = await apneMarked(okt);
  const hjerte = `${kort(HAALAND)} > button[aria-pressed]`;
  const endring = await musOver(okt.side, hjerte);
  await t.bilde(okt, "marked--hjerte-mus-over", { status, velgere: { hjerte, hjerteIkon: `${hjerte} svg` }, merknad: `Musa over hjertet. ${endring} Hjertet ligger på kortet, så kortet er også i mus over-tilstand (bildet forstørret, tittelen understreket).` });
}

async function hjerteFokus(okt) {
  const status = await apneMarked(okt);
  // Fokus settes på lenken rett før det første kortet. Tab flytter det så til hjertet med synlig fokusring.
  await okt.side.locator('#annonser a[href="/solgt"]').focus();
  await okt.side.keyboard.press("Tab");
  const hjerte = `${kort(HAALAND)} > button:focus-visible`;
  await synlig(okt.side, hjerte);
  await okt.side.waitForTimeout(250);
  const ring = await les(okt.side, hjerte, ["outlineStyle", "outlineWidth", "outlineColor", "outlineOffset", "borderTopLeftRadius"]);
  const utenFokus = await les(okt.side, `${kort(RONALDINHO)} > button[aria-pressed]`, ["borderTopLeftRadius"]);
  await t.bilde(okt, "marked--hjerte-fokus", { status, velgere: { hjerteFokus: hjerte, hjerteUtenFokus: `${kort(RONALDINHO)} > button[aria-pressed]` },
    merknad: `Tastaturfokus med Tab. Fokusring: ${JSON.stringify(ring)}. Hjørneradius uten fokus: ${utenFokus.borderTopLeftRadius}.` });
}

async function hjerteTrykket(okt) {
  const status = await apneMarked(okt);
  await trykk(okt, `${kort(HAALAND)} > button[aria-pressed]`);
  const hjerte = `${kort(HAALAND)} > button[aria-pressed="true"]`;
  await synlig(okt.side, hjerte);
  await synlig(okt.side, 'header a[href="/favoritter"] span');
  await iRo(okt.side, hjerte);
  const stil = { knapp: await les(okt.side, hjerte, ["color", "backgroundColor", "boxShadow"]), ikon: await les(okt.side, `${hjerte} svg`, ["fill", "stroke"]) };
  await t.bilde(okt, "marked--hjerte-trykket", { status, merknad: `Trykket hjerte (favoritt): ${JSON.stringify(stil)}`,
    velgere: { hjerteTrykket: hjerte, hjerteTrykketIkon: `${hjerte} svg`, hjerteIkkeTrykket: `${kort(RONALDINHO)} > button[aria-pressed="false"]`, favorittTeller: 'header a[href="/favoritter"] span', favorittlenke: 'header a[href="/favoritter"]' } });
}

/** «Varsle meg om nye kort» lagrer søket. Knappen vises bare når et filter eller søk er valgt. Den trykkes ikke (sender til innlogging). */
async function lagreSok(okt) {
  const status = await apneMarked(okt, "/marked?type=Autograf");
  await synlig(okt.side, aktiveFiltre.varsleKnapp);
  await t.bilde(okt, "marked--lagre-sok", { status, velgere: aktiveFiltre, merknad: "Knappen «Varsle meg om nye kort» (lagrer søket) står i raden med aktive filtre." });
}

async function lagreSokMusOver(okt) {
  const status = await apneMarked(okt, "/marked?type=Autograf");
  const knapp = aktiveFiltre.varsleKnapp;
  await synlig(okt.side, knapp);
  const endring = await musOver(okt.side, knapp);
  await t.bilde(okt, "marked--lagre-sok-mus-over", { status, velgere: { varsleKnapp: knapp }, merknad: `Musa over «Varsle meg om nye kort». ${endring}` });
}

const FORSLAG = { sokeskjema: ".markt-sok", sokefelt: "#market-search", forslagsliste: '.markt-sok [role="listbox"]', forslag: '.markt-sok [role="option"]', forslagNavn: '.markt-sok [role="option"] span.font-medium',
  forslagType: '.markt-sok [role="option"] span.text-xs', forslagMarkert: '.markt-sok [role="option"][aria-selected="true"]' };

/** Forslagslisten i søkefeltet i markedet (finnes fra 768 px). `markert`: første forslag valgt med piltasten. */
async function sokForslag(okt, markert) {
  const status = await apneMarked(okt);
  await skriv(okt, "#market-search", "ron");
  await okt.side.waitForFunction(() => document.querySelectorAll('.markt-sok [role="option"]').length === 2, null, { timeout: 15000 });
  const velgere = { ...FORSLAG };
  if (markert) {
    await okt.side.keyboard.press("ArrowDown");
    await synlig(okt.side, FORSLAG.forslagMarkert);
  } else delete velgere.forslagMarkert;
  await okt.side.waitForTimeout(250);
  await t.bilde(okt, markert ? "marked--sok-forslag-markert" : "marked--sok-forslag", { status, velgere, merknad: markert ? "Skrevet «ron», første forslag markert med pil ned." : "Skrevet «ron» i søkefeltet i markedet." });
}

// ---------- Tilstander på søk og solgt (nivå C) ----------

/** Skriver i søkefeltet på /sok. Feltet har ingen forslagsliste; det noteres i merknaden. */
async function sokSkriver(okt) {
  const status = await t.ga(okt.side, "/sok");
  await hydrert(okt.side, "#search-input");
  await skriv(okt, "#search-input", "ron");
  await synlig(okt.side, 'main button[aria-label="Tøm søk"]');
  await okt.side.waitForTimeout(600);
  const lister = await okt.side.locator('[role="listbox"]').count();
  const v = sokVelgere(okt.vindu, "treff");
  await t.bilde(okt, "sok--skriver", { status, velgere: { sokeskjema: v.sokeskjema, sokefelt: v.sokefelt, sokeknapp: v.sokeknapp, tomKnapp: v.tomKnapp, ...(v.bunnmeny ? { bunnmeny: v.bunnmeny } : {}) },
    merknad: `Skrevet «ron» i søkefeltet på /sok. Antall forslagslister på siden: ${lister}. Feltet er et vanlig felt uten forslag.` });
}

/** Søket i toppmenyen (bare med mus) har forslagsliste. Åpnes her fra /sok. */
async function toppsokForslag(okt) {
  const status = await t.ga(okt.side, "/sok");
  await hydrert(okt.side, 'header button[aria-label="Søk"]');
  await trykk(okt, 'header button[aria-label="Søk"]');
  const felt = 'header form[role="search"] input';
  await synlig(okt.side, felt);
  await okt.side.locator(felt).pressSequentially("ron", { delay: 40 });
  await okt.side.waitForFunction(() => document.querySelectorAll('header [role="option"]').length === 2, null, { timeout: 15000 });
  await okt.side.waitForTimeout(250);
  await t.bilde(okt, "sok--toppsok-forslag", { status, merknad: "Søket i toppmenyen åpnet på /sok, skrevet «ron». Forslagslisten hører til toppmenyen, ikke til feltet på siden.",
    velgere: { toppsokSkjema: 'header form[role="search"]', toppsokFelt: felt, toppsokLukk: 'header button[aria-label="Lukk søk"]', forslagsliste: 'header [role="listbox"]', forslag: 'header [role="option"]',
      forslagNavn: 'header [role="option"] span.font-medium', forslagType: 'header [role="option"] span.text-xs' } });
}

/** Et populært søk som er valgt (data-current="true"). Vises bare når søket ikke gir treff. Merknaden sier om chipen faktisk ser annerledes ut. */
async function populaertValgt(okt) {
  const v = { ...sokVelgere(okt.vindu, "uten"), populaerChipValgt: 'main section .flex-wrap button[data-current="true"]' };
  const status = await t.ga(okt.side, "/sok?q=Messi");
  await synlig(okt.side, v.populaerChipValgt);
  await iRo(okt.side, v.populaerChipValgt);
  const STIL = ["color", "backgroundColor", "boxShadow"];
  const valgt = await les(okt.side, v.populaerChipValgt, STIL);
  const annen = await les(okt.side, 'main section .flex-wrap button:not([data-current="true"])', STIL);
  const lik = STIL.every((k) => valgt[k] === annen[k]);
  await t.bilde(okt, "sok--populaert-valgt", { status, velgere: { populaerChipValgt: v.populaerChipValgt, populaerChip: v.populaerChip, h1: v.h1, h1Sokeord: v.h1Sokeord, tomBoks: v.tomBoks },
    merknad: `Søk på «Messi» gir ingen treff lokalt, så chipen «Messi» under Populære søk er merket som valgt (data-current="true"). ${lik ? "Den ser likevel helt lik ut som de andre chipene (samme farge, bakgrunn og skygge)." : `Valgt: ${JSON.stringify(valgt)}; ikke valgt: ${JSON.stringify(annen)}.`}` });
}

async function solgtSokUtenTreff(okt) {
  const status = await t.ga(okt.side, "/solgt");
  await hydrert(okt.side, "#sold-search");
  await skriv(okt, "#sold-search", "zzzz");
  await synlig(okt.side, 'main p:text-is("Ingen solgte kort passer søket")');
  const v = solgtVelgere(okt.vindu);
  await t.bilde(okt, "solgt--sok-uten-treff", { status, velgere: { sokeskjema: v.sokeskjema, sokefelt: v.sokefelt, tomBoks: v.tomBoks, tomTittel: v.tomTittel, tomTekst: v.tomTekst }, merknad: "Skrevet «zzzz» i søkefeltet i prisarkivet." });
}

// ---------- Kjøring ----------

(async () => {
  // Nivå A i alle ti vinduer, nivå B i fire av dem
  for (const vindu of ALLE) {
    await steg("marked", vindu, marked);
    await steg("sok", vindu, sok);
    if (FIRE.includes(vindu)) {
      await steg("sekundare", vindu, sekundare);
      await steg("favoritter--fylt", vindu, favoritterFylt);
    }
  }
  // Nivå C: hver tilstand i sin egen økt, bare i vinduene der tilstanden finnes
  const tilstander = [
    ["marked--chip-valgt", TRE, chipValgt],
    ["marked--filter-apent", TRE, filterApent],
    ["marked--filter-valgt", TRE, filterValgt],
    ["marked--side-2", TRE, side2],
    ["marked--ingen-treff", TRE, ingenTreff],
    ["marked--kort-mus-over", PC(TRE), kortMusOver],
    ["marked--hjerte-mus-over", PC(TRE), hjerteMusOver],
    ["marked--hjerte-fokus", TRE, hjerteFokus],
    ["marked--hjerte-trykket", TRE, hjerteTrykket],
    ["marked--lagre-sok", TRE, lagreSok],
    ["marked--lagre-sok-mus-over", PC(TRE), lagreSokMusOver],
    ["marked--sok-forslag", MD(TRE), (okt) => sokForslag(okt, false)],
    ["marked--sok-forslag-markert", MD(TRE), (okt) => sokForslag(okt, true)],
    ["sok--skriver", TRE, sokSkriver],
    ["sok--toppsok-forslag", TOPPSOK(TRE), toppsokForslag],
    ["sok--populaert-valgt", TRE, populaertValgt],
    ["solgt--sok-uten-treff", TRE, solgtSokUtenTreff],
  ];
  for (const [navn, vinduer, lag] of tilstander) for (const vindu of vinduer) await steg(navn, vindu, lag);

  await t.ferdig();
  if (antallFeil) {
    console.log(`FEIL i ${antallFeil} steg`);
    process.exitCode = 1;
  }
})().catch((e) => {
  console.log("FEIL", String(e.message).split("\n").slice(0, 3).join(" | "));
  process.exit(1);
});
