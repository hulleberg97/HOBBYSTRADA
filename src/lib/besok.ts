/** Besøkstall: hvilke sider og kilder som telles, og utregningen til oversikten i admin.
 *  Det lagres bare summer per dag (tabellen besok_dag), aldri noe om den enkelte besøkende. */

/** Av fra 27.12.2026: Låvlis tekst forutsetter at den besøkende har sagt ja, og nettsiden spør ikke ennå. Ikke slå på før samtykket er bygget. */
export const TELLING_PA: boolean = false;

export const SIDER = {
  forside: "Forsiden",
  marked: "Markedet",
  annonse: "Annonser",
  selg: "Legg ut kort",
  "logg-inn": "Logg inn",
  konkurranse: "Konkurransen",
  guider: "Guider",
  annet: "Andre sider",
} as const;
export type Side = keyof typeof SIDER;

export const KILDER = {
  instagram: "Instagram",
  "instagram-annonse": "Instagram, betalt annonse",
  facebook: "Facebook",
  "facebook-annonse": "Facebook, betalt annonse",
  tiktok: "TikTok",
  "tiktok-annonse": "TikTok, betalt annonse",
  youtube: "YouTube",
  google: "Google-søk",
  "google-annonse": "Google, betalt annonse",
  sok: "Andre søkemotorer",
  direkte: "Direkte eller ukjent",
  annet: "Andre nettsider",
} as const;
export type Kilde = keyof typeof KILDER;
/** Disse står alltid i tabellen, også med 0 besøk. De andre vises bare når de har tall. */
const ALLTID: readonly string[] = ["instagram", "facebook", "tiktok", "google"];

/** Hvilken gruppe en side hører til, eller null for sider som ikke telles (admin). */
export function sideFor(sti: string): Side | null {
  const del = sti.split("/")[1] ?? "";
  if (del === "admin" || del === "privat") return null;
  if (!del) return "forside";
  if (del === "marked" || del === "sok" || del === "solgt") return "marked";
  if (del === "annonse") return "annonse";
  if (del === "selg") return "selg";
  if (del === "auth") return "logg-inn";
  if (del === "konkurranse") return "konkurranse";
  if (del === "guider") return "guider";
  return "annet";
}

const STEDER: [RegExp, Kilde][] = [
  [/(^|\.)instagram\.com$|^instagram$|^ig$/, "instagram"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.(com|me)$|^facebook$|^fb$|^com\.facebook/, "facebook"],
  [/(^|\.)tiktok\.com$|^tiktok$/, "tiktok"],
  [/(^|\.)youtube\.com$|^youtu\.be$|^youtube$/, "youtube"],
  [/^(www\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$|^google$|^com\.google\.android\.googlequicksearchbox$/, "google"],
  [/(^|\.)(bing|duckduckgo|yahoo|ecosia|qwant|kvasir)\.(com|org|no)$|^search\.brave\.com$/, "sok"],
];
const BETALT = /^(annonse|cpc|ppc|paid|paid_social|paidsocial|ads?)$/;

/** Kilden til et besøk: først merkingen i lenken (utm_source), så nettstedet det ble klikket fra. */
export function kildeFor(sok: string, fra: string): Kilde {
  const p = new URLSearchParams(sok);
  const merket = (p.get("utm_source") ?? "").trim().toLowerCase();
  let sted = merket;
  if (!sted) {
    try {
      sted = new URL(fra).hostname.toLowerCase();
    } catch {}
  }
  const funnet = STEDER.find(([m]) => m.test(sted))?.[1];
  if (p.has("gclid") || p.has("gbraid") || p.has("wbraid")) return "google-annonse";
  if (BETALT.test((p.get("utm_medium") ?? "").trim().toLowerCase()) && funnet && `${funnet}-annonse` in KILDER) return `${funnet}-annonse` as Kilde;
  return funnet ?? (sted ? "annet" : "direkte");
}

export type BesokRad = { dag: string; side: string; kilde: string; enhet: string; besok: number; visninger: number };
export type Periode = { besok: number; visninger: number; brukere: number; annonser: number };
export type Besokstall = {
  /** Første dag med tall, eller null når ingenting er telt ennå. */
  siden: string | null;
  denne: Periode;
  forrige: Periode | null;
  dager: { dag: string; besok: number; visninger: number }[];
  kilder: { navn: string; besok: number; selg: number }[];
  sider: { navn: string; visninger: number }[];
  mobil: number | null;
};

const osloDag = (d: Date) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" });
/** Flytter en dato (ÅÅÅÅ-MM-DD) n dager. Regner i UTC, så sommertid ikke gir hopp. */
const flytt = (dag: string, n: number) => new Date(Date.parse(`${dag}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Tallene for de siste antall dagene, i dag medregnet. Forrige periode er like lang, og vises bare når den er målt i sin helhet. */
export function regnBesok(rader: BesokRad[], brukere: string[], annonser: string[], na: Date, antall: number): Besokstall {
  const idag = osloDag(na);
  const fra = flytt(idag, 1 - antall);
  const forrigeFra = flytt(fra, -antall);
  const siden = rader.length ? rader.reduce((a, r) => (r.dag < a ? r.dag : a), rader[0].dag) : null;
  const mellom = (a: string, b: string) => (d: string) => d >= a && d < b;
  const periode = (a: string, b: string): Periode => {
    const inne = mellom(a, b);
    const r = rader.filter((x) => inne(x.dag));
    const tell = (l: string[]) => l.filter((d) => inne(osloDag(new Date(d)))).length;
    return { besok: sum(r, "besok"), visninger: sum(r, "visninger"), brukere: tell(brukere), annonser: tell(annonser) };
  };
  const slutt = flytt(idag, 1);
  const na_ = rader.filter((r) => r.dag >= fra && r.dag < slutt);
  const alleBesok = sum(na_, "besok");
  return {
    siden,
    denne: periode(fra, slutt),
    forrige: siden && siden <= forrigeFra ? periode(forrigeFra, fra) : null,
    dager: Array.from({ length: antall }, (_, i) => {
      const dag = flytt(fra, i);
      const r = na_.filter((x) => x.dag === dag);
      return { dag, besok: sum(r, "besok"), visninger: sum(r, "visninger") };
    }),
    kilder: Object.entries(KILDER)
      .map(([k, navn]) => {
        const r = na_.filter((x) => x.kilde === k);
        return { k, navn, besok: sum(r, "besok"), selg: sum(r.filter((x) => x.side === "selg"), "visninger") };
      })
      .filter((x) => x.besok || x.selg || ALLTID.includes(x.k))
      .sort((a, b) => b.besok - a.besok)
      .map(({ navn, besok, selg }) => ({ navn, besok, selg })),
    sider: Object.entries(SIDER)
      .map(([k, navn]) => ({ navn, visninger: sum(na_.filter((x) => x.side === k), "visninger") }))
      .filter((s) => s.visninger)
      .sort((a, b) => b.visninger - a.visninger),
    mobil: alleBesok ? Math.round((sum(na_.filter((r) => r.enhet === "telefon"), "besok") / alleBesok) * 100) : null,
  };
}
const sum = (r: BesokRad[], felt: "besok" | "visninger") => r.reduce((a, x) => a + x[felt], 0);
