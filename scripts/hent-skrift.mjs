// Henter skriftfilene til Suisse Intl før bygging.
//
// Skriften er lisensiert og ligger derfor IKKE i GitHub (prosjektet er offentlig). Den ekte nettsiden har filene,
// og hvert nye bygg henter dem derfra, så de følger med videre uten å ligge i repoet.
// - Ligger filene der allerede (lokalt, eller ved opplasting med filene), gjøres ingenting.
// - På den ekte siden (Production hos Vercel) stopper bygget hvis filene ikke kan hentes. Da blir forrige versjon stående,
//   i stedet for at siden publiseres uten skriften.
// - Andre steder (lokalt, testadresser) bygges det videre med reserveskrift.
// Mangler filene på den ekte siden også, må de lastes opp på nytt fra designerens pakke (se docs/STATUS.md).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MAPPE = "public/fonts/suisse";
const FILER = ["SuisseIntl-Regular.woff2", "SuisseIntl-Medium.woff2", "SuisseIntl-Semibold.woff2"];
const KILDE = "https://www.hobbystrada.no/fonts/suisse/";
const streng = process.env.VERCEL_ENV === "production";

const erSkrift = (b) => b.length > 10_000 && b.subarray(0, 4).toString("latin1") === "wOF2";

async function hent(fil) {
  for (let forsok = 1; forsok <= 3; forsok++) {
    try {
      const svar = await fetch(KILDE + fil, { signal: AbortSignal.timeout(15_000) });
      if (svar.ok) {
        const data = Buffer.from(await svar.arrayBuffer());
        if (erSkrift(data)) return data;
      }
    } catch {
      // prøver igjen
    }
    await new Promise((r) => setTimeout(r, 1500 * forsok));
  }
  return null;
}

mkdirSync(MAPPE, { recursive: true });
const mangler = [];
for (const fil of FILER) {
  const sti = `${MAPPE}/${fil}`;
  if (existsSync(sti) && erSkrift(readFileSync(sti))) continue;
  const data = await hent(fil);
  if (data) writeFileSync(sti, data);
  else mangler.push(fil);
}

if (mangler.length === 0) console.log("Skrift: Suisse Intl er på plass.");
else if (streng) {
  console.error(`Skrift: fant ikke ${mangler.join(", ")}. Bygget stoppes, så den ekte siden ikke publiseres uten skriften.`);
  process.exit(1);
} else console.warn(`Skrift: fant ikke ${mangler.join(", ")}. Bygger videre med reserveskrift.`);
