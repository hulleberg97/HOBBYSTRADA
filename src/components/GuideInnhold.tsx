import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { GUIDER_LIVE, type Blokk, type Guide } from "@/lib/guider";

/** Linjen øverst mens guidene er utkast. Forsvinner når GUIDER_LIVE settes til true. */
export function UtkastLinje() {
  if (GUIDER_LIVE) return null;
  return (
    <p className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-sm font-semibold text-amber-950">
      Utkast – ikke publisert. Siden er skjult for Google og lenkes ikke fra resten av nettsiden.
    </p>
  );
}

function Punkt({ p }: { p: string | [string, string] }) {
  if (typeof p === "string") return <>{p}</>;
  return (
    <>
      <strong className="font-semibold text-slate-950">{p[0]}</strong> {p[1]}
    </>
  );
}

/** Tabell på brede skjermer, kort under hverandre på telefon. */
function Tabell({ hode, rader }: { hode: string[]; rader: string[][] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl ring-1 ring-inset ring-slate-300/70 sm:block">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead>
            <tr className="bg-slate-100">
              {hode.map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold text-slate-950">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rader.map((r) => (
              <tr key={r[0]} className="border-t border-slate-200 align-top">
                {r.map((c, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="px-4 py-3 font-semibold text-slate-950">
                      {c}
                    </th>
                  ) : (
                    <td key={i} className="px-4 py-3">
                      {c}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 sm:hidden">
        {rader.map((r) => (
          <li key={r[0]} className="rounded-2xl p-4 ring-1 ring-inset ring-slate-300/70">
            <p className="font-semibold text-slate-950">{r[0]}</p>
            <dl className="mt-2 space-y-2 text-[15px]">
              {r.slice(1).map((c, i) => (
                <div key={i}>
                  {hode.length > 2 && <dt className="text-sm font-semibold text-slate-600">{hode[i + 1]}</dt>}
                  <dd>{c}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function Del({ b }: { b: Blokk }) {
  switch (b.type) {
    case "h":
      return <h2 className="!mt-10 font-heading text-h4 font-semibold text-foreground">{b.tekst}</h2>;
    case "p":
      return <p>{b.tekst}</p>;
    case "ol":
      return (
        <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-slate-950">
          {b.punkter.map((p, i) => (
            <li key={i} className="pl-1">
              <Punkt p={p} />
            </li>
          ))}
        </ol>
      );
    case "ul":
      return (
        <ul className="list-disc space-y-2 pl-6 marker:text-slate-400">
          {b.punkter.map((p, i) => (
            <li key={i} className="pl-1">
              <Punkt p={p} />
            </li>
          ))}
        </ul>
      );
    case "tabell":
      return <Tabell hode={b.hode} rader={b.rader} />;
  }
}

export function GuideInnhold({ guide }: { guide: Guide }) {
  return (
    <article className="container-custom max-w-3xl pb-16 pt-10">
      <div className="space-y-4 text-base leading-relaxed text-slate-700">
        <p className="text-lg leading-relaxed text-slate-900">{guide.ingress}</p>
        {guide.blokker.map((b, i) => (
          <Del key={i} b={b} />
        ))}
      </div>
      <nav aria-label="Les videre" className="mt-12 border-t border-slate-300/70 pt-8">
        <h2 className="font-heading text-h4 font-semibold text-foreground">Les videre</h2>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {guide.lenker.map(([href, label]) => (
            <li key={href}>
              <Link
                href={href}
                className="flex min-h-12 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[15px] font-medium tracking-[-0.01em] text-slate-900 ring-1 ring-inset ring-slate-300/70 transition hover:ring-primary"
              >
                {label}
                <ArrowRightIcon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
