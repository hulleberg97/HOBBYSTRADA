import Link from "next/link";
import type { Deltaker } from "@/lib/konkurranse";

const STATUS: Record<string, string> = { active: "Til salgs", sold: "Solgt", pending: "Venter på godkjenning", hidden: "Skjult", rejected: "Avvist" };
const dag = (d: string) => new Date(d).toLocaleString("nb-NO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" });

function Liste({ deltakere, nummer }: { deltakere: Deltaker[]; nummer?: boolean }) {
  return (
    <ol className="mt-3 divide-y divide-slate-200 rounded-2xl bg-white ring-1 ring-inset ring-slate-300/70">
      {deltakere.map((d, i) => (
        <li key={d.id} className="grid gap-x-6 gap-y-2 p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="min-w-0">
            <p className="font-semibold text-slate-950">
              {nummer && <span className="mr-2 tabular-nums text-slate-500">{i + 1}.</span>}
              {d.navn}
            </p>
            {d.epost && (
              <a href={`mailto:${d.epost}`} className="mt-0.5 block break-all text-sm text-slate-600 underline underline-offset-2">
                {d.epost}
              </a>
            )}
          </div>
          <ul className="min-w-0 space-y-1.5 text-sm">
            {d.annonser.map((a) => (
              <li key={a.slug}>
                {a.status === "active" || a.status === "sold" ? (
                  <Link href={`/annonse/${a.slug}`} className="font-medium text-slate-950 underline underline-offset-2">
                    {a.title}
                  </Link>
                ) : (
                  <span className="font-medium text-slate-950">{a.title}</span>
                )}
                <span className="block text-slate-600">
                  {STATUS[a.status] ?? a.status} · lagt ut {dag(a.dato)}
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

/** Oversikt over deltakerne i konkurransen. Vises bare på administrasjonssiden. */
export function KonkurranseOversikt({ deltakere }: { deltakere: Deltaker[] }) {
  const med = deltakere.filter((d) => d.med);
  const ikkeEnna = deltakere.filter((d) => !d.med);
  return (
    <>
      <p className="mt-1 text-sm text-slate-600">
        Alle som har lagt ut kort fra 24. desember til og med 30. januar. Hver person har én vinnersjanse, uansett antall annonser. Trekning 31. januar.{" "}
        <Link href="/konkurranse" className="underline underline-offset-2">
          Vilkår
        </Link>
      </p>
      <h3 className="mt-5 font-semibold text-slate-950">Med i trekningen ({med.length})</h3>
      {med.length ? (
        <Liste deltakere={med} nummer />
      ) : (
        <p className="mt-3 rounded-2xl bg-white p-6 text-sm text-slate-600 ring-1 ring-inset ring-slate-300/70">Ingen deltakere ennå.</p>
      )}
      {ikkeEnna.length > 0 && (
        <>
          <h3 className="mt-6 font-semibold text-slate-950">Ikke med nå ({ikkeEnna.length})</h3>
          <p className="mt-1 text-sm text-slate-600">Har ingen annonse som er godkjent og synlig. De kommer med når du godkjenner annonsen. Er annonsen skjult eller avvist, må du vurdere den selv før trekningen.</p>
          <Liste deltakere={ikkeEnna} />
        </>
      )}
    </>
  );
}
