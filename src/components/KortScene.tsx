"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, BadgeCheckIcon, CrownIcon, MapPinIcon, PenLineIcon, ShirtIcon, StarIcon } from "lucide-react";
import { ExampleBadge } from "./ExampleBadge";
import { Slab } from "./HeroFan";
import type { KarusellKort } from "./KortKarusell";

/** Hvor ofte scenen går til neste kort av seg selv. På telefon stopper den når noen tar på den, på PC venter den litt og går videre. */
const NESTE_MS = 3800;
/** PC: så lenge står raden stille etter at noen har bladd, dratt eller klikket, før den går videre av seg selv. */
const VENT_PC_MS = 8000;
/**
 * Bevegelsen er en dempet fjær: raden trekkes mot kortet den skal til og bremser mykt inn, uten å sprette.
 * Tallet er hvor stram fjæra er. Høyere tall = raskere. 11 med myk start bruker omtrent 0,8 sekund, 14 omtrent 0,45.
 * Fjæra tar med seg farten raden allerede har, så det blir ikke noe rykk når du slipper den eller klikker midt i en bevegelse.
 */
const STIV_AUTO = 11;
const STIV_HAND = 14;
/** Når raden går av seg selv, glir også målet mykt frem (over så mange sekunder), så bevegelsen starter rolig i stedet for brått. */
const MYK_START_AUTO = 0.11;
/** Det samme for pilklikk og trykk på et sidekort, men kortere, så det fortsatt kjennes umiddelbart. Gjelder ikke når raden slippes i fart. */
const MYK_START_HAND = 0.045;
/** Telefonforsiden: fjæra er så mye slakkere (se gaTil). 0,74 gir omtrent 0,65 sekund for et pilklikk og 1,1 sekund når vifta går selv. */
const ROLIGERE_TELEFON = 0.74;
/** Et sveip som slippes i fart, bæres videre: så mange sekunder av farten legges til før raden velger kortet den lander på. */
const BAER_FARTEN = 0.16;
/** Tiden mellom hvert punkt i den planlagte bevegelsen (sekunder). Nettleseren glir jevnt mellom punktene. */
const PLAN_DT = 1 / 60;
/**
 * BRYTER: false = kortene glir likt hos alle, også når maskinen har «mindre bevegelse» slått på (eierens ønske: PC skal
 * gå slik som telefonen). true = med den innstillingen tones kortene over uten å gli, og piler og klikk bytter uten bevegelse.
 */
const ROLIG_VED_MINDRE_BEVEGELSE = false as boolean;
const rolig = () => ROLIG_VED_MINDRE_BEVEGELSE && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Samme bilde brukes som kort og som fargeskjær i bakgrunnen, så nettleseren henter det bare én gang. */
const BILDE = { width: 300, height: 420, sizes: "174px" } as const;

const wrap = (d: number, n: number) => ((((d + n / 2) % n) + n) % n) - n / 2;
const mod = (i: number, n: number) => ((i % n) + n) % n;
/**
 * Oppsettet av raden. «steg» er avstanden fra kortet i midten til nabokortet, og «steg2» videre til neste kort,
 * begge i prosent av kortets bredde. «s1» og «s2» er hvor mye nabokortet og kortet etter det krymper.
 * På PC står kortene litt lenger fra hverandre, og to kort på hver side er fullt synlige.
 */
const OPPSETT = {
  mobil: { steg: 78, steg2: 68, s1: 0.24, s2: 0.08, d1: 0.28, d2: 0.16 },
  pc: { steg: 88, steg2: 74, s1: 0.18, s2: 0.13, d1: 0.16, d2: 0.2 },
  /** PC-forsiden med tekst til venstre: sidekortene står 10 % lenger inn bak midtkortet, så hele venstre kort får plass uten å gå inn i teksten. */
  pcTett: { steg: 78, steg2: 74, s1: 0.18, s2: 0.13, d1: 0.16, d2: 0.2 },
  /** Telefonforsiden med tekst til venstre: det er bare rundt 20 px på hver side av midtkortet. Sidekortene står derfor nesten helt
   *  bak midtkortet og stikker frem med hele høyden, i stedet for å bli kuttet av kanten. Kortene lenger ut tones bort på stedet. */
  telefonTett: { steg: 20, steg2: 0, s1: 0.18, s2: 0, d1: 0.16, d2: 0 },
  /** Telefonforsiden med overskriften over vifta: tre hele kort i bredden, som på PC. Sidekortene står litt lenger inn bak midtkortet
   *  enn på PC, så begge får plass innenfor skjermen. Kortene lenger ut tones bort på vei ut, så de ikke stikker inn fra kanten. */
  telefonTre: { steg: 70, steg2: 62, s1: 0.18, s2: 0.1, d1: 0, d2: 0 },
} as const;

/** Telefonforsiden: så langt ut til høyre (i prosent av kortets bredde) svinger kortet som er på vei inn eller ut, på det meste. */
const SVING_UT = 72;
/** Telefonforsiden: der på veien mellom midten (0) og høyre stripe (1) er kortet lengst ute. Det er også der kortene bytter plass i bunken. */
const SVING_VED = 0.6;
const SVING_K = Math.log(0.5) / Math.log(SVING_VED);
/**
 * Telefonforsiden: sidekortene står nesten helt bak kortet i midten, og det er bare plass til høyre for vifta (teksten står til venstre).
 * Kortene bytter derfor plass slik man blar i en bunke for hånd: neste kort trekkes ut til høyre fra bak bunken og legges oppå,
 * mens kortet som lå øverst glir litt til venstre og blir liggende bak. Bakover går det motsatt vei: kortet øverst trekkes ut
 * til høyre og legges bak, og forrige kort kommer frem. Kortene bytter plass i bunken mens det ene er trukket ut, så ingen
 * kort hopper foran et annet. Ingenting tones. Kortene to plasser unna står ferdig bak stripene (samme sted, samme størrelse).
 */
function plassTelefon(d: number) {
  const L = OPPSETT.telefonTett;
  const a = Math.abs(d);
  const inn = Math.min(a, 1);
  // Høyre side: i tillegg til den rette veien mellom stripa og midten svinger kortet ut til høyre, mykt i begge ender.
  const sving = d > 0 && d < 1 ? ((1 - Math.cos(2 * Math.PI * Math.pow(d, SVING_K))) / 2) * (SVING_UT - L.steg * SVING_VED) : 0;
  const x = Math.sign(d) * inn * L.steg + sving;
  const skala = 1 - L.s1 * inn;
  // Kortet til venstre for midten ligger øverst til kortet fra høyre er trukket helt ut. Da bytter de plass.
  const overst = d === 0 || (d < 0 && d > SVING_VED - 1);
  const o = a < 2 ? "1.000" : "0.000";
  return {
    transform: `translateX(${x.toFixed(2)}%) scale(${skala.toFixed(4)})`,
    smal: o,
    bred: o,
    zIndex: overst ? "30" : d > 0 && d <= 1 ? "24" : a <= 1 ? "16" : a < 2 ? "12" : "8",
    dim: "0.000",
  };
}

/** Hvor langt fra midten et kort står (0–1 av «steg») på vei mellom midten og nabokortets plass. Se bane() under. */
const BANE_MIDTVEIS = 0.72;
/**
 * Banen fra midten til nabokortets plass. Kortet glir raskt ut fra midten og roligere inn mot nabokortets plass, i stedet for
 * jevnt. Midtveis (a = 0,5) står de to kortene som bytter plass da helt ved siden av hverandre, uten å overlappe, og det er da
 * de bytter rekkefølge (se zIndex i plass()). Før lå de oppå hverandre i byttet, og kortet som kom inn hoppet foran det andre
 * (eieren 17.12.2026: «hakker litt i overgangene»). Kurven er en jevn kubisk kurve: farten i enden er lik farten videre ut
 * (steg2), så det ikke blir rykk der heller. Hvileplassene er uendret.
 */
function bane(a: number, r: number) {
  const m0 = 8 * (BANE_MIDTVEIS - 0.5) + r;
  return (a * a * a - 2 * a * a + a) * m0 + (-2 * a * a * a + 3 * a * a) + (a * a * a - a * a) * r;
}

/**
 * Hvor et kort står når det er «d» plasser fra midten (d = 0 er kortet som er fremme).
 * Forskyvningen er i prosent av kortets egen bredde, så oppsettet følger kortstørrelsen på alle skjermer.
 */
function plass(d: number, pc = false, tett: boolean | "telefon" | "tre" = false) {
  const L = pc ? (tett === "tre" ? OPPSETT.telefonTre : tett === "telefon" ? OPPSETT.telefonTett : tett ? OPPSETT.pcTett : OPPSETT.pc) : OPPSETT.mobil;
  const a = Math.abs(d);
  if (pc && tett === "telefon") return plassTelefon(d);
  // Nabokortene står litt inn bak kortet i midten, så hele kortet med rammen synes. Kortene to plasser unna synes bare på brede skjermer.
  const x = Math.sign(d) * (bane(Math.min(a, 1), L.steg2 / L.steg) * L.steg + Math.max(a - 1, 0) * L.steg2);
  const skala = 1 - L.s1 * Math.min(a, 1) - L.s2 * Math.min(Math.max(a - 1, 0), 1);
  // På telefon tones kortene ut etter nabokortet. På brede skjermer (se .fs-kort i globals.css) synes også kortene to plasser unna.
  // På PC er to kort på hver side helt synlige, og kortet tones bort på vei ut til den tredje plassen.
  const bred = pc ? (a <= 2 ? 1 : Math.max(0, 3 - a)) : a <= 1 ? 1 : a <= 2 ? 1 - 0.45 * (a - 1) : Math.max(0, 0.55 * (3 - a));
  return {
    transform: `translateX(${x.toFixed(2)}%) scale(${skala.toFixed(4)})`,
    smal: (a <= 1 ? 1 : Math.max(0, 2 - a)).toFixed(3),
    bred: tett === "tre" ? (a <= 1 ? 1 : Math.max(0, 2 - a)).toFixed(3) : bred.toFixed(3),
    // Rekkefølgen bytter bare midtveis mellom to plasser, der kortene står ved siden av hverandre (se bane()).
    zIndex: a < 0.5 ? "20" : a < 1.5 ? "16" : a < 2.5 ? "12" : "8",
    dim: (L.d1 * Math.min(a, 1) + L.d2 * Math.min(Math.max(a - 1, 0), 1)).toFixed(3),
  };
}

/** Ikonet følger den første korttypen, med de samme ikonene som på fanene under. */
function TypeIkon({ type }: { type: string }) {
  const cls = "h-[13px] w-[13px] shrink-0";
  if (type.startsWith("Autograf")) return <PenLineIcon className={cls} strokeWidth={1.9} aria-hidden="true" />;
  if (type.startsWith("Patch")) return <ShirtIcon className={cls} strokeWidth={1.9} aria-hidden="true" />;
  if (type.startsWith("Rookie")) return <StarIcon className={cls} strokeWidth={1.9} aria-hidden="true" />;
  if (type.startsWith("Base")) return <BadgeCheckIcon className={cls} strokeWidth={1.9} aria-hidden="true" />;
  return null;
}

/**
 * Scenen øverst på forsiden (telefon): kortene står på rekke i et panel, med kortet i midten størst.
 * Panelet tar farge etter kortet som er fremme, og feltet under viser sett, navn, pris, type og sted.
 * Raden kan dras sidelengs, et trykk på et sidekort henter det frem, og et trykk på kortet i midten eller på feltet åpner annonsen.
 */
/**
 * «apen»: uten den avrundede boksen og fargeskjæret. Kortene står rett på sidens hvite bakgrunn og går helt ut til kantene,
 * og merket «Eksempelannonse» står på hvert kort i stedet for i hjørnet av boksen.
 */
/** «holder»: kortene vises i holderen med navneplate (samme som i kortraden på PC), med «Eksempelannonse» nederst på holderen. */
/**
 * «info»: hvor mye feltet under kortene viser. «full»: sett, sted, navn, pris, korttype og opplag.
 * «kompakt»: én smal linje med navn og sett til venstre og pris og pil til høyre. «ren»: som kompakt, uten ramme og pil, midtstilt.
 */
/**
 * «pc»: utgaven for PC. Større kort med to synlige på hver side, pilknapper ved siden av infolinjen, piltaster på tastaturet,
 * og raden kan dras med musa. Den går av seg selv hele tiden, med en kort pause etter at noen har bladd.
 */
export function KortScene({
  kort,
  apen = false,
  holder = false,
  info = "full",
  pc = false,
  ettSidekort = false,
  tett = false,
}: {
  kort: KarusellKort[];
  apen?: boolean;
  holder?: boolean;
  info?: "full" | "kompakt" | "ren";
  pc?: boolean;
  /** Sett når det bare er plass til ett kort på hver side (PC-oppsettet på telefon). Kortene lenger ut ligger da utenfor
   *  det synlige, og tas ut av tastaturrekkefølgen og skjermleseren (inert) til de kommer inn. De er fortsatt tegnet. */
  ettSidekort?: boolean;
  /** Sidekortene tettere inntil midtkortet. true = PC-forsiden (OPPSETT.pcTett). «telefon» = telefonforsiden med vifta til høyre (OPPSETT.telefonTett). «tre» = telefonforsiden med tre kort i bredden (OPPSETT.telefonTre). */
  tett?: boolean | "telefon" | "tre";
}) {
  const n = kort.length;
  // Raden går rundt uten ende. Med færre enn fire kort gjentas de, så det alltid står et kort på hver side.
  // På PC synes to kort på hver side, så der trengs minst seks plasser.
  const minst = pc ? 6 : 4;
  const plasser = n >= minst ? n : n * Math.ceil(minst / Math.max(n, 1));
  // Hvor langt fingeren må dras for å bla ett kort, i prosent av kortets bredde. På telefonforsiden følger kortet som
  // trekkes inn fra høyre da fingeren omtrent én til én.
  const steg = tett === "telefon" ? 84 : tett === "tre" ? OPPSETT.telefonTre.steg : pc ? OPPSETT.pc.steg : OPPSETT.mobil.steg;
  const [aktiv, setAktiv] = useState(0);
  const bane = useRef<HTMLDivElement>(null);
  const el = useRef<(HTMLAnchorElement | null)[]>([]);
  const pos = useRef(0);
  const brukt = useRef(false);
  const igjen = useRef(0);
  const tone = useRef(0);
  const dim = useRef<(HTMLSpanElement | null)[]>([]);
  /** Satt når trykkbarhet og merker på kortene ikke er oppdatert fordi raden beveget seg (se tegn). */
  const venter = useRef(false);
  const forrige = useRef<{ skjult: boolean | null; z: string; av: boolean | null; fjern: boolean | null; inert: boolean | null; syn: string; dim: string }[]>([]);
  const aktivNaa = useRef(0);
  const bredSkjerm = useRef(false);
  // Fjæra: farten (kort per sekund), kortet raden er på vei til, hvor stram den er, og om den går nå
  const fart = useRef(0);
  const maal = useRef(0);
  const stiv = useRef(STIV_HAND);
  const myk = useRef(0);
  const gaar = useRef(false);
  const draRamme = useRef(0);
  /**
   * Bevegelsen som går nå, regnet ut på forhånd og gitt til nettleseren som animasjoner (Web Animations), så den kjøres av
   * grafikkbrikken og ikke stopper opp om siden har annet å gjøre et øyeblikk (eieren 17.12.2026: vifta hakket på iPhone).
   * «p» er posisjonen for hvert bilde (PLAN_DT sekunder mellom), «anim» animasjonene og «tid» tidtakerne for lag og infolinje.
   */
  const plan = useRef<{ p: number[]; anim: Animation[]; tid: number[]; start: number } | null>(null);
  /**
   * Noen har tatt på raden. På telefon står den stille etter det. På PC venter den litt og går så videre av seg selv,
   * fordi musa ofte hviler over kortene uten at noen bruker dem.
   */
  const merkBrukt = () => {
    brukt.current = true;
    if (!pc) return;
    window.clearTimeout(igjen.current);
    igjen.current = window.setTimeout(() => {
      brukt.current = false;
    }, VENT_PC_MS);
  };
  const dra = useRef<{ x: number; y: number; pos: number; sistX: number; tid: number; fart: number; drar: boolean; steg: number; neste: number } | null>(null);
  const dratt = useRef(false);

  /**
   * Flytter kortene til posisjon «p». Skriver bare det nettleseren kan flytte uten å tegne kortene på nytt
   * (plassering og gjennomsiktighet), og bare når noe faktisk er endret. Det er dette som holder bevegelsen jevn.
   */
  const tegn = (p: number) => {
    pos.current = p;
    const bredt = pc || bredSkjerm.current;
    for (let i = 0; i < plasser; i++) {
      const k = el.current[i];
      if (!k) continue;
      const d = wrap(i - p, plasser);
      const f = forrige.current[i] ?? (forrige.current[i] = { skjult: null, z: "", av: null, fjern: null, inert: null, syn: "", dim: "" });
      // Kortene utenfor det synlige holdes klare (usynlige), så de er ferdig tegnet når de glir inn.
      // Bare i en lang rad skjules de som står lengst unna helt, for å spare minne.
      if (Math.abs(d) > 4.5) {
        if (f.skjult !== true) {
          k.style.visibility = "hidden";
          f.skjult = true;
        }
        continue;
      }
      const s = plass(d, pc, tett);
      const synlighet = bredt ? s.bred : s.smal;
      k.style.transform = s.transform;
      if (f.syn !== synlighet) {
        // Et kort som ikke skal synes får en ørliten synlighet (0,1 %) i stedet for null. Øyet ser det ikke,
        // men nettleseren tegner det ferdig på forhånd, så det ikke må tegnes idet det glir inn.
        k.style.opacity = synlighet === "0.000" ? "0.001" : synlighet;
        f.syn = synlighet;
      }
      if (f.dim !== s.dim) {
        const lag = dim.current[i];
        if (lag) lag.style.opacity = s.dim;
        f.dim = s.dim;
      }
      if (f.skjult !== false) {
        k.style.visibility = "visible";
        f.skjult = false;
      }
      if (f.z !== s.zIndex) {
        k.style.zIndex = s.zIndex;
        f.z = s.zIndex;
      }
      // Bare den eldre utgaven uten holder bruker denne (merket på kortet tones bort på sidekortene)
      if (!holder) k.style.setProperty("--dim", s.dim);
      // Resten (trykkbarhet, merker og tastaturrekkefølge) endrer ikke hvordan kortene ser ut, men får nettleseren til å regne
      // ut stilen på kortene på nytt. Det gjøres derfor først når raden står stille, ikke midt i en bevegelse (eieren 17.12.2026:
      // vifta hakket litt i overgangene). Mens raden beveger seg kan kortene uansett ikke trykkes på som vanlig.
      if (gaar.current || dra.current) {
        venter.current = true;
        continue;
      }
      const av = synlighet === "0.000";
      if (f.av !== av) {
        k.style.pointerEvents = av ? "none" : "";
        f.av = av;
      }
      // data-fjern merker kortene som står to plasser eller mer fra midten. Det følges for seg, for på brede oppsett
      // er disse kortene fortsatt synlige («av» endres først lenger ut), og merket ble da stående igjen på kort som kom inn.
      const fjern = s.smal === "0.000";
      if (f.fjern !== fjern) {
        k.toggleAttribute("data-fjern", fjern);
        f.fjern = fjern;
      }
      // Kort utenfor det synlige er ikke trykkbare eller i tastaturrekkefølgen. På telefonforsiden gjelder det også sidekortene:
      // bare en smal stripe av dem synes, for smal til å være en trykkflate. Et trykk på stripa fanges av raden (se onPointerUp).
      const inertNa = ettSidekort && (tett === "telefon" ? Math.abs(d) >= 0.5 : fjern);
      if (f.inert !== inertNa) {
        k.inert = inertNa;
        f.inert = inertNa;
      }
    }
    if (!gaar.current && !dra.current) venter.current = false;
    const naa = mod(Math.round(p), plasser) % n;
    if (naa !== aktivNaa.current) {
      aktivNaa.current = naa;
      // Infolinjen bytter tekst midt i bevegelsen. Som lav prioritet, så nettleseren tegner kortene først.
      startTransition(() => setAktiv(naa));
    }
  };
  /** Hvor raden står nå. Midt i en planlagt bevegelse leses det av animasjonen som går. */
  const naaPos = () => {
    const pl = plan.current;
    if (!pl) return pos.current;
    const t = pl.anim[0]?.currentTime;
    const ms = typeof t === "number" ? t : performance.now() - pl.start;
    const k = Math.max(0, ms / 1000 / PLAN_DT);
    const i = Math.min(pl.p.length - 1, Math.floor(k));
    const j = Math.min(pl.p.length - 1, i + 1);
    return pl.p[i] + (pl.p[j] - pl.p[i]) * (k - i);
  };
  /** Farten (kort per sekund) i den planlagte bevegelsen akkurat nå. */
  const naaFart = () => {
    const pl = plan.current;
    if (!pl) return 0;
    const t = pl.anim[0]?.currentTime;
    const ms = typeof t === "number" ? t : performance.now() - pl.start;
    const i = Math.min(pl.p.length - 2, Math.max(0, Math.floor(ms / 1000 / PLAN_DT)));
    return i < 0 ? 0 : (pl.p[i + 1] - pl.p[i]) / PLAN_DT;
  };
  /** Avslutter den planlagte bevegelsen der den er: kortene får stilen for posisjonen nå, og animasjonene fjernes. */
  const avbrytPlan = () => {
    const pl = plan.current;
    if (!pl) return;
    const p = naaPos();
    fart.current = naaFart();
    plan.current = null;
    pl.tid.forEach((t) => window.clearTimeout(t));
    // Stilen skrives før animasjonene fjernes, så kortene ikke hopper et øyeblikk
    forrige.current = [];
    tegn(p);
    pl.anim.forEach((x) => x.cancel());
  };
  /**
   * Regner ut fjærbevegelsen fra der raden står til kort «mal» (samme fjær som før), og gir den til nettleseren som én
   * animasjon per kort. Lag (z-index) og infolinjen byttes med tidtakere på riktig tidspunkt. Når bevegelsen er ferdig,
   * får kortene sin faste stil og animasjonene fjernes.
   */
  const kjorPlan = (fra: number, v0: number, mal: number, w: number, mykT: number) => {
    const P = [fra];
    let p = fra, v = v0, f = fra;
    for (let i = 0; i < 4 / PLAN_DT; i++) {
      f = mykT > 0 ? mal + (f - mal) * Math.exp(-PLAN_DT / mykT) : mal;
      const d = p - f;
      const tmp = (v + w * d) * PLAN_DT;
      const e = Math.exp(-w * PLAN_DT);
      p = f + (d + tmp) * e;
      v = (v - w * tmp) * e;
      if (Math.abs(p - mal) < 0.0006 && Math.abs(v) < 0.012 && Math.abs(f - mal) < 0.0006) break;
      P.push(p);
    }
    P.push(mal);
    if (P.length < 3) return tegn(mal);
    const varer = (P.length - 1) * PLAN_DT * 1000;
    const bredt = pc || bredSkjerm.current;
    const anim: Animation[] = [];
    const tid: number[] = [];
    const nyPlan = { p: P, anim, tid, start: performance.now() };
    // Kortene får synlighet, lag og stil for startpunktet først (uten å vente på at raden står stille)
    gaar.current = true;
    tegn(fra);
    for (let i = 0; i < plasser; i++) {
      const k = el.current[i];
      if (!k) continue;
      const ds = P.map((q) => wrap(i - q, plasser));
      if (Math.min(...ds.map(Math.abs)) > 4.5) continue;
      k.style.visibility = "visible";
      const f0 = forrige.current[i];
      if (f0) f0.skjult = false;
      const rammer = ds.map((d) => {
        const s = plass(d, pc, tett);
        const o = bredt ? s.bred : s.smal;
        return { transform: s.transform, opacity: o === "0.000" ? "0.001" : o };
      });
      anim.push(k.animate(rammer, { duration: varer, easing: "linear", fill: "forwards" }));
      // Lag: byttes på tidspunktet kortet krysser grensen (se zIndex i plass())
      let zForr = plass(ds[0], pc, tett).zIndex;
      ds.forEach((d, j) => {
        const z = plass(d, pc, tett).zIndex;
        if (z === zForr) return;
        zForr = z;
        tid.push(
          window.setTimeout(() => {
            k.style.zIndex = z;
            const f1 = forrige.current[i];
            if (f1) f1.z = z;
          }, j * PLAN_DT * 1000),
        );
      });
    }
    // Infolinjen bytter når kortet i midten bytter
    let aForr = mod(Math.round(fra), plasser) % n;
    P.forEach((q, j) => {
      const a = mod(Math.round(q), plasser) % n;
      if (a === aForr) return;
      aForr = a;
      tid.push(
        window.setTimeout(() => {
          aktivNaa.current = a;
          startTransition(() => setAktiv(a));
        }, j * PLAN_DT * 1000),
      );
    });
    plan.current = nyPlan;
    anim[0]?.addEventListener("finish", () => {
      if (plan.current !== nyPlan) return;
      plan.current = null;
      tid.forEach((t) => window.clearTimeout(t));
      gaar.current = false;
      fart.current = 0;
      forrige.current = [];
      tegn(mal);
      anim.forEach((x) => x.cancel());
    });
  };
  /** Sender raden til kort «mal». Går den allerede, fortsetter den derfra med farten den har. */
  const gaTil = (mal: number, w = STIV_HAND, startfart?: number, mykStart = startfart === undefined ? MYK_START_HAND : 0) => {
    const varGaaende = !!plan.current;
    avbrytPlan();
    maal.current = mal;
    // Telefonforsiden: kortet svinger ut og inn igjen, en lengre vei enn en ren glidning. Det trenger litt lengre tid for å se rolig ut.
    stiv.current = tett === "telefon" ? w * ROLIGERE_TELEFON : w;
    myk.current = tett === "telefon" ? mykStart * 1.4 : mykStart;
    if (startfart !== undefined) fart.current = startfart;
    else if (!varGaaende) fart.current = 0;
    if (rolig()) {
      gaar.current = false;
      fart.current = 0;
      return tegn(mal);
    }
    if (mal === pos.current && fart.current === 0) {
      gaar.current = false;
      return tegn(mal);
    }
    // Midt i en bevegelse starter den nye fra der kortene er, med farten de har, uten myk start
    kjorPlan(pos.current, fart.current, mal, stiv.current, varGaaende ? 0 : myk.current);
  };
  /** Stopper raden der den står (noen har tatt tak i den). */
  const stopp = () => {
    avbrytPlan();
    gaar.current = false;
    fart.current = 0;
  };

  /**
   * Bytte uten glidning, for dem som har slått på «mindre bevegelse» på maskinen: raden tones ut, kortene bytter plass
   * mens den er usynlig, og den tones inn igjen. Vifta går dermed av seg selv hos alle, også med den innstillingen.
   */
  const byttRolig = (mal: number) => {
    const b = bane.current;
    if (!b) return tegn(mal);
    window.clearTimeout(tone.current);
    b.style.transition = "opacity 220ms ease";
    b.style.opacity = "0";
    tone.current = window.setTimeout(() => {
      tegn(mal);
      b.style.opacity = "";
    }, 230);
  };

  useEffect(() => {
    if (plasser < 2) return;
    const klokke = window.setInterval(() => {
      if (brukt.current || dra.current || document.hidden) return;
      // Skjult utgave (telefonutgaven på PC og omvendt) står stille: den har ingen størrelse på skjermen
      const r = bane.current?.getBoundingClientRect();
      if (!r || r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) return;
      const neste = Math.round(plan.current ? maal.current : pos.current) + 1;
      if (rolig()) byttRolig(neste);
      else gaTil(neste, STIV_AUTO, undefined, MYK_START_AUTO);
    }, NESTE_MS);
    return () => {
      window.clearInterval(klokke);
      window.clearTimeout(igjen.current);
      window.clearTimeout(tone.current);
      cancelAnimationFrame(draRamme.current);
      const pl = plan.current;
      if (pl) {
        pl.tid.forEach((t) => window.clearTimeout(t));
        pl.anim.forEach((x) => x.cancel());
        plan.current = null;
      }
    };
    // gaTil og tegn bruker bare refs, så klokken settes opp én gang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plasser]);

  useEffect(() => {
    // Smal eller bred skjerm avgjør hvor mange sidekort som synes. Følger med når vinduet endrer størrelse.
    const mq = window.matchMedia("(min-width: 700px)");
    const oppdater = () => {
      bredSkjerm.current = mq.matches;
      forrige.current = [];
      if (!gaar.current) tegn(pos.current);
    };
    oppdater();
    mq.addEventListener("change", oppdater);
    // Bildene pakkes ut på forhånd, så et kort ikke må vente på bildet sitt idet det glir inn
    const r = bane.current?.getBoundingClientRect();
    if (r && r.width > 0) bane.current?.querySelectorAll("img").forEach((b) => b.decode?.().catch(() => {}));
    return () => mq.removeEventListener("change", oppdater);
    // tegn bruker bare refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plasser]);

  // Kortene lages én gang. Når infolinjen bytter tekst midt i en bevegelse, trenger ikke kortene å bli regnet ut på nytt.
  const kortene = useMemo(
    () => 
      Array.from({ length: plasser }, (_, i) => {
          const x = kort[i % n];
          const s = plass(wrap(i, plasser), pc, tett);
          const kopi = i >= n;
          return (
            <Link
              key={i}
              ref={(a) => {
                el.current[i] = a;
              }}
              href={x.href}
              prefetch={false}
              draggable={false}
              className="fs-kort"
              aria-label={`${x.navn}, ${x.pris}`}
              aria-hidden={kopi ? "true" : undefined}
              tabIndex={kopi ? -1 : undefined}
              data-fjern={s.smal === "0.000" ? "" : undefined}
              inert={ettSidekort && (tett === "telefon" ? Math.abs(wrap(i, plasser)) >= 0.5 : s.smal === "0.000") ? true : undefined}
              style={{ transform: s.transform, zIndex: Number(s.zIndex), visibility: s.bred === "0.000" ? "hidden" : undefined, ["--dim" as string]: s.dim, ["--o" as string]: s.smal, ["--o2" as string]: s.bred }}
              onClick={(e) => {
                // Et trykk på et sidekort henter det frem. Bare kortet i midten åpner annonsen.
                const p = naaPos();
                const d = wrap(i - p, plasser);
                if (Math.abs(d) < 0.3) return;
                e.preventDefault();
                merkBrukt();
                gaTil(Math.round(p + d));
              }}
              onFocus={() => {
                // Tastatur: kortet som får fokus hentes frem
                const p = naaPos();
                const d = wrap(i - p, plasser);
                if (Math.abs(d) >= 0.3 && !dra.current) {
                  merkBrukt();
                  gaTil(Math.round(p + d));
                }
              }}
            >
              {holder && x.l ? (
                <Slab l={x.l} eager={i === 0} lasting="eager" speil={false} eksMerke={x.visEks !== false} sizes={pc ? "(max-width: 1023px) 40vw, 420px" : undefined} />
              ) : (
                <>
                  <Image src={x.src} alt="" {...BILDE} loading="eager" preload={i === 0} fetchPriority={i === 0 ? "high" : "low"} draggable={false} />
                  {apen && x.eksempel && (
                    <span className="fs-kortmerke eks-rad">
                      <ExampleBadge />
                    </span>
                  )}
                </>
              )}
              <span
                ref={(a) => {
                  dim.current[i] = a;
                }}
                className="fs-dim"
                style={{ opacity: s.dim }}
                aria-hidden="true"
              />
            </Link>
          );
        })
    ,
    // Klikk og fokus bruker bare refs og funksjoner som ikke endrer seg
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kort, plasser, pc, holder, apen],
  );

  if (!n) return null;
  const k = kort[aktiv];
  const flytt = (vei: number) => {
    merkBrukt();
    // Flere raske klikk etter hverandre teller alle: neste kort regnes fra dit raden er på vei
    gaTil((plan.current ? maal.current : Math.round(pos.current)) + vei);
  };
  const infolinje = (
    <Link href={k.href} prefetch={false} className="fs-info">
      {info === "full" ? (
        <span key={aktiv} className="fs-inn">
          <span className="fs-rad">
            <small>{k.sett}</small>
            {k.sted && (
              <em>
                <MapPinIcon className="h-[13px] w-[13px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
                {k.sted}
              </em>
            )}
          </span>
          <span className="fs-rad fs-hoved">
            <b>{k.navn}</b>
            <strong>{k.pris}</strong>
          </span>
          <span className="fs-rad fs-bunn">
            <span className="fs-fakta">
              {(k.type || k.opplag) && (
                <span className="fk-type">
                  {k.type && <TypeIkon type={k.type} />}
                  {k.type && <span>{k.type}</span>}
                  {k.opplag && <u>{k.type ? `· ${k.opplag}` : `Opplag ${k.opplag}`}</u>}
                </span>
              )}
              {k.loft && (
                <span title={k.loft} className="inline-flex shrink-0 items-center gap-1 rounded-[4px] bg-accent px-2 py-1 text-[11px] font-semibold text-accent-foreground">
                  {k.loft === "Toppannonse" && <CrownIcon className="h-3 w-3" aria-hidden="true" />}
                  Annonseløft
                </span>
              )}
            </span>
            <i aria-hidden="true">
              <ArrowRightIcon className="h-4 w-4" />
            </i>
          </span>
        </span>
      ) : (
        <span key={aktiv} className="fs-inn fs-k">
          <b>{k.navn}</b>
          <small>
            <span className="fs-k-sett">{k.sett}</span>
            {/* Betalt plassering merkes alltid (markedsføringsloven § 8) */}
            {k.loft && (
              <span title={k.loft} className="fs-k-loft">
                {k.loft === "Toppannonse" && <CrownIcon className="h-3 w-3" aria-hidden="true" />}
                Annonseløft
              </span>
            )}
          </small>
          <strong>{k.pris}</strong>
          <i aria-hidden="true">
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </i>
        </span>
      )}
    </Link>
  );
  return (
    <section
      className="fs"
      data-apen={apen ? "" : undefined}
      data-holder={holder ? "" : undefined}
      data-info={info === "full" ? undefined : info}
      data-pc={pc ? "" : undefined}
      aria-roledescription="karusell"
      aria-label="Utvalgte annonser"
      onKeyDown={
        pc
          ? (e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              flytt(e.key === "ArrowLeft" ? -1 : 1);
            }
          : undefined
      }
    >
      {!apen && (
        <>
          {/* Fargeskjæret: kortet som er fremme ligger uskarpt bak et lyst slør */}
          <div className="fs-farge" aria-hidden="true">
            {kort.map((x, i) => (
              <Image key={x.href} src={x.src} alt="" {...BILDE} loading="eager" fetchPriority="low" data-aktiv={i === aktiv ? "true" : undefined} />
            ))}
          </div>
          {k.eksempel && (
            <span className="fs-merke eks-rad">
              <ExampleBadge />
            </span>
          )}
        </>
      )}
      <div
        ref={bane}
        className="fs-bane"
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          stopp();
          const b = el.current[0]?.offsetWidth ?? 150;
          dra.current = { x: e.clientX, y: e.clientY, pos: pos.current, sistX: e.clientX, tid: e.timeStamp, fart: 0, drar: false, steg: (b * steg) / 100, neste: pos.current };
          dratt.current = false;
        }}
        onPointerMove={(e) => {
          const d = dra.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (!d.drar) {
            if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
            d.drar = true;
            dratt.current = true;
            merkBrukt();
            bane.current?.setPointerCapture?.(e.pointerId);
          }
          const dt = Math.max(1, e.timeStamp - d.tid);
          d.fart = 0.7 * ((e.clientX - d.sistX) / dt) + 0.3 * d.fart;
          d.sistX = e.clientX;
          d.tid = e.timeStamp;
          // Flere musebevegelser kan komme mellom to bilder. Raden tegnes én gang per bilde, med den siste.
          d.neste = d.pos - dx / d.steg;
          if (!draRamme.current) {
            draRamme.current = requestAnimationFrame(() => {
              draRamme.current = 0;
              if (dra.current?.drar) tegn(dra.current.neste);
            });
          }
        }}
        onPointerUp={(e) => {
          const d = dra.current;
          dra.current = null;
          if (venter.current && !gaar.current) tegn(pos.current);
          if (!d?.drar) {
            // Et trykk midt i en bevegelse stoppet raden: den faller på plass på nærmeste kort
            if (d && pos.current !== Math.round(pos.current)) gaTil(Math.round(pos.current));
            else if (d && tett === "telefon") {
              // Telefonforsiden: et trykk på stripa av et sidekort henter det kortet frem
              const midt = el.current[mod(Math.round(pos.current), plasser)]?.getBoundingClientRect();
              if (midt && (e.clientX < midt.left || e.clientX > midt.right)) {
                merkBrukt();
                gaTil(Math.round(pos.current) + (e.clientX < midt.left ? -1 : 1));
                // Nettleseren kan flytte et fingertrykk til nærmeste lenke (kortet i midten). Klikket som følger, skal ikke åpne annonsen.
                dratt.current = true;
              }
            }
            return;
          }
          cancelAnimationFrame(draRamme.current);
          draRamme.current = 0;
          pos.current = d.neste;
          // Sluppet i fart: raden går ett kort videre i den retningen, ellers til nærmeste kort.
          // Fjæra starter med farten hånden hadde, så raden fortsetter i ett drag uten rykk.
          const slipp = e.timeStamp - d.tid < 90 ? d.fart : 0;
          const startfart = Math.max(-14, Math.min(14, (-slipp * 1000) / d.steg));
          // Farten bæres litt videre før raden velger kort. Et tydelig sveip går alltid minst ett kort i sveipets retning.
          let mal = Math.round(pos.current + startfart * BAER_FARTEN);
          if (Math.abs(slipp) > 0.35) mal = slipp < 0 ? Math.max(mal, Math.floor(pos.current) + 1) : Math.min(mal, Math.ceil(pos.current) - 1);
          gaTil(Math.max(Math.round(d.pos) - 2, Math.min(Math.round(d.pos) + 2, mal)), STIV_HAND, startfart);
        }}
        onPointerCancel={() => {
          // Nettleseren tok over (siden rulles opp eller ned): raden faller på plass på nærmeste kort
          cancelAnimationFrame(draRamme.current);
          draRamme.current = 0;
          if (dra.current?.drar) gaTil(Math.round(pos.current));
          dra.current = null;
          // Står raden stille, oppdateres trykkbarhet og merker som ventet mens den ble dratt
          if (venter.current && !gaar.current) tegn(pos.current);
        }}
        onClickCapture={(e) => {
          if (!dratt.current) return;
          dratt.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {kortene}
      </div>
      {pc ? (
        <div className="fs-styr">
          <button type="button" className="fs-pil" aria-label="Forrige kort" onClick={() => flytt(-1)}>
            <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          {infolinje}
          <button type="button" className="fs-pil" aria-label="Neste kort" onClick={() => flytt(1)}>
            <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        infolinje
      )}
    </section>
  );
}
