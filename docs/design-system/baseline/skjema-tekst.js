/* eslint-disable @typescript-eslint/no-require-imports */
// Før-bilder og målinger av skjemaer og tekstsider:
// /auth/login (med tilstander), /auth/register (med tilstander), /auth/forgot-password, /auth/reset-password,
// /selg utlogget, /kontakt (med tilstander), /annonseloft (pakker, kasse, avkrysning), /sporsmal (trekkspill),
// /om-oss, /guider, to guider med tabell, og de juridiske sidene (/vilkar, /personvern, /salgsvilkar, /informasjonskapsler, /angreskjema).
//
//   UT=<mappe å lagre i> node docs/design-system/baseline/skjema-tekst.js
const fs = require("fs");
const path = require("path");
const { start, UT, VINDUER, ALLE, FEM, FIRE, TRE } = require("./felles.js");

const GRUPPE = "skjema-tekst";
// Start alltid med tom bildemappe, så en ny kjøring ikke blander gamle og nye bilder
fs.rmSync(path.join(UT, "bilder", GRUPPE), { recursive: true, force: true });
const t = start(GRUPPE);

const TO = ["tel-390", "pc-1440"]; // de korte juridiske sidene tas bare i disse
const GUIDE_TRE_KOLONNER = "verdi-fotballkort"; // tabell med tre kolonner (kortene på telefon får ledetekster), og alle slags tekstblokker
const GUIDE_TO_KOLONNER = "sende-fotballkort"; // tabell med to kolonner: kortene på telefon har ingen ledetekster

const bredde = (vindu) => VINDUER[vindu].viewport.width;
const beroring = (vindu) => Boolean(VINDUER[vindu].hasTouch);
const PC = (vinduer) => vinduer.filter((v) => !beroring(v));

let antallFeil = 0;
/** Kjører ett steg i et nytt vindu. Feil meldes med «FEIL», og resten av skriptet går videre. */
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

// ───────────────────────── Små hjelpere ─────────────────────────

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

/** Leser beregnet stil som felles.js ikke måler (understreking, translate, accent-color …). Brukes i merknaden på raden. */
const les = (side, velger, egenskaper, pseudo) =>
  side.evaluate(({ velger, egenskaper, pseudo }) => {
    const e = [...document.querySelectorAll(velger)].find((x) => x.getBoundingClientRect().width > 0);
    if (!e) return null;
    const s = getComputedStyle(e, pseudo || undefined);
    return Object.fromEntries(egenskaper.map((k) => [k, s[k]]));
  }, { velger, egenskaper, pseudo });

const FELTSTIL = ["borderTopColor", "boxShadow", "outlineStyle", "outlineWidth", "outlineColor"];
const LENKESTIL = ["color", "textDecorationLine", "textDecorationColor", "textUnderlineOffset", "fontWeight"];
const tekst = (o) => JSON.stringify(o);

/** Venter til stilen på elementet har falt til ro etter en overgang (lik i tre målinger på rad). */
const iRo = (side, velger) =>
  side.waitForFunction(({ velger }) => {
    const e = document.querySelector(velger);
    if (!e) return false;
    const s = getComputedStyle(e);
    const na = [s.color, s.backgroundColor, s.boxShadow, s.borderTopColor, s.outlineColor, s.outlineWidth, s.translate, s.rotate, s.transform, s.opacity].join("|");
    const m = (window.__ro ||= { sist: "", like: 0 });
    m.like = m.sist === na ? m.like + 1 : 0;
    m.sist = na;
    return m.like >= 3;
  }, { velger }, { polling: 120, timeout: 5000 }).then(() => true, () => false);

/** Holder musa over et element, venter til stilen (på `maalt`) har endret seg og falt til ro, og beskriver hva som endret seg. */
async function musOver(side, velger, maalt = velger) {
  const EGENSKAPER = ["color", "backgroundColor", "borderTopColor", "boxShadow", "translate", "transform", "opacity", "textDecorationLine"];
  const forst = await les(side, maalt, EGENSKAPER);
  await side.locator(velger).first().scrollIntoViewIfNeeded();
  await side.locator(velger).first().hover();
  const endret = await side.waitForFunction(({ velger, forst }) => { const s = getComputedStyle(document.querySelector(velger)); return Object.keys(forst).some((k) => s[k] !== forst[k]); },
    { velger: maalt, forst }, { timeout: 3000 }).then(() => true, () => false);
  if (endret) await iRo(side, maalt);
  const etter = await les(side, maalt, EGENSKAPER);
  const ulike = EGENSKAPER.filter((k) => forst[k] !== etter[k]).map((k) => `${k}: ${forst[k]} -> ${etter[k]}`);
  return endret && ulike.length ? `Endret ved mus over: ${ulike.join("; ")}.` : "Ingen stilendring ved mus over.";
}

/**
 * Setter fokus på `fra` og trykker Tab til `til` har synlig tastaturfokus (:focus-visible). Returnerer antall trykk.
 * Knapper og lenker med klassen «transition» toner fargen på fokusringen inn fra tekstfargen, så vi venter til den står stille.
 */
async function tabTil(side, fra, til, maks = 12) {
  await side.locator(fra).first().focus();
  for (let i = 0; i < maks; i++) {
    await side.keyboard.press("Tab");
    const der = await side.evaluate((v) => Boolean(document.activeElement && document.activeElement.matches(v) && document.activeElement.matches(":focus-visible")), til);
    if (!der) continue;
    await iRo(side, ":focus-visible");
    return i + 1;
  }
  throw new Error("Tab nådde ikke " + til);
}

/** Fokusringen på elementet som har fokus nå. */
const fokusring = (side) =>
  side.evaluate(() => { const s = getComputedStyle(document.activeElement); return { outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`, outlineOffset: s.outlineOffset, borderRadius: s.borderTopLeftRadius, boxShadow: s.boxShadow }; });

/**
 * Sperre for skjemastegene: alt som ikke er lesing (GET/HEAD) stoppes i nettleseren før det går ut, og huskes.
 * Slik kan ingen av tilstandene lage eller sende data, uansett hvordan serveren er satt opp.
 */
async function sperrSending(okt) {
  const stoppet = [];
  await okt.side.route("**/*", (rute) => {
    const f = rute.request();
    if (["GET", "HEAD"].includes(f.method())) return rute.continue();
    stoppet.push(`${f.method()} ${new URL(f.url()).pathname}`);
    return rute.abort();
  });
  return stoppet;
}

/** Hva nettleseren selv melder om feltene i skjemaet (boblene vises ikke på bilde), og hva siden viser av egne feiltekster. */
const validering = (side, skjema) =>
  side.evaluate((skjema) => {
    const felt = [...document.querySelectorAll(`${skjema} input, ${skjema} select, ${skjema} textarea`)].filter((e) => e.willValidate && !e.validity.valid);
    const egne = [...document.querySelectorAll("main .text-destructive, main [role='alert'], main [aria-invalid='true']")].filter((e) => e.getBoundingClientRect().width > 0);
    const a = document.activeElement;
    return { ugyldige: felt.map((e) => `${e.id || e.name}: «${e.validationMessage}»`), egneFeiltekster: egne.map((e) => e.innerText.trim()), fokus: a ? a.id || a.tagName : null };
  }, skjema);

/** Alt i <main> som har gullfarge i dag (tekst, ikon, bakgrunn, ramme, skygge), oppsummert som «antall× element egenskap=farge». */
const gullfunn = (side) =>
  side.evaluate(() => {
    const erGull = (r, g, b) => {
      const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2, d = mx - mn;
      if (d < 0.08) return false;
      const s = d / (1 - Math.abs(2 * l - 1));
      let h = mx === r / 255 ? ((g - b) / 255 / d) % 6 : mx === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4;
      h = (h * 60 + 360) % 360;
      return h >= 28 && h <= 56 && s >= 0.3 && l >= 0.2 && l <= 0.8;
    };
    const gule = (v) => [...String(v).matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)].filter((m) => (m[4] === undefined || Number(m[4]) > 0) && erGull(+m[1], +m[2], +m[3])).map((m) => m[0]);
    const funn = new Map();
    for (const e of document.querySelectorAll("main *")) {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      if (!r.width || !r.height || s.visibility === "hidden") continue;
      const p = { backgroundColor: s.backgroundColor, backgroundImage: s.backgroundImage, boxShadow: s.boxShadow };
      if (e.tagName === "svg" || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) p.color = s.color;
      if (parseFloat(s.borderTopWidth) > 0) p.borderTopColor = s.borderTopColor;
      if (parseFloat(s.borderBottomWidth) > 0) p.borderBottomColor = s.borderBottomColor;
      for (const [k, v] of Object.entries(p)) {
        const f = gule(v);
        if (!f.length) continue;
        const navn = `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(/\s+/).slice(0, 2).join(".")} ${k}=${f.join("/")}`;
        funn.set(navn, (funn.get(navn) || 0) + 1);
      }
    }
    return [...funn].map(([k, n]) => `${n}× ${k}`).join("; ") || "ingenting";
  });

// ───────────────────────── Bilde av hele siden ─────────────────────────

/** Stopper hvis berøringsemuleringen er slått av (se bildeMedHel). Da ville bilder og målinger vært av oppsettet for mus. */
async function kreverBeroring(okt) {
  if (!beroring(okt.vindu)) return;
  const grov = await okt.side.evaluate(() => matchMedia("(pointer: coarse)").matches);
  if (!grov) throw new Error("berøringsemuleringen er slått av; bildet er av oppsettet for mus");
}

/** Høyden på det som står fast i vinduet mens siden rulles (toppmenyen øverst, bunnmenyen nederst), pluss 24 px for skygge og «Selg»-knappen. */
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
  // Chromium tegner ikke lerreter som er høyere enn 32 767 px. Den lengste siden her (/vilkar på telefon) er rundt 17 700 px.
  if (m.hoyde * m.dpr > 32767) throw new Error(`siden er ${m.hoyde} px høy; lerretet tåler ikke mer enn ${Math.floor(32767 / m.dpr)} px`);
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
  if (!jpeg) throw new Error("lerretet ga ikke noe bilde av hele siden");
  fs.writeFileSync(path.join(UT, "bilder", GRUPPE, fil), Buffer.from(jpeg, "base64"));
  await side.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), m.rull);
}

/**
 * Som bilde() i felles.js med valg.hel, men riktig i berøringsvinduer.
 * Playwrights «fullPage» slår av berøringsemuleringen i Chromium (pointer: coarse blir pointer: fine) til neste sidelasting.
 * Da vises oppsettet for mus (ingen bunnmeny, flere knapper i toppmenyen), både på bildet av hele siden og i målingene etterpå.
 * Her tas derfor vanlig bilde og målinger først. Hele siden tas som striper i berøringsvinduer (se stripebilde) og med «fullPage» ellers.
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
    await side.screenshot({ type: "jpeg", quality: 90, fullPage: true, path: path.join(UT, "bilder", GRUPPE, fil) });
  }
  await kreverBeroring(okt);
  rad.hel = true;
  return rad;
}

/** Sidebilde: vanlig bilde, og bilde av hele siden når `hel` er satt. `merknad` kan være en funksjon som leser noe fra siden. */
async function sidebilde(okt, navn, sti, velgere, { hel = false, klar = "main h1", merknad } = {}) {
  const status = await t.ga(okt.side, sti);
  await synlig(okt.side, klar);
  if (hel) await t.lastAlt(okt.side);
  const notat = typeof merknad === "function" ? await merknad(okt.side) : merknad;
  return hel ? bildeMedHel(okt, navn, { status, velgere, merknad: notat }) : t.bilde(okt, navn, { status, velgere, merknad: notat });
}

// ───────────────────────── Velgere ─────────────────────────

/**
 * Rammen rundt alle sider: toppmeny, bunntekst og (med berøring under 1024 px) bunnmenyen. Selve menyene måles i gruppen forside-nav.
 * Sidene under /auth har ingen bunnmeny (se BunnMeny.tsx).
 */
const ramme = (vindu, bunnmeny = true) => ({
  toppmeny: "header.sticky",
  logo: 'header a[aria-label^="HOBBYSTRADA"]',
  bunntekst: "footer",
  ...(bunnmeny && beroring(vindu) && bredde(vindu) < 1024 ? { bunnmeny: ".bunnmeny" } : {}),
});

/** Toppen av en underside (PageHeader): gull-etikett, h1 og ingress. */
const HODE = { hode: "main section.border-b", etikett: "main .eyebrow", h1: "main h1", ingress: "main h1 + p" };

// Innlogging, registrering, glemt og nytt passord (AuthForm)
const AUTH = { kort: "main .max-w-md", etikett: "main .eyebrow", h1: "main h1", ingress: "main h1 + p", skjema: "main form", sendKnapp: 'main form button[type="submit"]' };
const EPOST = { epostEtikett: 'main label[for="email"]', epost: "#email" };
const PASSORD = { passordEtikett: 'main label[for="password"]', passord: "#password", visPassord: "main form button[aria-pressed]", visPassordIkon: "main form button[aria-pressed] svg" };
const BYTTE = { bytteTekst: "main .max-w-md > p:last-child", bytteLenke: "main .max-w-md > p:last-child a" };
const FEILTEKST = { feiltekst: "main form p.text-destructive" };

const loginVelgere = (vindu) => ({ ...ramme(vindu, false), ...AUTH, ...EPOST, ...PASSORD, glemtLenke: 'main form a[href="/auth/forgot-password"]', ...BYTTE });
const registerVelgere = (vindu) => ({
  ...ramme(vindu, false), ...AUTH,
  fornavnEtikett: 'main label[for="first_name"]', fornavn: "#first_name", etternavnEtikett: 'main label[for="last_name"]', etternavn: "#last_name",
  stedEtikett: 'main label[for="location"]', sted: "#location", hjelpetekst: "#location + p",
  ...EPOST, ...PASSORD, vilkarTekst: "main form > p.text-xs", vilkarLenke: "main form > p.text-xs a", ...BYTTE,
});
const glemtVelgere = (vindu) => ({ ...ramme(vindu, false), ...AUTH, ...EPOST, tilbakeLenke: "main .max-w-md > p:last-child a" });
const nyttPassordVelgere = (vindu) => ({ ...ramme(vindu, false), ...AUTH, ...PASSORD });

// /selg utlogget: innloggingsboksen og veiledningen under
const VEILEDNING = 'main section[aria-labelledby="selg-guide"]';
const selgVelgere = (vindu) => ({
  ...ramme(vindu), ...HODE,
  boks: "main .max-w-md", boksTittel: "main .max-w-md h2", boksTekst: "main .max-w-md p",
  loggInnKnapp: 'main .max-w-md a[href^="/auth/login"]', opprettKnapp: 'main .max-w-md a[href="/auth/register"]',
  veiledning: VEILEDNING, veiledningEtikett: `${VEILEDNING} .eyebrow`, veiledningTittel: "#selg-guide", veiledningIngress: "#selg-guide + p",
  stegKort: `${VEILEDNING} ol > li`, stegTall: `${VEILEDNING} ol > li > span`, stegTittel: `${VEILEDNING} ol > li p:first-child`, stegTekst: `${VEILEDNING} ol > li p + p`,
  h3: `${VEILEDNING} h3`, h3Tekst: `${VEILEDNING} h3 + p`, lenkeITekst: `${VEILEDNING} h3 + p a`,
});

// /kontakt
const kontaktVelgere = (vindu) => ({
  ...ramme(vindu), ...HODE,
  skjema: "main form", infoboks: "main form > div:first-child", infoIkon: "main form > div:first-child svg",
  fornavnEtikett: 'main label[for="contact-first-name"]', fornavn: "#contact-first-name", etternavn: "#contact-last-name",
  epostEtikett: 'main label[for="contact-email"]', epost: "#contact-email", emneEtikett: 'main label[for="contact-topic"]', emne: "#contact-topic",
  meldingEtikett: 'main label[for="contact-message"]', melding: "#contact-message", hjelpetekst: "#contact-message + p",
  sendKnapp: 'main form button[type="submit"]',
  sideboks: "main aside > div", sideboksTittel: "main aside h2", firmanavn: "main address p:first-child", adresselinje: "main address p:nth-child(2)", epostLenke: "main address a",
  snarvei: "main aside ul a", snarveiPil: "main aside ul a svg",
});

// /annonseloft: tre steg (annonse, pakke, kasse) og vanlige spørsmål
const PAKKE = { toppAvListen: ".plan-card:nth-child(1)", fremhevet: ".plan-card:nth-child(2)", toppannonse: ".plan-card:nth-child(3)" };
const pakkeVelgere = (p, k) => ({
  [p]: k, [`${p}Ikonring`]: `${k} .plan-icon`, [`${p}Ikon`]: `${k} .plan-icon svg`, [`${p}Navn`]: `${k} .plan-title`, [`${p}Dager`]: `${k} .font-mono-data`,
  [`${p}Pris`]: `${k} .plan-price`, [`${p}Fordel`]: `${k} ul li`, [`${p}Hake`]: `${k} ul li svg`, [`${p}Knapp`]: `${k} > span:last-child`,
});
const KASSE = {
  kasse: "#kasse", kasseTittel: "#kasse > p:first-child", angreTekst: "#kasse > p:nth-child(2)",
  avkrysning: '#kasse label:nth-of-type(1) input[type="checkbox"]', avkrysning2: '#kasse label:nth-of-type(2) input[type="checkbox"]',
  avkrysningEtikett: "#kasse label", avkrysningTekst: "#kasse label span", salgsvilkarLenke: '#kasse label a[href="/salgsvilkar"]', angreskjemaLenke: '#kasse label a[href="/angreskjema"]',
  oppsummering: "#kasse dl", oppsummeringLedetekst: "#kasse dt", oppsummeringVerdi: "#kasse dd", godtarTekst: "#kasse dl + p", godtarLenke: "#kasse dl + p a",
  betalKnapp: "#kasse > button", knappHjelp: "#kasse > button + p",
};
const annonseloftVelgere = (vindu) => ({
  ...ramme(vindu), ...HODE,
  steg1Boks: "main div:has(> #boost-listing)", steg1Tittel: "#boost-listing", steg1Tekst: "#boost-listing + p", loggInnLenke: "#boost-listing + p a",
  steg2Tittel: 'main p:has(+ [role="radiogroup"])', pakker: 'main [role="radiogroup"][aria-label="Pakke"]',
  ...pakkeVelgere("toppAvListen", PAKKE.toppAvListen), ...pakkeVelgere("fremhevet", PAKKE.fremhevet), ...pakkeVelgere("toppannonse", PAKKE.toppannonse),
  ...KASSE,
  sporsmalTittel: "main h2", sporsmalListe: "main dl.divide-y", sporsmal: "main dl.divide-y dt", svar: "main dl.divide-y dd",
  leggUtTekst: "main dl.divide-y + p", leggUtLenke: "main dl.divide-y + p a",
});

// /sporsmal
const sporsmalVelgere = (vindu) => ({
  ...ramme(vindu), ...HODE,
  hopplenker: 'main nav[aria-label="Spørsmål og svar"]', hopplenke: 'main nav[aria-label="Spørsmål og svar"] a', hopplenkeIkon: 'main nav[aria-label="Spørsmål og svar"] a svg',
  h2: "#del-1 h2", gruppe: "#del-1 > div", punkt: "#del-1 .group", punktKnapp: "#del-1 .group > button", punktTittel: "#del-1 .group > button > span:first-child",
  punktIkonring: "#del-1 .group > button > span:last-child", punktIkon: "#del-1 .group > button svg",
  kontaktboks: "main .max-w-3xl > div:last-child", kontaktIkonring: "main .max-w-3xl > div:last-child span.rounded-full", kontaktIkon: "main .max-w-3xl > div:last-child span.rounded-full svg",
  kontaktTittel: "main .max-w-3xl > div:last-child h2", kontaktTekst: "main .max-w-3xl > div:last-child h2 + p", kontaktKnapp: 'main .max-w-3xl > div:last-child a[href="/kontakt"]',
});
const APENT = { apentPunkt: '#del-1 .group[data-open="true"]', apenKnapp: '#del-1 .group[data-open="true"] > button', apenIkonring: '#del-1 .group[data-open="true"] > button > span:last-child',
  apentIkon: '#del-1 .group[data-open="true"] > button svg', svar: '#del-1 .group[data-open="true"] > div p', lukketPunkt: '#del-1 .group[data-open="false"]', lukketIkonring: '#del-1 .group[data-open="false"] > button > span:last-child' };

// /om-oss
const OM = (n) => `main > div > section:nth-child(${n})`;
const omOssVelgere = (vindu) => ({
  ...ramme(vindu), ...HODE,
  knappPrimar: `${OM(1)} a[href="/marked"]`, knappSekundar: `${OM(1)} a[href="/selg"]`,
  h2: `${OM(2)} h2`, brodtekst: `${OM(2)} .space-y-4 p`,
  fordelskort: `${OM(2)} .grid > .rounded-3xl`, fordelsIkonring: `${OM(2)} .grid > .rounded-3xl > span`, fordelsIkon: `${OM(2)} .grid > .rounded-3xl svg`,
  fordelsTittel: `${OM(2)} h3`, fordelsTekst: `${OM(2)} h3 + p`,
  firmalinje: `${OM(2)} > p`, firmalenke: `${OM(2)} > p a`,
  finnerTittel: `${OM(3)} h2`, kategorichip: `${OM(3)} .flex-wrap a`,
  tryggBoks: `${OM(3)} .rounded-3xl`, tryggIkon: `${OM(3)} .rounded-3xl svg`, tryggTittel: `${OM(3)} .rounded-3xl h2`, tryggTekst: `${OM(3)} .rounded-3xl > p`,
  tryggPunkt: `${OM(3)} .rounded-3xl li`, tryggTall: `${OM(3)} .rounded-3xl li > span:first-child`,
  instagramTekst: `${OM(4)} > p`, instagramLenke: `${OM(4)} > p a`,
  selgBoks: "main section section", selgEtikett: "main section section .eyebrow", selgTittel: "main section section h2", selgTekst: "main section section h2 + p",
  selgKnapp: 'main section section a[href="/selg"]', selgKnappPil: 'main section section a[href="/selg"] svg',
});

// /guider og /guider/<slug>
// Linjen «Utkast – ikke publisert» (UtkastLinje) vises ikke: GUIDER_LIVE er true, så guidene er publisert
const guiderVelgere = (vindu) => ({
  ...ramme(vindu), ...HODE,
  guidekort: "main ul.space-y-3 a", guidekortTittel: "main ul.space-y-3 a span > span:first-child", guidekortTekst: "main ul.space-y-3 a span > span:last-child", guidekortPil: "main ul.space-y-3 a svg",
});
const guideVelgere = (vindu, treKolonner) => ({
  ...ramme(vindu), hode: HODE.hode, etikett: HODE.etikett, h1: HODE.h1, alleGuiderLenke: 'main section.border-b a[href="/guider"]',
  ingress: "main article > div > p:first-child", h2: "main article > div > h2", avsnitt: "main article > div > p:not(:first-child)",
  nummerliste: "main article ol", nummerpunkt: "main article ol li",
  punktliste: "main article ul.list-disc", punkt: "main article ul.list-disc li",
  ...(treKolonner ? { punktFet: "main article li strong" } : {}), // bare guiden om verdi har uthevet start på punktene
  // Tabellen vises som tabell fra 640 px og som kort under hverandre på telefon
  ...(bredde(vindu) >= 640
    ? { tabellramme: "main article div:has(> table)", tabell: "main article table", tabellhode: "main article thead tr", kolonnetittel: "main article thead th", tabellrad: "main article tbody tr",
        radtittel: "main article tbody th", celle: "main article tbody td" }
    : { tabellkortListe: "main article ul.space-y-3", tabellkort: "main article ul.space-y-3 > li", tabellkortTittel: "main article ul.space-y-3 > li > p", tabellkortVerdi: "main article ul.space-y-3 dd",
        ...(treKolonner ? { tabellkortLedetekst: "main article ul.space-y-3 dt" } : {}) }),
  lesVidere: 'main nav[aria-label="Les videre"]', lesVidereTittel: 'main nav[aria-label="Les videre"] h2', lesVidereLenke: 'main nav[aria-label="Les videre"] a', lesViderePil: 'main nav[aria-label="Les videre"] a svg',
});

// Juridiske sider (LegalPage) og angreskjemaet
const JUS = "main .space-y-8";
const jusVelgere = (vindu, ekstra = {}) => ({
  ...ramme(vindu), ...HODE,
  innhold: JUS, del: `${JUS} > section`, h2: `${JUS} h2`, avsnitt: `${JUS} section > p`, lenke: `${JUS} section a`, kontaktlenke: `${JUS} a[href="/kontakt"]`, epostlenke: `${JUS} a[href^="mailto:"]`,
  ...ekstra,
});
const LISTE = { liste: `${JUS} ul`, punkt: `${JUS} li` };
const angreskjemaVelgere = (vindu) => ({
  ...ramme(vindu), ...HODE,
  sendTekst: "main .container-custom > div:first-child p", epostlenke: "main .container-custom > div:first-child a", skrivUtKnapp: "main .container-custom > div:first-child button",
  skjema: "main .container-custom > .rounded-3xl", tilTekst: "main .container-custom > .rounded-3xl > p:first-child", erklaering: "main .container-custom > .rounded-3xl > p:nth-child(2)",
  rad: "main dl > div", ledetekst: "main dt", verdi: "main dd", fotnote: "main dl + p", fotnoteLenke: "main dl + p a",
});

/** Hvordan lenker i løpende tekst ser ut (understreking måles ikke av felles.js). */
const lenkenotat = (velger) => async (side) => `Lenke i tekst (${velger}): ${tekst(await les(side, velger, LENKESTIL))}.`;

// ───────────────────────── Sidebilder (nivå A og B) ─────────────────────────

const hel = (vindu) => FEM.includes(vindu);

/** /auth/login, nivå A. */
async function login(okt) {
  await sidebilde(okt, "login", "/auth/login", loginVelgere(okt.vindu), { hel: hel(okt.vindu), klar: "#email",
    merknad: async (side) => `Vipps-innlogging er ikke slått på lokalt (VIPPS_LOGIN mangler), så siden viser skjemaet med e-post og passord, uten Vipps-knapp og avkrysningsboks. Plassholdertekst: ${tekst(await les(side, "#email", ["color"], "::placeholder"))}.` });
}

/** /selg utlogget, nivå A. */
async function selg(okt) {
  await sidebilde(okt, "selg", "/selg", selgVelgere(okt.vindu), { hel: hel(okt.vindu), klar: "#selg-guide",
    merknad: async (side) => `Utlogget visning: innloggingsboks og veiledning. Gull i innholdet: ${await gullfunn(side)}. ${await lenkenotat(`${VEILEDNING} h3 + p a`)(side)}` });
}

/** /annonseloft, nivå A. */
async function annonseloft(okt) {
  await sidebilde(okt, "annonseloft", "/annonseloft", annonseloftVelgere(okt.vindu), { hel: hel(okt.vindu), klar: ".plan-card",
    merknad: async (side) => `Utlogget: steg 1 viser «Logg inn for å velge en av annonsene dine», og betalingsknappen er sperret. Alt som er gull i innholdet: ${await gullfunn(side)}. Avkrysningsboks: ${tekst(await les(side, KASSE.avkrysning, ["accentColor", "width", "height"]))}.` });
}

/** De sekundære sidene (nivå B): vanlig bilde og hele siden i fire vinduer. */
async function sekundare(okt) {
  const v = okt.vindu;
  await sidebilde(okt, "register", "/auth/register", registerVelgere(v), { hel: true, klar: "#first_name", merknad: "Vipps-innlogging er ikke slått på lokalt, så siden viser skjemaet med navn, sted, e-post og passord." });
  await sidebilde(okt, "glemt-passord", "/auth/forgot-password", glemtVelgere(v), { hel: true, klar: "#email" });
  await sidebilde(okt, "nytt-passord", "/auth/reset-password", nyttPassordVelgere(v), { hel: true, klar: "#password", merknad: "Åpnet direkte, uten lenken fra e-posten." });
  await sidebilde(okt, "kontakt", "/kontakt", kontaktVelgere(v), { hel: true, klar: "#contact-first-name", merknad: lenkenotat("main address a") });
  await sidebilde(okt, "sporsmal", "/sporsmal", sporsmalVelgere(v), { hel: true, klar: "#del-1 button", merknad: async (side) => `Alle punktene er lukket. Gull i innholdet: ${await gullfunn(side)}.` });
  await sidebilde(okt, "om-oss", "/om-oss", omOssVelgere(v), { hel: true, merknad: async (side) => `${await lenkenotat(`${OM(2)} > p a`)(side)} ${await lenkenotat(`${OM(4)} > p a`)(side)}` });
  await sidebilde(okt, "guider", "/guider", guiderVelgere(v), { hel: true, klar: "main ul.space-y-3 a", merknad: "Guidene er publisert (GUIDER_LIVE = true), så linjen «Utkast – ikke publisert» vises ikke." });
  await sidebilde(okt, "guide-verdi", `/guider/${GUIDE_TRE_KOLONNER}`, guideVelgere(v, true), { hel: true, klar: "main article",
    merknad: bredde(v) >= 640 ? "Tabellen har tre kolonner og vises som tabell." : "Tabellen har tre kolonner og vises som kort under hverandre, med ledetekst (dt) over hver verdi." });
  await sidebilde(okt, "guide-sende", `/guider/${GUIDE_TO_KOLONNER}`, guideVelgere(v, false), { hel: true, klar: "main article",
    merknad: bredde(v) >= 640 ? "Tabellen har to kolonner og vises som tabell." : "Tabellen har to kolonner og vises som kort under hverandre, uten ledetekster." });
  await sidebilde(okt, "vilkar", "/vilkar", jusVelgere(v, LISTE), { hel: true, klar: JUS, merknad: lenkenotat(`${JUS} section a`) });
}

/** De øvrige juridiske sidene: vanlig bilde og hele siden i tel-390 og pc-1440. */
async function juridiske(okt) {
  const v = okt.vindu;
  await sidebilde(okt, "personvern", "/personvern", jusVelgere(v, { ...LISTE, mellomtittel: `${JUS} p.font-semibold`, boks: `${JUS} section > div` }), { hel: true, klar: JUS, merknad: lenkenotat(`${JUS} section a`) });
  await sidebilde(okt, "salgsvilkar", "/salgsvilkar", jusVelgere(v, { ...LISTE, fet: `${JUS} strong` }), { hel: true, klar: JUS, merknad: lenkenotat(`${JUS} section a`) });
  await sidebilde(okt, "informasjonskapsler", "/informasjonskapsler", jusVelgere(v, LISTE), { hel: true, klar: JUS, merknad: lenkenotat(`${JUS} section a`) });
  await sidebilde(okt, "angreskjema", "/angreskjema", angreskjemaVelgere(v), { hel: true, klar: "main dl", merknad: lenkenotat("main dl + p a") });
}

// ───────────────────────── Tilstander (nivå C): innlogging og registrering ─────────────────────────

/** Åpner et skjema og venter til det kan brukes. Alt som ikke er lesing, stoppes i nettleseren. */
async function apneSkjema(okt, sti, forsteFelt) {
  const stoppet = await sperrSending(okt);
  const status = await t.ga(okt.side, sti);
  await hydrert(okt.side, forsteFelt);
  return { status, stoppet };
}

async function loginFeltFokus(okt) {
  const { status } = await apneSkjema(okt, "/auth/login", "#email");
  const uten = await les(okt.side, "#email", FELTSTIL);
  await trykk(okt, "#email");
  await okt.side.locator("#email").pressSequentially("ola@eksempel.no", { delay: 20 });
  await iRo(okt.side, "#email");
  await t.bilde(okt, "login--felt-fokus", { status, velgere: { ...EPOST, ...PASSORD, sendKnapp: AUTH.sendKnapp },
    merknad: `E-postfeltet i fokus med tekst. Uten fokus: ${tekst(uten)}. Med fokus: ${tekst(await les(okt.side, "#email", FELTSTIL))}.` });
}

async function loginValideringTom(okt) {
  const { status, stoppet } = await apneSkjema(okt, "/auth/login", "#email");
  await trykk(okt, AUTH.sendKnapp);
  await okt.side.waitForFunction(() => document.activeElement && document.activeElement.id === "email", null, { timeout: 5000 });
  await iRo(okt.side, "#email");
  const v = await validering(okt.side, "main form");
  await t.bilde(okt, "login--validering-tom", { status, velgere: { ...EPOST, ...PASSORD, sendKnapp: AUTH.sendKnapp },
    merknad: `Trykket «Logg inn» med tomme felt. Siden har ingen egne feiltekster for dette (${v.egneFeiltekster.length} synlige); nettleseren stopper sendingen, setter fokus i første ugyldige felt (${v.fokus}) og viser sin egen boble, som ikke kommer med på bilde. Nettleserens meldinger: ${v.ugyldige.join(", ")}. Feltet ser ut som et vanlig felt i fokus: ${tekst(await les(okt.side, "#email", FELTSTIL))}. Sendt til serveren: ${stoppet.length ? stoppet.join(", ") : "ingenting"}.` });
}

async function loginFeiltekst(okt) {
  const { status, stoppet } = await apneSkjema(okt, "/auth/login", "#email");
  await okt.side.fill("#email", "ola@eksempel.no");
  await okt.side.fill("#password", "feilpassord");
  await trykk(okt, AUTH.sendKnapp);
  await synlig(okt.side, FEILTEKST.feiltekst);
  await okt.side.evaluate(() => document.activeElement && document.activeElement.blur());
  await iRo(okt.side, AUTH.sendKnapp);
  await t.bilde(okt, "login--feiltekst", { status, velgere: { ...EPOST, ...PASSORD, glemtLenke: 'main form a[href="/auth/forgot-password"]', ...FEILTEKST, sendKnapp: AUTH.sendKnapp },
    merknad: `Sidens egen feiltekst over knappen (rød tekst, ingen boks eller ikon). Lokalt er innlogging ikke koblet til, så teksten er «Innlogging er ikke slått på ennå.»; på den ekte siden står «Feil e-post eller passord.» på samme sted med samme stil. Ingenting ble sendt: ${stoppet.length ? "STOPPET " + stoppet.join(", ") : "skjemaet stopper før noe går ut"}.` });
}

async function loginPassordVist(okt) {
  const { status } = await apneSkjema(okt, "/auth/login", "#password");
  await okt.side.fill("#password", "hemmelig123");
  await trykk(okt, PASSORD.visPassord);
  await okt.side.waitForFunction(() => document.querySelector("#password").type === "text", null, { timeout: 5000 });
  await synlig(okt.side, 'main form button[aria-pressed="true"]');
  await t.bilde(okt, "login--passord-vist", { status, velgere: { ...PASSORD }, merknad: "Trykket på øyet i passordfeltet: passordet vises som tekst, og ikonet bytter til et overstrøket øye." });
}

async function loginVisPassordMusOver(okt) {
  const { status } = await apneSkjema(okt, "/auth/login", "#password");
  const merknad = await musOver(okt.side, PASSORD.visPassord);
  await t.bilde(okt, "login--vis-passord-mus-over", { status, velgere: { ...PASSORD }, merknad });
}

async function loginSendMusOver(okt) {
  const { status } = await apneSkjema(okt, "/auth/login", "#email");
  const merknad = await musOver(okt.side, AUTH.sendKnapp);
  await t.bilde(okt, "login--send-mus-over", { status, velgere: { sendKnapp: AUTH.sendKnapp }, merknad: `Hovedknappen «Logg inn». ${merknad}` });
}

async function loginSendFokus(okt) {
  const { status } = await apneSkjema(okt, "/auth/login", "#email");
  const antall = await tabTil(okt.side, "#password", AUTH.sendKnapp);
  await t.bilde(okt, "login--send-fokus", { status, velgere: { sendKnapp: AUTH.sendKnapp, passord: "#password" },
    merknad: `Tastaturfokus på «Logg inn» etter ${antall} trykk på Tab fra passordfeltet. Fokusring: ${tekst(await fokusring(okt.side))}.` });
}

async function loginLenkeFokus(okt) {
  const { status } = await apneSkjema(okt, "/auth/login", "#email");
  const antall = await tabTil(okt.side, "#password", 'main form a[href="/auth/forgot-password"]');
  await t.bilde(okt, "login--lenke-fokus", { status, velgere: { glemtLenke: 'main form a[href="/auth/forgot-password"]' },
    merknad: `Tastaturfokus på lenken «Glemt passord?» etter ${antall} trykk på Tab fra passordfeltet. Fokusring: ${tekst(await fokusring(okt.side))}. ${await lenkenotat('main form a[href="/auth/forgot-password"]')(okt.side)}` });
}

async function registerFeltFokus(okt) {
  const { status } = await apneSkjema(okt, "/auth/register", "#first_name");
  const uten = await les(okt.side, "#first_name", FELTSTIL);
  await trykk(okt, "#first_name");
  await okt.side.locator("#first_name").pressSequentially("Ola", { delay: 20 });
  await iRo(okt.side, "#first_name");
  await t.bilde(okt, "register--felt-fokus", { status, velgere: { fornavnEtikett: 'main label[for="first_name"]', fornavn: "#first_name", etternavn: "#last_name", sted: "#location", hjelpetekst: "#location + p" },
    merknad: `Fornavn-feltet i fokus med tekst. Uten fokus: ${tekst(uten)}. Med fokus: ${tekst(await les(okt.side, "#first_name", FELTSTIL))}.` });
}

async function registerValideringTom(okt) {
  const { status, stoppet } = await apneSkjema(okt, "/auth/register", "#first_name");
  await trykk(okt, AUTH.sendKnapp);
  await okt.side.waitForFunction(() => document.activeElement && document.activeElement.id === "first_name", null, { timeout: 5000 });
  await iRo(okt.side, "#first_name");
  const v = await validering(okt.side, "main form");
  await t.bilde(okt, "register--validering-tom", { status, velgere: { fornavn: "#first_name", etternavn: "#last_name", sted: "#location", ...EPOST, passord: "#password", sendKnapp: AUTH.sendKnapp },
    merknad: `Trykket «Opprett konto» med tomme felt. Siden har ingen egne feiltekster for dette (${v.egneFeiltekster.length} synlige); nettleseren setter fokus i første ugyldige felt (${v.fokus}) og viser sin egen boble, som ikke kommer med på bilde. Nettleserens meldinger: ${v.ugyldige.join(", ")}. Sendt til serveren: ${stoppet.length ? stoppet.join(", ") : "ingenting"}.` });
}

async function registerValideringUgyldig(okt) {
  const { status, stoppet } = await apneSkjema(okt, "/auth/register", "#first_name");
  await okt.side.fill("#first_name", "Ola");
  await okt.side.fill("#last_name", "Nordmann");
  await okt.side.fill("#location", "Kongsberg");
  await okt.side.fill("#email", "ola-uten-alfakroll");
  await okt.side.fill("#password", "kort");
  await trykk(okt, AUTH.sendKnapp);
  await okt.side.waitForFunction(() => document.activeElement && document.activeElement.id === "email", null, { timeout: 5000 });
  await iRo(okt.side, "#email");
  const v = await validering(okt.side, "main form");
  await t.bilde(okt, "register--validering-ugyldig", { status, velgere: { fornavn: "#first_name", sted: "#location", ...EPOST, passord: "#password", sendKnapp: AUTH.sendKnapp },
    merknad: `Utfylt med ugyldig e-post og for kort passord, og trykket «Opprett konto». Ingen egne feiltekster (${v.egneFeiltekster.length} synlige) og ingen rød ramme; nettleseren setter fokus i e-postfeltet og viser sin egen boble, som ikke kommer med på bilde. Nettleserens meldinger: ${v.ugyldige.join(", ")}. Sendt til serveren: ${stoppet.length ? stoppet.join(", ") : "ingenting"}.` });
}

async function registerFeiltekst(okt) {
  const { status, stoppet } = await apneSkjema(okt, "/auth/register", "#first_name");
  await okt.side.fill("#first_name", "Ola");
  await okt.side.fill("#last_name", "Nordmann");
  await okt.side.fill("#location", "Kongsberg");
  await okt.side.fill("#email", "ola@eksempel.no");
  await okt.side.fill("#password", "hemmelig123");
  await trykk(okt, AUTH.sendKnapp);
  await synlig(okt.side, FEILTEKST.feiltekst);
  await okt.side.evaluate(() => document.activeElement && document.activeElement.blur());
  await iRo(okt.side, AUTH.sendKnapp);
  await t.bilde(okt, "register--feiltekst", { status, velgere: { passord: "#password", vilkarTekst: "main form > p.text-xs", ...FEILTEKST, sendKnapp: AUTH.sendKnapp },
    merknad: `Sidens egen feiltekst over knappen. Lokalt er innlogging ikke koblet til, så teksten er «Innlogging er ikke slått på ennå.»; på den ekte siden står for eksempel «Passordet må ha minst 8 tegn.» på samme sted med samme stil. Ingenting ble sendt: ${stoppet.length ? "STOPPET " + stoppet.join(", ") : "skjemaet stopper før noe går ut"}.` });
}

// ───────────────────────── Tilstander: kontaktskjemaet ─────────────────────────

const KONTAKTFELT = { fornavnEtikett: 'main label[for="contact-first-name"]', fornavn: "#contact-first-name", etternavn: "#contact-last-name", epost: "#contact-email", emne: "#contact-topic", melding: "#contact-message",
  sendKnapp: 'main form button[type="submit"]' };
const KONTAKTFEIL = "main form > p.text-destructive";

async function kontaktFeltFokus(okt) {
  const { status } = await apneSkjema(okt, "/kontakt", "#contact-first-name");
  const uten = await les(okt.side, "#contact-first-name", FELTSTIL);
  await trykk(okt, "#contact-first-name");
  await okt.side.locator("#contact-first-name").pressSequentially("Ola", { delay: 20 });
  await iRo(okt.side, "#contact-first-name");
  await t.bilde(okt, "kontakt--felt-fokus", { status, velgere: KONTAKTFELT,
    merknad: `Fornavn-feltet i fokus med tekst. Uten fokus: ${tekst(uten)}. Med fokus: ${tekst(await les(okt.side, "#contact-first-name", FELTSTIL))}.` });
}

async function kontaktFeltMusOver(okt) {
  const { status } = await apneSkjema(okt, "/kontakt", "#contact-first-name");
  const merknad = await musOver(okt.side, "#contact-first-name");
  await t.bilde(okt, "kontakt--felt-mus-over", { status, velgere: KONTAKTFELT, merknad: `Musa over fornavn-feltet. ${merknad}` });
}

async function kontaktMeldingFokus(okt) {
  const { status } = await apneSkjema(okt, "/kontakt", "#contact-message");
  await trykk(okt, "#contact-message");
  await okt.side.locator("#contact-message").pressSequentially("Hei! Jeg lurer på hvordan annonseløft virker.", { delay: 10 });
  await iRo(okt.side, "#contact-message");
  await t.bilde(okt, "kontakt--melding-fokus", { status, velgere: { ...KONTAKTFELT, meldingEtikett: 'main label[for="contact-message"]', hjelpetekst: "#contact-message + p" },
    merknad: `Meldingsfeltet (textarea) i fokus med tekst. Med fokus: ${tekst(await les(okt.side, "#contact-message", FELTSTIL))}.` });
}

async function kontaktValideringTom(okt) {
  const { status, stoppet } = await apneSkjema(okt, "/kontakt", "#contact-first-name");
  await trykk(okt, KONTAKTFELT.sendKnapp);
  await okt.side.waitForFunction(() => document.activeElement && document.activeElement.id === "contact-first-name", null, { timeout: 5000 });
  await iRo(okt.side, "#contact-first-name");
  const v = await validering(okt.side, "main form");
  await t.bilde(okt, "kontakt--validering-tom", { status, velgere: KONTAKTFELT,
    merknad: `Trykket «Send melding» med tomme felt. Siden har ingen egne feiltekster for dette (${v.egneFeiltekster.length} synlige); nettleseren stopper sendingen, setter fokus i første ugyldige felt (${v.fokus}) og viser sin egen boble, som ikke kommer med på bilde. Nettleserens meldinger: ${v.ugyldige.join(", ")}. «Emne» og «Etternavn» er ikke påkrevd. Sendt til serveren: ${stoppet.length ? stoppet.join(", ") : "ingenting"}.` });
}

/**
 * Sidens egen feiltekst under meldingsfeltet. Den vises bare når serveren avviser meldingen, så svaret lages i nettleseren:
 * forespørselen til /api/contact stoppes før den går ut og besvares med feilen serveren gir for navn som bare er mellomrom.
 */
async function kontaktFeiltekst(okt) {
  const fanget = [];
  await okt.side.route("**/api/contact", (rute) => {
    fanget.push(rute.request().method());
    return rute.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "Fyll inn navn, en gyldig e-postadresse og en melding." }) });
  });
  const status = await t.ga(okt.side, "/kontakt");
  await hydrert(okt.side, "#contact-first-name");
  await okt.side.fill("#contact-first-name", " ");
  await okt.side.fill("#contact-email", "ola@eksempel");
  await okt.side.fill("#contact-message", " ");
  await trykk(okt, KONTAKTFELT.sendKnapp);
  await synlig(okt.side, KONTAKTFEIL);
  await okt.side.evaluate(() => document.activeElement && document.activeElement.blur());
  await iRo(okt.side, KONTAKTFELT.sendKnapp);
  // Svaret med status 400 er laget her, så nettleserens konsollmelding om det er ventet og tas ut av feillisten
  const ventet = okt.feil.filter((f) => f.includes("status of 400"));
  okt.feil.splice(0, okt.feil.length, ...okt.feil.filter((f) => !ventet.includes(f)));
  await t.bilde(okt, "kontakt--feiltekst", { status, velgere: { ...KONTAKTFELT, hjelpetekst: "#contact-message + p", feiltekst: KONTAKTFEIL },
    merknad: `Sidens egen feiltekst mellom meldingsfeltet og knappen (rød tekst, ingen boks eller ikon). Feltene har bare mellomrom og en e-post uten toppdomene, som nettleseren godtar og serveren avviser. Forespørselen (${fanget.join(", ")}) ble stoppet i nettleseren og besvart med serverens feiltekst, så ingenting ble sendt eller lagret.` });
}

async function kontaktSendMusOver(okt) {
  const { status } = await apneSkjema(okt, "/kontakt", "#contact-first-name");
  const merknad = await musOver(okt.side, KONTAKTFELT.sendKnapp);
  await t.bilde(okt, "kontakt--send-mus-over", { status, velgere: { sendKnapp: KONTAKTFELT.sendKnapp, melding: "#contact-message" }, merknad: `Knappen «Send melding». ${merknad}` });
}

async function kontaktSendFokus(okt) {
  const { status } = await apneSkjema(okt, "/kontakt", "#contact-first-name");
  const antall = await tabTil(okt.side, "#contact-message", KONTAKTFELT.sendKnapp);
  await t.bilde(okt, "kontakt--send-fokus", { status, velgere: { sendKnapp: KONTAKTFELT.sendKnapp, melding: "#contact-message" },
    merknad: `Tastaturfokus på «Send melding» etter ${antall} trykk på Tab fra meldingsfeltet. Fokusring: ${tekst(await fokusring(okt.side))}.` });
}

// ───────────────────────── Tilstander: annonseløft ─────────────────────────

const pakkeTilstand = { ...pakkeVelgere("toppAvListen", PAKKE.toppAvListen), ...pakkeVelgere("fremhevet", PAKKE.fremhevet), ...pakkeVelgere("toppannonse", PAKKE.toppannonse) };

/** Ruller pakkene inn i vinduet og venter til siden står stille. */
async function visPakkene(side) {
  await side.evaluate(() => document.querySelector('main [role="radiogroup"][aria-label="Pakke"]').previousElementSibling.scrollIntoView({ block: "start", behavior: "instant" }));
  await rullRo(side);
}

/** Venter til siden har sluttet å rulle (pakkevalget ruller mykt ned til kassen). */
const rullRo = (side) =>
  side.waitForFunction(() => { const m = (window.__rull ||= { y: -1, like: 0 }); m.like = m.y === scrollY ? m.like + 1 : 0; m.y = scrollY; return m.like >= 4; }, null, { polling: 100, timeout: 6000 });

async function pakkeMusOver(okt) {
  const status = await t.ga(okt.side, "/annonseloft");
  await hydrert(okt.side, PAKKE.fremhevet);
  await visPakkene(okt.side);
  const merknad = await musOver(okt.side, PAKKE.fremhevet);
  await t.bilde(okt, "annonseloft--pakke-mus-over", { status, velgere: pakkeTilstand, merknad: `Musa over pakken «Fremhevet». ${merknad} Gull i innholdet nå: ${await gullfunn(okt.side)}.` });
}

async function pakkeFokus(okt) {
  const status = await t.ga(okt.side, "/annonseloft");
  await hydrert(okt.side, PAKKE.toppAvListen);
  const antall = await tabTil(okt.side, "#boost-listing + p a", PAKKE.toppAvListen);
  await visPakkene(okt.side);
  await t.bilde(okt, "annonseloft--pakke-fokus", { status, velgere: pakkeTilstand,
    merknad: `Tastaturfokus på pakken «Topp av listen» etter ${antall} trykk på Tab fra «Logg inn»-lenken i steg 1. Fokusring: ${tekst(await fokusring(okt.side))}.` });
}

/** Velger «Fremhevet» og venter til siden har rullet ned til kassen. */
async function velgFremhevet(okt) {
  const status = await t.ga(okt.side, "/annonseloft");
  await hydrert(okt.side, PAKKE.fremhevet);
  await trykk(okt, PAKKE.fremhevet);
  await synlig(okt.side, `${PAKKE.fremhevet}[aria-checked="true"]`);
  await rullRo(okt.side);
  await iRo(okt.side, PAKKE.fremhevet);
  return status;
}

async function pakkeValgt(okt) {
  const status = await velgFremhevet(okt);
  await visPakkene(okt.side);
  await t.bilde(okt, "annonseloft--pakke-valgt", { status, velgere: pakkeTilstand,
    merknad: `«Fremhevet» er valgt: mørk ramme på 2 px rundt kortet, og knappen nederst i kortet blir mørk med teksten «Valgt». Siden ruller selv ned til kassen etter valget; her er den rullet tilbake så pakkene vises. Gull i innholdet nå: ${await gullfunn(okt.side)}.` });
}

async function kasseAvkrysset(okt) {
  const status = await velgFremhevet(okt);
  const for1 = await les(okt.side, KASSE.avkrysning, ["accentColor", "width", "height"]);
  await trykk(okt, KASSE.avkrysning);
  await trykk(okt, KASSE.avkrysning2);
  await okt.side.waitForFunction(() => document.querySelectorAll('#kasse input[type="checkbox"]:checked').length === 2, null, { timeout: 5000 });
  await okt.side.evaluate(() => { document.activeElement && document.activeElement.blur(); document.getElementById("kasse").scrollIntoView({ block: "start", behavior: "instant" }); });
  await rullRo(okt.side);
  const knapp = await okt.side.evaluate(() => { const k = document.querySelector("#kasse > button"); return { disabled: k.disabled, tekst: k.innerText }; });
  await t.bilde(okt, "annonseloft--kasse-avkrysset", { status, velgere: KASSE,
    merknad: `Kassen slik siden viser den rett etter at «Fremhevet» er valgt, med begge boksene krysset av. Avkrysningsboksene er nettleserens egne med accent-color ${for1.accentColor} (${for1.width} × ${for1.height}). Knappen «${knapp.tekst}» er ${knapp.disabled ? "fortsatt sperret (halvt gjennomsiktig), fordi ingen annonse kan velges uten innlogging" : "åpen"}. Ingenting er bestilt.` });
}

async function avkrysningFokus(okt) {
  const status = await t.ga(okt.side, "/annonseloft");
  await hydrert(okt.side, PAKKE.toppannonse);
  const antall = await tabTil(okt.side, PAKKE.toppannonse, KASSE.avkrysning);
  await rullRo(okt.side);
  await t.bilde(okt, "annonseloft--avkrysning-fokus", { status, velgere: KASSE,
    merknad: `Tastaturfokus på den første avkrysningsboksen (ikke krysset av) etter ${antall} trykk på Tab fra pakken «Toppannonse». Fokusring: ${tekst(await fokusring(okt.side))}.` });
}

// ───────────────────────── Tilstander: spørsmål og svar, guider ─────────────────────────

async function punktApent(okt) {
  const status = await t.ga(okt.side, "/sporsmal");
  await hydrert(okt.side, "#del-1 .group > button");
  await trykk(okt, "#del-1 .group > button");
  await synlig(okt.side, APENT.svar);
  await iRo(okt.side, APENT.apenIkonring);
  await okt.side.evaluate(() => document.getElementById("del-1").scrollIntoView({ block: "start", behavior: "instant" }));
  await rullRo(okt.side);
  await t.bilde(okt, "sporsmal--punkt-apent", { status, velgere: { h2: "#del-1 h2", gruppe: "#del-1 > div", ...APENT },
    merknad: `Første punkt («Hvordan kjøper jeg et kort?») er åpnet: svaret vises under, ringen rundt plusstegnet blir mørk og plusstegnet dreies 45° til et kryss. Ikon: ${tekst(await les(okt.side, APENT.apentIkon, ["rotate", "transform", "color"]))}.` });
}

async function punktFokus(okt) {
  const status = await t.ga(okt.side, "/sporsmal");
  await hydrert(okt.side, "#del-1 .group > button");
  const antall = await tabTil(okt.side, 'main nav[aria-label="Spørsmål og svar"] a:last-child', "#del-1 .group > button");
  await rullRo(okt.side);
  await t.bilde(okt, "sporsmal--punkt-fokus", { status, velgere: { h2: "#del-1 h2", gruppe: "#del-1 > div", punktKnapp: "#del-1 .group > button", punktTittel: "#del-1 .group > button > span:first-child", punktIkonring: "#del-1 .group > button > span:last-child" },
    merknad: `Tastaturfokus på første punkt etter ${antall} trykk på Tab fra den siste hopplenken. Fokusring: ${tekst(await fokusring(okt.side))}.` });
}

async function hopplenkeMusOver(okt) {
  const status = await t.ga(okt.side, "/sporsmal");
  const lenke = 'main nav[aria-label="Spørsmål og svar"] a';
  await synlig(okt.side, lenke);
  const merknad = await musOver(okt.side, lenke);
  await t.bilde(okt, "sporsmal--hopplenke-mus-over", { status, velgere: { hopplenke: lenke, hopplenkeIkon: `${lenke} svg` }, merknad: `Musa over hopplenken «Kjøpe». ${merknad}` });
}

async function guidekortMusOver(okt) {
  const status = await t.ga(okt.side, "/guider");
  await synlig(okt.side, "main ul.space-y-3 a");
  const merknad = await musOver(okt.side, "main ul.space-y-3 a");
  await t.bilde(okt, "guider--kort-mus-over", { status, velgere: { guidekort: "main ul.space-y-3 a", guidekortTittel: "main ul.space-y-3 a span > span:first-child", guidekortPil: "main ul.space-y-3 a svg" }, merknad: `Musa over det første guidekortet. ${merknad}` });
}

// ───────────────────────── Kjøring ─────────────────────────

(async () => {
  // Nivå A i alle ti vinduer (hele siden i fem av dem), nivå B i fire, de korte juridiske sidene i to
  for (const vindu of ALLE) {
    await steg("login", vindu, login);
    await steg("selg", vindu, selg);
    await steg("annonseloft", vindu, annonseloft);
    if (FIRE.includes(vindu)) await steg("sekundare", vindu, sekundare);
    if (TO.includes(vindu)) await steg("juridiske", vindu, juridiske);
  }
  // Nivå C: hver tilstand i sin egen økt. Mus over bare i pc-vinduer.
  const tilstander = [
    ["login--felt-fokus", TRE, loginFeltFokus],
    ["login--validering-tom", TRE, loginValideringTom],
    ["login--feiltekst", TRE, loginFeiltekst],
    ["login--passord-vist", TRE, loginPassordVist],
    ["login--vis-passord-mus-over", PC(TRE), loginVisPassordMusOver],
    ["login--send-mus-over", PC(TRE), loginSendMusOver],
    ["login--send-fokus", TRE, loginSendFokus],
    ["login--lenke-fokus", TRE, loginLenkeFokus],
    ["register--felt-fokus", TRE, registerFeltFokus],
    ["register--validering-tom", TRE, registerValideringTom],
    ["register--validering-ugyldig", TRE, registerValideringUgyldig],
    ["register--feiltekst", TRE, registerFeiltekst],
    ["kontakt--felt-fokus", TRE, kontaktFeltFokus],
    ["kontakt--felt-mus-over", PC(TRE), kontaktFeltMusOver],
    ["kontakt--melding-fokus", TRE, kontaktMeldingFokus],
    ["kontakt--validering-tom", TRE, kontaktValideringTom],
    ["kontakt--feiltekst", TRE, kontaktFeiltekst],
    ["kontakt--send-mus-over", PC(TRE), kontaktSendMusOver],
    ["kontakt--send-fokus", TRE, kontaktSendFokus],
    ["annonseloft--pakke-mus-over", PC(TRE), pakkeMusOver],
    ["annonseloft--pakke-fokus", TRE, pakkeFokus],
    ["annonseloft--pakke-valgt", TRE, pakkeValgt],
    ["annonseloft--kasse-avkrysset", TRE, kasseAvkrysset],
    ["annonseloft--avkrysning-fokus", TRE, avkrysningFokus],
    ["sporsmal--punkt-apent", TRE, punktApent],
    ["sporsmal--punkt-fokus", TRE, punktFokus],
    ["sporsmal--hopplenke-mus-over", PC(TRE), hopplenkeMusOver],
    ["guider--kort-mus-over", PC(TRE), guidekortMusOver],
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
