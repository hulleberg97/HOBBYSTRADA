"use client";

import { useState } from "react";
import { TELLING_PA, type Besokstall } from "@/lib/besok";

const tall = (n: number) => n.toLocaleString("nb-NO");
const dagKort = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("nb-NO", { day: "numeric", month: "short", timeZone: "UTC" });
const dagLang = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("nb-NO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const kort = "rounded-2xl bg-white ring-1 ring-inset ring-slate-300/70";

function Tall({ navn, verdi, forrige, dager }: { navn: string; verdi: number; forrige?: number; dager: number }) {
  const diff = forrige === undefined ? null : verdi - forrige;
  return (
    <div className={`${kort} p-4 sm:p-5`}>
      <dt className="text-sm text-slate-600">{navn}</dt>
      <dd className="mt-1 text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-slate-950">{tall(verdi)}</dd>
      {diff !== null && (
        <dd className="mt-1 text-sm text-slate-600">
          {diff === 0 ? "Likt med" : `${tall(Math.abs(diff))} ${diff > 0 ? "flere" : "færre"} enn`} de {dager} dagene før
        </dd>
      )}
    </div>
  );
}

/** Søyler per dag. Verdien vises når du peker på eller går til en søyle, og alle tallene står i tabellen under. */
function Dager({ dager }: { dager: Besokstall["dager"] }) {
  const [valgt, setValgt] = useState<number | null>(null);
  const maks = Math.max(1, ...dager.map((d) => d.besok));
  // Toppen av aksen: nærmeste runde tall over høyeste dag
  const trinn = 10 ** Math.floor(Math.log10(maks));
  const topp = [1, 2, 4, 5, 10].map((n) => n * trinn).find((n) => n >= maks) ?? maks;
  const v = valgt === null ? null : dager[valgt];
  return (
    <figure className={`${kort} p-4 sm:p-5`}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-semibold text-slate-950">Besøk per dag</span>
        <span className="min-h-5 text-sm text-slate-600" aria-live="polite">
          {v && (
            <>
              <span className="first-letter:uppercase">{dagLang(v.dag)}</span>: <b className="font-semibold text-slate-950">{tall(v.besok)} besøk</b>, {tall(v.visninger)} sidevisninger
            </>
          )}
        </span>
      </figcaption>
      <div className="mt-4 flex gap-2">
        <div className="flex h-40 flex-col justify-between text-right text-xs leading-none tabular-nums text-slate-600" aria-hidden>
          <span>{tall(topp)}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex h-40 border-b border-t border-slate-300/70" onMouseLeave={() => setValgt(null)}>
            {dager.map((d, i) => (
              <button
                key={d.dag}
                type="button"
                aria-label={`${dagLang(d.dag)}: ${tall(d.besok)} besøk, ${tall(d.visninger)} sidevisninger`}
                onMouseEnter={() => setValgt(i)}
                onFocus={() => setValgt(i)}
                onBlur={() => setValgt(null)}
                onClick={() => setValgt(i)}
                className={`flex h-full min-w-0 flex-1 items-end justify-center px-px ${valgt === i ? "bg-slate-100" : ""}`}
              >
                <span className="block w-full max-w-6 rounded-t-[4px] bg-[var(--blue-500)]" style={{ height: `${(d.besok / topp) * 100}%`, minHeight: d.besok ? 2 : 0 }} />
              </button>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-slate-600" aria-hidden>
            <span>{dagKort(dager[0].dag)}</span>
            <span>I dag</span>
          </div>
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer py-1 text-slate-600 underline underline-offset-2">Vis tallene i en tabell</summary>
        <div className="mt-2">
          <Tabell navn="Tall per dag" kolonner={["Dag", "Besøk", "Sidevisninger"]} rader={[...dager].reverse().map((d) => [dagKort(d.dag), d.besok, d.visninger])} />
        </div>
      </details>
    </figure>
  );
}

function Tabell({ navn, kolonner, rader }: { navn: string; kolonner: string[]; rader: (string | number)[][] }) {
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{navn}</caption>
      <thead>
        <tr className="border-b border-slate-300/70 text-slate-600">
          {kolonner.map((k, i) => (
            <th key={k} scope="col" className={`py-2 align-bottom font-medium ${i ? "pl-3 text-right" : "text-left"}`}>
              {k}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200">
        {rader.map((r) => (
          <tr key={r[0]}>
            {r.map((c, i) =>
              i ? (
                <td key={i} className="py-2 pl-3 text-right tabular-nums text-slate-950">
                  {typeof c === "number" ? tall(c) : c}
                </td>
              ) : (
                <th key={i} scope="row" className="py-2 text-left font-medium text-slate-950">
                  {c}
                </th>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Besøksoversikten. Vises bare på administrasjonssiden. uke/maned er null når tabellen ikke finnes i databasen ennå. */
export function BesokOversikt({ uke, maned }: { uke: Besokstall | null; maned: Besokstall | null }) {
  const [dager, setDager] = useState<7 | 30>(7);
  const t = dager === 7 ? uke : maned;
  if (!t) return <p className={`mt-3 p-6 text-sm text-slate-600 ${kort}`}>Tellingen er ikke satt opp i databasen ennå. Kjør SQL-en «024_besok» i Supabase.</p>;
  return (
    <>
      {!TELLING_PA && (
        <p className={`mt-3 p-4 text-sm font-medium text-slate-950 ${kort}`}>Tellingen er slått av. Den starter igjen når nettsiden spør besøkende om lov.</p>
      )}
      <p className="mt-1 max-w-3xl text-sm text-slate-600">
        Et besøk er at noen kommer inn på nettsiden. Kommer samme person tilbake senere, telles det på nytt. Dine egne besøk telles ikke når du er innlogget.
      </p>
      <div role="group" aria-label="Periode" className="mt-4 flex gap-2">
        {([7, 30] as const).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={dager === n}
            onClick={() => setDager(n)}
            className={`inline-flex h-11 items-center rounded-full px-4 text-sm font-medium tracking-[-0.01em] ${dager === n ? "bg-knapp text-pa-knapp" : "bg-white text-slate-700 ring-1 ring-inset ring-[var(--stroke-control)] hover:bg-slate-50"}`}
          >
            Siste {n} dager
          </button>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tall navn="Besøk" verdi={t.denne.besok} forrige={t.forrige?.besok} dager={dager} />
        <Tall navn="Sidevisninger" verdi={t.denne.visninger} forrige={t.forrige?.visninger} dager={dager} />
        <Tall navn="Nye brukere" verdi={t.denne.brukere} forrige={t.forrige?.brukere} dager={dager} />
        <Tall navn="Nye annonser" verdi={t.denne.annonser} forrige={t.forrige?.annonser} dager={dager} />
      </dl>
      {!t.siden ? (
        <p className={`mt-3 p-6 text-sm text-slate-600 ${kort}`}>Ingen besøk er telt ennå.</p>
      ) : (
        <>
          <div className="mt-3">
            <Dager dager={t.dager} />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <section className={`${kort} p-4 sm:p-5`}>
              <h3 className="font-semibold text-slate-950">Hvor de kommer fra</h3>
              <Tabell navn="Kilder" kolonner={["Kilde", "Besøk", "Åpnet «Legg ut kort»"]} rader={t.kilder.map((k) => [k.navn, k.besok, k.selg])} />
              {!TELLING_PA && <p className="mt-3 text-sm text-slate-600">0 betyr ikke at ingen kom derfra. Besøk telles ikke mens tellingen er av.</p>}
            </section>
            <section className={`${kort} p-4 sm:p-5`}>
              <h3 className="font-semibold text-slate-950">Hva de ser på</h3>
              <Tabell navn="Sider" kolonner={["Side", "Sidevisninger"]} rader={t.sider.map((s) => [s.navn, s.visninger])} />
              {t.mobil !== null && <p className="mt-3 text-sm text-slate-600">{t.mobil} % av besøkene er fra telefon.</p>}
            </section>
          </div>
          {/* Bare de siste to månedene hentes, så startdagen er bare sikker før det finnes en hel forrige måned */}
          {!maned?.forrige && <p className="mt-3 text-sm text-slate-600">Tellingen startet {dagLang(t.siden)}.</p>}
        </>
      )}
    </>
  );
}
