/* eslint-disable @typescript-eslint/no-require-imports */
// Før-bilder og målinger av annonsesiden (/annonse/<adresse>):
// de seks testannonsene (Toppannonse, Fremhevet, Topp av listen, selger uten Vipps-merke, Solgt, langt navn og gradert) og én eksempelannonse,
// og tilstandene: galleriet i fullskjerm (og zoomet), kontaktkortet utlogget, mus over og tastaturfokus på hovedknappen, hjerte trykket,
// «Lenke kopiert», den faste linjen nederst på telefon og nettbrett, rapporter-skjemaet (åpent, felt i fokus, valideringsfeil)
// og en annonseadresse som ikke finnes.
//
//   UT=<mappe å lagre i> node docs/design-system/baseline/annonse.js
const fs = require("fs");
const path = require("path");
const { start, UT, VINDUER, ALLE, FEM, FIRE, TRE } = require("./felles.js");

const GRUPPE = "annonse";
const BILDER = path.join(UT, "bilder", GRUPPE);
// Start alltid med tom bildemappe, så en ny kjøring ikke blander gamle og nye bilder
fs.rmSync(BILDER, { recursive: true, force: true });
const t = start(GRUPPE);

// ---------- Annonsene ----------

// Hva som skal finnes på hver annonse. Styrer hvilke elementer som måles, så en måling som er null betyr at noe mangler.
const HAALAND = { navn: "annonse", slug: "erling-braut-haaland-topps-museum-ucc-mar-eh-xxa13", hva: "Toppannonse", loft: "Toppannonse", vipps: true, visninger: true };
const ANDRE = [
  { navn: "annonse-fremhevet", slug: "ronaldinho-topps-chrome-ucc-autograf-0125", hva: "Fremhevet", loft: "Fremhevet", vipps: true, visninger: true, beskrivelse: true },
  { navn: "annonse-topp-av-listen", slug: "ronaldo-topps-chrome-sapphire-cla-r9-5sh1w", hva: "Topp av listen", loft: "Topp av listen", vipps: true, visninger: true },
  { navn: "annonse-uten-vipps", slug: "zinedine-zidane-topps-los-blancos-pp-zz-mfy0d", hva: "vanlig annonse, selgeren er ikke Vipps-verifisert" },
  { navn: "annonse-solgt", slug: "divine-mukasa-topps-inception-1-5-nk1py", hva: "Solgt", solgt: true },
  { navn: "annonse-langt-navn-gradert", slug: "bastian-schweinsteiger-topps-museum-ucc-42-50-x6ce0", hva: "langt navn, gradert PSA 10", vipps: true, visninger: true, gradert: true },
];
// Eksempelannonsen finnes på /marked når skriptet starter (første kort med merket «Eksempelannonse»).
// Om den har Vipps-merke og visninger, leses av kortet der.
const EKSEMPEL = { navn: "annonse-eksempel", slug: null, hva: "Eksempelannonse", eksempel: true };

const sti = (a) => `/annonse/${a.slug}`;
const bredde = (vindu) => VINDUER[vindu].viewport.width;
const beroring = (vindu) => Boolean(VINDUER[vindu].hasTouch);
const PC = (vinduer) => vinduer.filter((v) => !beroring(v));
const SMAL = (vinduer) => vinduer.filter((v) => bredde(v) < 1024); // den faste linjen nederst finnes under 1024 px

// ---------- Steg ----------

let antallFeil = 0;
const feil = (hvor, hva) => { antallFeil += 1; console.log(`FEIL ${hvor}: ${hva}`); };

/**
 * Kjører ett steg i et nytt vindu. Feil meldes med «FEIL», og resten av skriptet går videre.
 * Ingenting skal sendes til nettsiden herfra: alt annet enn lesing (GET) mot /api stoppes i nettleseren og meldes som feil.
 */
async function steg(navn, vindu, jobb, valg) {
  const okt = await t.apne(vindu, valg);
  const stoppet = [];
  await okt.side.context().route("**/api/**", (rute) => {
    if (rute.request().method() === "GET") return rute.continue();
    stoppet.push(`${rute.request().method()} ${new URL(rute.request().url()).pathname}`);
    return rute.abort();
  });
  try {
    await jobb(okt);
    await kreverBeroring(okt);
    if (stoppet.length) throw new Error("siden prøvde å sende data: " + stoppet.join(", "));
  } catch (e) {
    feil(`${navn}--${vindu}`, String(e.message).split("\n").slice(0, 2).join(" | "));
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

/** Venter til det som synes i vinduet er ferdig: bildene er hentet og pakket ut, og overganger og animasjoner er ferdige. */
async function rolig(side) {
  await side.evaluate(async () => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    const iVindu = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
    const lastet = (b) => (b.complete ? b.decode().catch(() => {}) : new Promise((r) => { b.addEventListener("load", r, { once: true }); b.addEventListener("error", r, { once: true }); }));
    await Promise.race([Promise.all([...document.images].filter(iVindu).map(lastet)), pause(5000)]);
    const ferdige = document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}));
    await Promise.race([Promise.all(ferdige), pause(2500)]);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await side.waitForTimeout(200);
}

/** Leser beregnet stil som felles.js ikke måler (translate, transform, outline-offset …). Brukes i merknaden på raden. */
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

/** Trykker Tab til elementet «velger» har fokus. Tab gir synlig fokusring (:focus-visible). Returnerer antall trykk. */
async function tabTil(side, velger, maks = 60) {
  for (let i = 0; i < maks; i++) {
    await side.keyboard.press("Tab");
    const der = await side.evaluate((v) => Boolean(document.activeElement && document.activeElement.matches(v) && document.activeElement.matches(":focus-visible")), velger);
    if (der) return i + 1;
  }
  throw new Error("Tab nådde ikke " + velger);
}

/** Ruller så elementet står midt i vinduet, uten glidende rulling. */
const midtstill = (side, velger) =>
  side.evaluate((v) => new Promise((r) => { document.querySelector(v).scrollIntoView({ block: "center", behavior: "instant" }); requestAnimationFrame(() => requestAnimationFrame(r)); }), velger);

// ---------- Velgere ----------

const GALLERI = ".lg\\:sticky"; // venstre kolonne: bildet med merkene oppå
const BILDEKNAPP = 'button[aria-label="Vis bildet i full størrelse"]';
const KORT = "#kontakt"; // kontaktkortet
const HOVEDKNAPP = `${KORT} a[href^="/auth/login"]`; // utlogget er hovedknappen en lenke til innlogging
const HANDLINGER = `${KORT} > div:last-child`; // raden med Lagre, Del og Rapporter
const FAVORITT = `${HANDLINGER} button[aria-pressed]`;
const DEL = `${HANDLINGER} > button:not([aria-pressed])`;
const RAPPORTER = `${HANDLINGER} a[href^="/kontakt?rapport="]`;
const LINJE = `${KORT} + div.fixed`; // den faste linjen nederst (under 1024 px, bare aktive annonser som ikke er eksempler)
const FLERE = "main section:has(.group)"; // «Du vil kanskje også like»
const FULLSKJERM = ".galleri-fs";

const felles = {
  toppmeny: "header.sticky",
  logo: 'header a[aria-label^="HOBBYSTRADA"]',
  favorittlenke: 'header a[href="/favoritter"]',
  bunntekst: "footer",
};

/** Brødsmulene: under 640 px bare «Tilbake», fra 640 px Forsiden > Markedet > spilleren. */
const brodsmuler = (vindu) => ({
  brodsmuler: 'nav[aria-label="Brødsmuler"]',
  ...(bredde(vindu) < 640
    ? { tilbake: 'nav[aria-label="Brødsmuler"] a.tap-sm', tilbakeIkon: 'nav[aria-label="Brødsmuler"] a.tap-sm svg' }
    : { brodsmuleLenke: 'nav[aria-label="Brødsmuler"] a[href="/"]', brodsmuleMarked: 'nav[aria-label="Brødsmuler"] a[href="/marked"]:not(.tap-sm)',
        brodsmuleSkille: 'nav[aria-label="Brødsmuler"] > svg', brodsmuleAktiv: 'nav[aria-label="Brødsmuler"] span.truncate' }),
});

/** Bildet og merkene oppå det. */
const galleri = (a) => ({
  galleri: `${GALLERI} .rounded-3xl`,
  kortramme: `${GALLERI} .rounded-\\[18px\\]`,
  bildeknapp: BILDEKNAPP,
  bilde: `${BILDEKNAPP} img`,
  zoomikon: `${BILDEKNAPP} > span`, // fra 640 px er den gjennomsiktig til musa holdes over bildet
  bildetekst: `${GALLERI} p.text-center`,
  ...(a.loft ? { merkeAnnonseloft: `${GALLERI} span[title="${a.loft}"]` } : {}),
  ...(a.solgt ? { merkeSolgt: `${GALLERI} span.bg-slate-700` } : {}),
  ...(a.eksempel ? { merkeEksempel: `${GALLERI} .eks-merke`, merkeEksempelIkon: `${GALLERI} .eks-ikon` } : {}),
  ...(a.gradert ? { merkeGradering: `${GALLERI} span.backdrop-blur`, merkeGraderingIkon: `${GALLERI} span.backdrop-blur svg` } : {}),
});

/** Typemerker, navn og sett over kontaktkortet. */
const tittel = {
  typemerke: "main div:has(+ h1) > span",
  h1: "main h1",
  undertittel: "main h1 + p",
  undertittelKlubb: "main h1 + p > span",
};

/** Kontaktkortet: pris, selger, hovedknapp og raden med Lagre, Del og Rapporter. */
const kontaktkort = (a) => {
  const selger = `${KORT} .bg-slate-50`;
  const fakta = `${selger} .text-slate-500`;
  return {
    kontaktkort: KORT,
    prisEtikett: `${KORT} > div:first-child p`,
    pris: `${KORT} > div:first-child span.font-heading`,
    ...(a.solgt
      ? { solgtMerkeIKortet: `${KORT} > div:first-child span.rounded-full`, solgtMerkePrikk: `${KORT} > div:first-child span.rounded-full > span` }
      : { selgerboks: selger, selgerAvatar: `${selger} > span.rounded-full`, selgerEtikett: `${selger} p.text-xs`, selgernavn: `${KORT} a[href^="/selger/"]`,
          selgerSted: `${fakta} > span:nth-child(1)`, selgerStedIkon: `${fakta} > span:nth-child(1) svg`, selgerTid: `${fakta} > span:nth-child(2)` }),
    ...(a.vipps ? { vippsMerke: `${KORT} [title^="Selgeren har bekreftet"]`, vippsMerkeIkon: `${KORT} [title^="Selgeren har bekreftet"] svg` } : {}),
    ...(a.visninger ? { selgerVisninger: `${fakta} > span:nth-child(3)` } : {}),
    ...(!a.solgt && !a.eksempel ? { privatSelger: `${selger} p.mt-1\\.5`, privatSelgerFet: `${selger} p.mt-1\\.5 strong`, lesMer: `${KORT} a[href^="/vilkar"]`, hovedknapp: HOVEDKNAPP, hovedknappIkon: `${HOVEDKNAPP} svg` } : {}),
    ...(a.eksempel ? { ikkeTilSalgs: `${KORT} p[aria-disabled="true"]` } : {}),
    handlingsrad: HANDLINGER,
    favoritt: FAVORITT,
    favorittIkon: `${FAVORITT} svg`,
    del: DEL,
    delIkon: `${DEL} svg`,
    rapporter: RAPPORTER,
    rapporterIkon: `${RAPPORTER} svg`,
  };
};

/** Boksen under kontaktkortet: «Handle trygt», eller den mørke boksen på eksempelannonser. */
const underKortet = (a) => {
  const boks = `${KORT} ~ div.rounded-3xl`;
  return a.eksempel
    ? { eksempelboks: boks, eksempelboksTittel: `${boks} p.font-semibold`, eksempelboksTekst: `${boks} p.leading-relaxed` }
    : { tryggboks: boks, tryggTittel: `${boks} p.font-semibold`, tryggIkon: `${boks} p.font-semibold svg`, tryggTekst: `${boks} p.leading-relaxed`, tryggPunkt: `${boks} li`, tryggPunktIkon: `${boks} li svg` };
};

/** Beskrivelsen (bare annonser der selgeren har skrevet en) og faktalisten «Kortdata». Hver rad i listen måles; `rader` er antallet på denne annonsen. */
const beskrivelseOgFakta = (a, rader) => {
  const ut = {
    ...(a.beskrivelse ? { beskrivelseTittel: "main section:has(> div.space-y-3) h2", beskrivelseTekst: "main section:has(> div.space-y-3) p" } : {}),
    faktaTittel: "main section:has(> dl) h2",
    faktaliste: "main dl",
  };
  for (let i = 1; i <= rader; i++) {
    ut[`fakta${i}`] = `main dl > div:nth-child(${i})`;
    ut[`fakta${i}Etikett`] = `main dl > div:nth-child(${i}) dt`;
    ut[`fakta${i}Verdi`] = `main dl > div:nth-child(${i}) dd`;
  }
  return ut;
};

/** «Du vil kanskje også like»: fire annonsekort. Det første måles helt; av de andre måles ramme, tittel og pris. */
const flereAnnonser = (merker) => {
  const kort = (i) => `${FLERE} .grid > .group:nth-child(${i})`;
  const ut = {
    flere: FLERE,
    flereTittel: `${FLERE} h2`,
    flereSeAlle: `${FLERE} a[href="/marked"]`,
    flereKort1Bilde: `${kort(1)} .card-frame img`,
    flereKort1Hjerte: `${kort(1)} > button[aria-pressed]`,
    flereKort1HjerteIkon: `${kort(1)} > button[aria-pressed] svg`,
    flereKort1Meta: `${kort(1)} .card-meta`,
    flereKort1Tid: `${kort(1)} .card-time`,
  };
  for (let i = 1; i <= 4; i++) {
    ut[`flereKort${i}`] = kort(i);
    ut[`flereKort${i}Ramme`] = `${kort(i)} .card-frame`;
    ut[`flereKort${i}Tittel`] = `${kort(i)} .card-title`;
    ut[`flereKort${i}Pris`] = `${kort(i)} .card-pris > span:first-child`;
  }
  // Hvilke merker de fire kortene har, kommer an på hvilke annonser som ligner; bare de som finnes, måles
  if (merker.loft) Object.assign(ut, { flereMerkeAnnonseloft: `${FLERE} .merke-rad span[title]:not(.eks-merke)` });
  if (merker.eksempel) Object.assign(ut, { flereMerkeEksempel: `${FLERE} .eks-merke` });
  if (merker.vipps) Object.assign(ut, { flereVippsMerke: `${FLERE} .card-meta [title^="Selgeren har bekreftet"]` });
  return ut;
};

/** Den faste linjen nederst: navn, pris og knapp. Finnes under 1024 px på aktive annonser som ikke er eksempler. */
const fastLinje = (vindu, a) =>
  bredde(vindu) < 1024 && !a.solgt && !a.eksempel ? { fastLinje: LINJE, fastLinjeNavn: `${LINJE} p`, fastLinjePris: `${LINJE} span.font-heading`, fastLinjeKnapp: `${LINJE} button`, fastLinjeKnappIkon: `${LINJE} button svg` } : {};

/** Alt på annonsesiden. Leser først av siden hvor mange rader faktalisten har og hvilke merker «flere annonser»-kortene har. */
async function annonseVelgere(okt, a) {
  const { rader, merker } = await okt.side.evaluate((FLERE) => ({
    rader: document.querySelectorAll("main dl > div").length,
    merker: { loft: Boolean(document.querySelector(`${FLERE} .merke-rad span[title]:not(.eks-merke)`)), eksempel: Boolean(document.querySelector(`${FLERE} .eks-merke`)),
      vipps: Boolean(document.querySelector(`${FLERE} .card-meta [title^="Selgeren har bekreftet"]`)) },
  }), FLERE);
  return { ...felles, ...brodsmuler(okt.vindu), ...galleri(a), ...tittel, ...kontaktkort(a), ...underKortet(a), ...beskrivelseOgFakta(a, rader), ...flereAnnonser(merker), ...fastLinje(okt.vindu, a) };
}

const fullskjermVelgere = {
  fullskjerm: FULLSKJERM,
  fullskjermTeller: `${FULLSKJERM} p.font-mono-data`,
  fullskjermLukk: `${FULLSKJERM} button[aria-label="Lukk"]`,
  fullskjermLukkIkon: `${FULLSKJERM} button[aria-label="Lukk"] svg`,
  fullskjermBilde: `${FULLSKJERM} .galleri-bilde`,
  fullskjermHjelpetekst: `${FULLSKJERM} > p`,
};

/** /kontakt?rapport=<adresse>: rapporter-skjemaet. Utlogget har det et valgfritt e-postfelt. */
const rapportVelgere = (vindu) => ({
  ...felles,
  // Annonsesiden har ikke bunnmeny (den har sin egen faste linje), men kontaktsiden har den på berøringsskjerm under 1024 px
  ...(beroring(vindu) && bredde(vindu) < 1024 ? { bunnmeny: ".bunnmeny", bunnmenyLenke: ".bunnmeny a" } : {}),
  etikett: "main .eyebrow",
  h1: "main h1",
  ingress: "main h1 + p",
  skjema: "main form",
  infoboks: "main form > div:first-child",
  infoboksIkon: "main form > div:first-child svg",
  infoboksLenke: 'main form a[href^="/annonse/"]',
  grunnEtikett: 'main label[for="report-reason"]',
  grunn: "#report-reason",
  beskrivelseEtikett: 'main label[for="report-details"]',
  beskrivelse: "#report-details",
  epostEtikett: 'main label[for="report-email"]',
  epost: "#report-email",
  sendknapp: 'main form button[type="submit"]',
  firmaboks: "main aside > div:first-child",
  firmaTittel: "main aside > div:first-child h2",
  firmaLenke: 'main aside a[href^="mailto:"]',
  snarveier: "main aside > div:last-child",
  snarvei: "main aside ul a",
});

const finnesIkkeVelgere = {
  ...felles,
  kode: "main p.font-mono-data",
  h1: "main h1",
  tekst: "main h1 + p",
  knapp: 'main a[href="/marked"]',
  lenke: 'main a[href="/"]',
};

// ---------- Kontroller som skal med i merknaden ----------

/** Har kontaktkortet gullramme? Ser etter gullfargene (--accent og #cfa653) i beregnet skygge, kant og omriss. */
const kontaktkortRamme = (side) =>
  side.evaluate((KORT) => {
    const e = document.querySelector(KORT);
    const s = getComputedStyle(e);
    const GULL = ["208, 158, 57", "207, 166, 83"];
    const gull = GULL.some((g) => s.boxShadow.includes(g) || (parseFloat(s.borderTopWidth) > 0 && s.borderTopColor.includes(g)) || (s.outlineStyle !== "none" && s.outlineColor.includes(g)));
    return `Kontaktkortet: data-featured=${e.dataset.featured ?? "ikke satt"}; gullramme i beregnet stil: ${gull ? "ja" : "nei"}; box-shadow: ${s.boxShadow}; kant: ${s.borderTopWidth} ${s.borderTopStyle}; omriss: ${s.outlineStyle}.`;
  }, KORT);

/** Er den faste linjen nederst framme? Den vises når kontaktkortet er ute av vinduet. */
const linjeStatus = (side) =>
  side.evaluate((LINJE) => {
    const e = document.querySelector(LINJE);
    if (!e || getComputedStyle(e).display === "none") return "";
    return e.dataset.open === "true" ? " Den faste linjen nederst er framme, fordi kontaktkortet er utenfor vinduet." : " Den faste linjen nederst er skjult (skjøvet ut under vinduet), fordi kontaktkortet synes i vinduet.";
  }, LINJE);

/** Venter til den faste linjen står stille: helt framme, eller helt skjøvet ut under vinduet. */
async function linjeIRo(side) {
  await side.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await side.waitForTimeout(120); // IntersectionObserver melder fra etter neste tegning
  await side.waitForFunction((LINJE) => {
    const e = document.querySelector(LINJE);
    if (!e || getComputedStyle(e).display === "none") return true;
    const r = e.getBoundingClientRect();
    return e.dataset.open === "true" ? Math.abs(r.bottom - innerHeight) < 0.5 : r.top >= innerHeight - 0.5;
  }, LINJE, { timeout: 5000 });
}

// ---------- Bilde og bilde av hele siden ----------

/** Stopper hvis berøringsemuleringen er slått av (se stripebilde). Da ville bilder og målinger vært av oppsettet for mus. */
async function kreverBeroring(okt) {
  if (!beroring(okt.vindu)) return;
  const grov = await okt.side.evaluate(() => matchMedia("(pointer: coarse)").matches);
  if (!grov) throw new Error("berøringsemuleringen er slått av; bildet er av oppsettet for mus");
}

/** Som bilde() i felles.js, men sier fra om målinger som er null: da traff ikke velgeren, eller elementet mangler. */
async function bilde(okt, navn, valg = {}) {
  const rad = await t.bilde(okt, navn, valg);
  const tomme = Object.entries(rad.maal).filter(([, m]) => m === null).map(([k]) => k);
  if (tomme.length) feil(`${navn}--${okt.vindu}`, "målinger som er null: " + tomme.join(", "));
  return rad;
}

/**
 * Bilde av hele siden i berøringsvinduer. Playwrights «fullPage» slår av berøringsemuleringen i Chromium (pointer: coarse blir
 * pointer: fine) til neste sidelasting, og siden bytter da til oppsettet for mus. Her rulles siden ett vindu om gangen, hvert vindu
 * klippes mellom toppmenyen og den faste linjen nederst, og stripene settes sammen på et lerret i en tom fane.
 * Toppmenyen kommer med i første stripe. Den faste linjen kommer med i siste stripe hvis den er framme der (det er den når
 * kontaktkortet er rullet ut av vinduet), altså slik bunnen av siden faktisk ser ut.
 */
async function stripebilde(okt, fil) {
  const { side } = okt;
  const m = await side.evaluate((LINJE) => {
    const hoyde = (v) => { const e = document.querySelector(v); return e && getComputedStyle(e).display !== "none" ? e.getBoundingClientRect().height : 0; };
    const topp = hoyde("header.sticky"), bunn = Math.max(hoyde(LINJE), hoyde(".bunnmeny"));
    // Toppmenyen kaster skygge nedover, så det klippes 24 px utenfor
    return { b: innerWidth, h: innerHeight, hoyde: document.documentElement.scrollHeight, dpr: devicePixelRatio, rull: scrollY, topp: topp ? Math.ceil(topp) + 24 : 0, bunn: bunn ? Math.ceil(bunn) + 24 : 0 };
  }, LINJE);
  if (m.hoyde * m.dpr > 16384) throw new Error(`siden er ${m.hoyde} px høy; lerretet tåler ikke mer enn ${Math.floor(16384 / m.dpr)} px`);
  const maksRull = Math.max(0, m.hoyde - m.h);
  const lerret = await side.context().newPage();
  await lerret.evaluate(({ b, h }) => { const c = document.createElement("canvas"); c.width = b; c.height = h; window.lerret = c; }, { b: Math.round(m.b * m.dpr), h: Math.round(m.hoyde * m.dpr) });
  let dekket = 0;
  while (dekket < m.hoyde) {
    const rull = Math.max(0, Math.min(maksRull, dekket === 0 ? 0 : dekket - m.topp));
    const y0 = dekket - rull;
    const y1 = Math.min(rull >= maksRull ? m.h : m.h - m.bunn, m.hoyde - rull);
    await side.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), rull);
    await linjeIRo(side);
    await rolig(side);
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
  fs.writeFileSync(path.join(BILDER, fil), Buffer.from(jpeg, "base64"));
  await side.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), m.rull);
  await linjeIRo(side);
}

/** Vanlig bilde og bilde av hele siden. Med mus brukes «fullPage» fra felles.js; i berøringsvinduer settes hele siden sammen av striper. */
async function bildeMedHel(okt, navn, valg) {
  if (!beroring(okt.vindu)) return bilde(okt, navn, { ...valg, hel: true });
  await kreverBeroring(okt);
  const rad = await bilde(okt, navn, { ...valg, hel: false });
  await stripebilde(okt, `${navn}--${okt.vindu}--hel.jpg`);
  rad.hel = true;
  rad.merknad = [rad.merknad, "Hele siden er satt sammen av striper, så berøringsoppsettet beholdes."].filter(Boolean).join(" ");
  return rad;
}

// ---------- Sidebilder (nivå A og B) ----------

/** Åpner en annonse og venter til bildet er der og React har tatt over. Returnerer HTTP-status. */
async function apneAnnonse(okt, a) {
  const status = await t.ga(okt.side, sti(a));
  await synlig(okt.side, `${BILDEKNAPP} img`);
  await hydrert(okt.side, BILDEKNAPP);
  await hydrert(okt.side, FAVORITT);
  await linjeIRo(okt.side);
  await rolig(okt.side);
  return status;
}

/** Annonsesiden: vanlig bilde, og bilde av hele siden når `hel` er satt. */
async function annonseside(okt, a, hel) {
  const { side } = okt;
  const status = await apneAnnonse(okt, a);
  if (hel) {
    await t.lastAlt(side);
    await linjeIRo(side);
    await rolig(side);
  }
  const valg = { status, velgere: await annonseVelgere(okt, a), merknad: `${a.hva}. ${await kontaktkortRamme(side)}${await linjeStatus(side)}` };
  return hel ? bildeMedHel(okt, a.navn, valg) : bilde(okt, a.navn, valg);
}

// ---------- Tilstander (nivå C), alle på Toppannonse-annonsen ----------

/** Galleriet i fullskjerm, og zoomet inn etter ett trykk på bildet. Testannonsene har ett bilde hver, så piler og miniatyrer finnes ikke. */
async function galleriApent(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  await trykk(okt, BILDEKNAPP);
  await synlig(side, FULLSKJERM);
  await side.waitForFunction((v) => { const b = document.querySelector(v); return Boolean(b) && b.complete && b.naturalWidth > 0; }, `${FULLSKJERM} .galleri-bilde`, { timeout: 15000 });
  await rolig(side);
  const laast = await side.evaluate(() => document.body.style.overflow);
  await bilde(okt, "annonse--galleri-apent", { velgere: fullskjermVelgere, merknad: `Åpnet ved å trykke på bildet. Ligger over toppmenyen; body har overflow: ${laast}. Annonsen har ett bilde, så piler for forrige/neste og miniatyrer finnes ikke lokalt.` });

  await trykk(okt, `${FULLSKJERM} .galleri-bilde`);
  await side.waitForFunction((v) => getComputedStyle(document.querySelector(v)).transform.startsWith("matrix(2.5"), `${FULLSKJERM} .galleri-bilde`, { timeout: 5000 });
  await rolig(side);
  const zoom = await les(side, `${FULLSKJERM} .galleri-bilde`, ["transform", "transformOrigin", "cursor"]);
  await bilde(okt, "annonse--galleri-zoomet", { velgere: fullskjermVelgere, merknad: `Ett trykk midt på bildet i fullskjerm zoomer 2,5 ganger. transform: ${zoom.transform}; cursor: ${zoom.cursor}.` });
}

/** Mus over bildet (pc): zoom-ikonet nede i hjørnet kommer fram. */
async function bildeMusOver(okt) {
  await apneAnnonse(okt, HAALAND);
  const endring = await musOver(okt.side, BILDEKNAPP, `${BILDEKNAPP} > span`);
  await bilde(okt, "annonse--bilde-mus-over", { velgere: galleri(HAALAND), merknad: `Mus over bildet; målt på zoom-ikonet. ${endring}` });
}

/** Kontaktkortet slik det er utlogget: hovedknappen er en lenke til innlogging. Faner og felt finnes bare innlogget. */
async function kontaktkortUtlogget(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  await midtstill(side, KORT);
  await linjeIRo(side);
  await rolig(side);
  const faner = await side.locator(`${KORT} [role="tablist"], ${KORT} form, ${KORT} textarea, ${KORT} input`).count();
  const href = await side.locator(HOVEDKNAPP).getAttribute("href");
  await bilde(okt, "annonse--kontaktkort-utlogget", { velgere: kontaktkort(HAALAND),
    merknad: `Utlogget: hovedknappen er en lenke til ${href}. Fanene «Still et spørsmål» / «Gi bud» og meldingsfeltet tegnes bare for innloggede brukere (elementer av typen tablist, form, textarea og input i kortet nå: ${faner}).` });
}

/** Mus over hovedknappen (pc). */
async function hovedknappMusOver(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  await midtstill(side, KORT);
  const endring = await musOver(side, HOVEDKNAPP);
  await bilde(okt, "annonse--hovedknapp-mus-over", { velgere: { kontaktkort: KORT, hovedknapp: HOVEDKNAPP, hovedknappIkon: `${HOVEDKNAPP} svg` }, merknad: endring });
}

/** Tastaturfokus på hovedknappen, nådd med Tab fra toppen av siden. */
async function hovedknappFokus(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  const trykkTab = await tabTil(side, HOVEDKNAPP);
  await linjeIRo(side);
  await rolig(side);
  const ring = await les(side, HOVEDKNAPP, ["outlineStyle", "outlineWidth", "outlineColor", "outlineOffset", "borderTopLeftRadius"]);
  await bilde(okt, "annonse--hovedknapp-fokus", { velgere: { kontaktkort: KORT, hovedknapp: HOVEDKNAPP },
    merknad: `Fokus nådd med ${trykkTab} trykk på Tab fra toppen av siden. Fokusring: ${ring.outlineStyle} ${ring.outlineWidth} ${ring.outlineColor}, outline-offset ${ring.outlineOffset}, radius ${ring.borderTopLeftRadius}.` });
}

/** Hjertet («Lagre») trykket: knappen blir «Lagret» med fylt hjerte, og telleren ved hjertet i toppmenyen kommer fram. */
async function hjerteTrykket(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  await midtstill(side, HANDLINGER);
  await trykk(okt, FAVORITT);
  await synlig(side, `${HANDLINGER} button[aria-pressed="true"]`);
  await synlig(side, 'header a[href="/favoritter"] span');
  await linjeIRo(side);
  await rolig(side);
  const fyll = await les(side, `${FAVORITT} svg`, ["fill"]);
  await bilde(okt, "annonse--hjerte-trykket", { velgere: { handlingsrad: HANDLINGER, favoritt: FAVORITT, favorittIkon: `${FAVORITT} svg`, favorittlenke: 'header a[href="/favoritter"]', favorittTeller: 'header a[href="/favoritter"] span' },
    merknad: `Trykket på «Lagre». Favoritten lagres i nettleseren (localStorage), ikke på tjeneren. Hjertet har fill: ${fyll.fill}.` });
}

/** Mus over «Lagre» (pc). «Del» og «Rapporter» har samme stil. */
async function lagreMusOver(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  await midtstill(side, HANDLINGER);
  const endring = await musOver(side, FAVORITT);
  await bilde(okt, "annonse--lagre-mus-over", { velgere: { handlingsrad: HANDLINGER, favoritt: FAVORITT, del: DEL, rapporter: RAPPORTER }, merknad: `Mus over «Lagre». ${endring}` });
}

/**
 * «Del» trykket: der nettleseren ikke har innebygd deling (navigator.share), kopieres adressen, og knappen viser «Lenke kopiert» i to sekunder.
 * Vinduet åpnes med lov til å skrive til utklippstavlen. På ekte telefoner åpnes i stedet telefonens egen delemeny, som ikke kan tas bilde av.
 */
async function delKopiert(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  await midtstill(side, HANDLINGER);
  await linjeIRo(side);
  await rolig(side);
  const innebygd = await side.evaluate(() => typeof navigator.share === "function");
  await trykk(okt, DEL);
  await side.waitForFunction((v) => document.querySelector(v).innerText.includes("Lenke kopiert"), DEL, { timeout: 4000 });
  const rad = await bilde(okt, "annonse--del-kopiert", { velgere: { handlingsrad: HANDLINGER, del: DEL, delIkon: `${DEL} svg` },
    merknad: `Trykket på «Del». navigator.share finnes her: ${innebygd ? "ja" : "nei"}, så adressen kopieres og teksten byttes til «Lenke kopiert» i to sekunder. Stilen er lik «Del»; bare teksten endres.` });
  if (rad.maal.del?.tekst !== "Lenke kopiert") throw new Error("«Lenke kopiert» var borte før målingen ble tatt");
}

/** Den faste linjen nederst (under 1024 px): kommer fram når kontaktkortet er rullet ut av vinduet. */
async function fastLinjeFramme(okt) {
  const { side } = okt;
  await apneAnnonse(okt, HAALAND);
  // Ruller til like under kontaktkortet, så hele kortet er over vinduet
  await side.evaluate((KORT) => scrollTo({ top: Math.ceil(document.querySelector(KORT).getBoundingClientRect().bottom + scrollY) + 24, behavior: "instant" }), KORT);
  await synlig(side, `${LINJE}[data-open="true"]`);
  await linjeIRo(side);
  await rolig(side);
  const stil = await les(side, LINJE, ["position", "translate", "backdropFilter", "zIndex"]);
  await bilde(okt, "annonse--fast-linje", { velgere: fastLinje(okt.vindu, HAALAND),
    merknad: `Rullet til like under kontaktkortet. position: ${stil.position}; translate: ${stil.translate}; backdrop-filter: ${stil.backdropFilter}; z-index: ${stil.zIndex}. Utlogget står det «Logg inn for å kontakte» på knappen.` });
}

/** Rapporter-skjemaet (/kontakt?rapport=<adresse>), slik lenken «Rapporter» i kontaktkortet åpner det. */
async function rapporter(okt) {
  const { side } = okt;
  const adresse = `/kontakt?rapport=${HAALAND.slug}`;
  await apneAnnonse(okt, HAALAND);
  const lenke = await side.locator(RAPPORTER).getAttribute("href");
  if (lenke !== adresse) throw new Error(`«Rapporter» peker til ${lenke}, ventet ${adresse}`);

  const status = await t.ga(side, adresse);
  await synlig(side, "#report-reason");
  await hydrert(side, "main form");
  await rolig(side);
  const velgere = rapportVelgere(okt.vindu);
  await bilde(okt, "annonse--rapporter-apent", { status, velgere, merknad: "Åpnes med lenken «Rapporter» i kontaktkortet. Utlogget har skjemaet et valgfritt e-postfelt." });

  // Felt i fokus: trykk i tekstfeltet
  await trykk(okt, "#report-details");
  await side.waitForFunction(() => document.activeElement?.id === "report-details", null, { timeout: 4000 });
  await rolig(side);
  const fokus = await les(side, "#report-details", ["borderTopColor", "boxShadow", "outlineStyle"]);
  await bilde(okt, "annonse--rapporter-felt-fokus", { velgere, merknad: `Tekstfeltet «Beskriv kort» i fokus etter trykk. border-color: ${fokus.borderTopColor}; box-shadow: ${fokus.boxShadow}; outline: ${fokus.outlineStyle}.` });
}

/**
 * Venter til nettleseren har stoppet innsendingen og satt fokus i feltet. Gir teksten i nettleserens boble, og sier fra hvis
 * feltet havnet bak toppmenyen (nettleseren ruller feltet helt opp i vinduet, uten å ta hensyn til menyen som står fast der).
 */
async function ugyldig(side, id) {
  await side.waitForFunction((id) => document.activeElement?.id === id && document.activeElement.matches(":invalid"), id, { timeout: 4000 });
  return side.evaluate((id) => {
    const felt = document.getElementById(id);
    const dekket = Math.round(document.querySelector("header.sticky").getBoundingClientRect().bottom - felt.getBoundingClientRect().top);
    return `Nettleseren satte fokus i feltet og viser sin egen boble («${felt.validationMessage}»), som er med på bildet.${dekket > 0 ? ` Feltet ligger ${dekket} px inn under toppmenyen etter at nettleseren rullet til det.` : ""}`;
  }, id);
}

/**
 * Valideringsfeil i rapporter-skjemaet. Skjemaet har ingen egne feilmeldinger for tomme eller ugyldige felt: nettleseren stopper
 * innsendingen, setter fokus i feltet og viser sin egen boble. Den røde feillinjen i skjemaet kommer bare etter svar fra tjeneren,
 * altså etter en ekte innsending, og er derfor ikke med.
 */
async function rapporterValidering(okt) {
  const { side } = okt;
  const send = 'main form button[type="submit"]';
  const velgere = rapportVelgere(okt.vindu);
  const status = await t.ga(side, `/kontakt?rapport=${HAALAND.slug}`);
  await synlig(side, "#report-reason");
  await hydrert(side, "main form");

  // Tomt skjema: «Hva er galt?» må velges
  await trykk(okt, send);
  const tom = await ugyldig(side, "report-reason");
  await rolig(side);
  await bilde(okt, "annonse--rapporter-valideringsfeil", { status, velgere,
    merknad: `Trykket «Send rapport» med tomt skjema; feltet «Hva er galt?» må fylles ut. Ingenting ble sendt. ${tom} Siden har ingen egen feilstil for dette.` });

  // Grunn valgt, men e-postadressen er ugyldig
  await side.selectOption("#report-reason", { index: 1 });
  await side.fill("#report-email", "ikke-en-adresse");
  await trykk(okt, send);
  const epost = await ugyldig(side, "report-email");
  await rolig(side);
  await bilde(okt, "annonse--rapporter-ugyldig-epost", { status, velgere,
    merknad: `Grunn valgt og «ikke-en-adresse» skrevet i e-postfeltet, så trykket «Send rapport». Ingenting ble sendt. ${epost}` });
}

/** En annonseadresse som ikke finnes. */
async function finnesIkke(okt) {
  const status = await t.ga(okt.side, "/annonse/denne-annonsen-finnes-ikke");
  await synlig(okt.side, "main h1");
  await rolig(okt.side);
  await bilde(okt, "annonse--finnes-ikke", { status, velgere: finnesIkkeVelgere, merknad: "Annonseadresse som ikke finnes. Samme side vises når en annonse er slettet." });
}

// ---------- Kjøring ----------

/** Finner første eksempelannonse på /marked. */
async function finnEksempel(okt) {
  await t.ga(okt.side, "/marked");
  const lenke = 'main .group:has(.eks-merke) > a[href^="/annonse/"]';
  await synlig(okt.side, lenke);
  EKSEMPEL.slug = (await okt.side.locator(lenke).first().getAttribute("href")).replace("/annonse/", "");
  const kort = `main .group:has(> a[href="${sti(EKSEMPEL)}"])`;
  EKSEMPEL.vipps = (await okt.side.locator(`${kort} .card-meta [title^="Selgeren har bekreftet"]`).count()) > 0;
  EKSEMPEL.visninger = (await okt.side.locator(`${kort} .card-pris > span[title$="visninger"]`).count()) > 0;
  console.log("Eksempelannonse: " + sti(EKSEMPEL));
}

(async () => {
  await steg("finn-eksempel", "pc-1440", finnEksempel);
  if (!EKSEMPEL.slug) feil("annonse-eksempel", "fant ingen eksempelannonse på /marked, så den er ikke med");

  // Nivå A: Toppannonse-annonsen i alle vinduer, hele siden i fem
  for (const vindu of ALLE) await steg(HAALAND.navn, vindu, (okt) => annonseside(okt, HAALAND, FEM.includes(vindu)));

  // Nivå B: de andre testannonsene og eksempelannonsen
  for (const a of [...ANDRE, EKSEMPEL].filter((x) => x.slug)) for (const vindu of FIRE) await steg(a.navn, vindu, (okt) => annonseside(okt, a, true));

  // Nivå C: tilstander
  for (const vindu of TRE) {
    await steg("annonse--galleri", vindu, galleriApent);
    await steg("annonse--kontaktkort-utlogget", vindu, kontaktkortUtlogget);
    await steg("annonse--hovedknapp-fokus", vindu, hovedknappFokus);
    await steg("annonse--hjerte-trykket", vindu, hjerteTrykket);
    await steg("annonse--del-kopiert", vindu, delKopiert, { permissions: ["clipboard-write"] });
    await steg("annonse--rapporter", vindu, rapporter);
    await steg("annonse--rapporter-validering", vindu, rapporterValidering);
    await steg("annonse--finnes-ikke", vindu, finnesIkke);
  }
  for (const vindu of SMAL(TRE)) await steg("annonse--fast-linje", vindu, fastLinjeFramme);
  for (const vindu of PC(TRE)) {
    await steg("annonse--bilde-mus-over", vindu, bildeMusOver);
    await steg("annonse--hovedknapp-mus-over", vindu, hovedknappMusOver);
    await steg("annonse--lagre-mus-over", vindu, lagreMusOver);
  }

  await t.ferdig();
  console.log(antallFeil ? `${antallFeil} FEIL, se over` : "Ferdig uten feil");
  if (antallFeil) process.exitCode = 1;
})();
