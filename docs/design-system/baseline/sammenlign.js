/* eslint-disable @typescript-eslint/no-require-imports */
// Sammenligner målingene fra to kjøringer av bildeskriptene: «før» og «etter».
// Viser hva som har flyttet seg eller endret form, og hvilke farger som er byttet.
//
//   node sammenlign.js <før-mappe med maal/*.json> <etter-mappe med maal/*.json> [rapportfil.json]
//
// I en fase som bare skal endre farger, skal «plassering og form» være tom.
const fs = require("fs");
const path = require("path");

const [forMappe, etterMappe, rapportfil] = process.argv.slice(2);
if (!forMappe || !etterMappe) { console.error("Bruk: node sammenlign.js <før> <etter> [rapport.json]"); process.exit(1); }

const FORM = ["fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing", "textTransform", "borderTopWidth", "borderTopLeftRadius", "outlineWidth", "outlineStyle", "opacity"];
const FARGE = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "boxShadow", "outlineColor"];
const TOLERANSE = 0.6; // piksler

function les(mappe) {
  const ut = new Map();
  const m = path.join(mappe, "maal");
  for (const f of fs.readdirSync(m).filter((x) => x.endsWith(".json")).sort()) {
    const d = JSON.parse(fs.readFileSync(path.join(m, f), "utf8"));
    for (const r of d.rader) ut.set(`${d.gruppe}/${r.navn}--${r.vindu}${r.utsnitt ? "--utsnitt" : ""}`, r);
  }
  return ut;
}

const A = les(forMappe), B = les(etterMappe);
const side = [], form = [], farger = new Map(), mangler = [], nye = [];
let sammenlignet = 0, elementer = 0;

for (const [nokkel, a] of A) {
  const b = B.get(nokkel);
  if (!b) { mangler.push(nokkel); continue; }
  sammenlignet++;
  for (const k of ["status", "rullX", "hoyde", "sidebredde", "h1", "tittel", "url"]) {
    const ulik = typeof a[k] === "number" && typeof b[k] === "number" ? Math.abs(a[k] - b[k]) > TOLERANSE : a[k] !== b[k];
    if (ulik) side.push({ hvor: nokkel, felt: k, for: a[k], etter: b[k] });
  }
  if ((b.feil || []).length && JSON.stringify(a.feil) !== JSON.stringify(b.feil)) side.push({ hvor: nokkel, felt: "feil", for: a.feil, etter: b.feil });
  for (const [navn, ea] of Object.entries(a.maal || {})) {
    const eb = (b.maal || {})[navn];
    if (!ea && !eb) continue;
    if (!ea || !eb) { form.push({ hvor: nokkel, element: navn, felt: "finnes", for: Boolean(ea), etter: Boolean(eb) }); continue; }
    elementer++;
    for (const k of ["x", "y", "b", "h"]) if (Math.abs(ea[k] - eb[k]) > TOLERANSE) form.push({ hvor: nokkel, element: navn, felt: k, for: ea[k], etter: eb[k] });
    for (const k of ["linjer", "kuttet", "tekst"]) if (ea[k] !== eb[k]) form.push({ hvor: nokkel, element: navn, felt: k, for: ea[k], etter: eb[k] });
    for (const k of FORM) if (ea.stil[k] !== eb.stil[k]) form.push({ hvor: nokkel, element: navn, felt: k, for: ea.stil[k], etter: eb.stil[k] });
    for (const k of FARGE) {
      if (ea.stil[k] === eb.stil[k]) continue;
      const n = `${k}: ${ea.stil[k]}  ->  ${eb.stil[k]}`;
      const v = farger.get(n) || { antall: 0, eksempler: [] };
      v.antall++; if (v.eksempler.length < 3) v.eksempler.push(`${nokkel} · ${navn}`);
      farger.set(n, v);
    }
  }
}
for (const nokkel of B.keys()) if (!A.has(nokkel)) nye.push(nokkel);

const fargeliste = [...farger.entries()].sort((x, y) => y[1].antall - x[1].antall).map(([bytte, v]) => ({ bytte, ...v }));
const rapport = { for: forMappe, etter: etterMappe, bilderSammenlignet: sammenlignet, elementerSammenlignet: elementer, manglerIEtter: mangler, nyeIEtter: nye, side, form, farger: fargeliste };
if (rapportfil) fs.writeFileSync(rapportfil, JSON.stringify(rapport, null, 1) + "\n");

console.log(`Sammenlignet ${sammenlignet} bilder og ${elementer} målte elementer.`);
console.log(`Mangler i «etter»: ${mangler.length}. Nye i «etter»: ${nye.length}.`);
console.log(`Sidenivå (status, høyde, vannrett rulling, overskrift, feil): ${side.length} avvik.`);
for (const s of side.slice(0, 25)) console.log(`  ${s.hvor}: ${s.felt} ${JSON.stringify(s.for)} -> ${JSON.stringify(s.etter)}`);
console.log(`Plassering og form: ${form.length} avvik.`);
const perFelt = {}; for (const f of form) perFelt[f.felt] = (perFelt[f.felt] || 0) + 1;
if (form.length) console.log("  per felt: " + JSON.stringify(perFelt));
for (const f of form.slice(0, 40)) console.log(`  ${f.hvor} · ${f.element}: ${f.felt} ${JSON.stringify(f.for)} -> ${JSON.stringify(f.etter)}`);
console.log(`Fargebytter: ${fargeliste.length} ulike.`);
for (const f of fargeliste.slice(0, 60)) console.log(`  ${String(f.antall).padStart(4)} × ${f.bytte}    (${f.eksempler[0]})`);
