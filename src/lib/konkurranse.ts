/** Hvem som er med i konkurransen, regnet ut fra annonsene etter punkt 3, 5 og 6 i vilkårene (/konkurranse).
 *  Listen lagres ikke noe sted. Den regnes ut på nytt hver gang administrasjonssiden åpnes. */
export const KONKURRANSE_START = "2026-12-24T00:00:00+01:00";
/** Fristen er 30. januar 2027 kl. 23.59, så hele det minuttet er med. */
export const KONKURRANSE_SLUTT = "2027-01-31T00:00:00+01:00";

type Rad = {
  slug: string;
  title: string;
  status: string;
  created_at: string;
  owner_id: string | null;
  owner_listing?: boolean | null;
  seller_name?: string | null;
  contact_name?: string | null;
  contact_email?: string | null;
};
export type KonkurranseAnnonse = { slug: string; title: string; status: string; dato: string };
export type Deltaker = { id: string; navn: string; epost: string; med: boolean; annonser: KonkurranseAnnonse[] };

/** Godkjente annonser gir en plass i trekningen, også når kortet er solgt. */
const GYLDIG = ["active", "sold"];

/** Én linje per person. med = minst én godkjent annonse i perioden. Resten venter på godkjenning, eller har bare skjulte eller avviste annonser. */
export function finnDeltakere(rader: Rad[], navn: Map<string, string>, utenom: string): Deltaker[] {
  const fra = Date.parse(KONKURRANSE_START);
  const til = Date.parse(KONKURRANSE_SLUTT);
  const alle = new Map<string, Deltaker>();
  for (const r of [...rader].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))) {
    const tid = Date.parse(r.created_at);
    if (!r.owner_id || r.owner_id === utenom || r.owner_listing || tid < fra || tid >= til) continue;
    const d = alle.get(r.owner_id) ?? { id: r.owner_id, navn: navn.get(r.owner_id) || r.contact_name || r.seller_name || "Ukjent", epost: r.contact_email ?? "", med: false, annonser: [] };
    d.annonser.push({ slug: r.slug, title: r.title, status: r.status, dato: r.created_at });
    d.med ||= GYLDIG.includes(r.status);
    alle.set(r.owner_id, d);
  }
  return [...alle.values()].sort((a, b) => Number(b.med) - Number(a.med));
}
