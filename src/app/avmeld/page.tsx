import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/components/ui";

export const metadata: Metadata = { title: "Slå av varsel", robots: { index: false, follow: false } };

/** Hit kommer man fra «Slå av dette varselet» i e-posten om nye kort som passer et lagret søk. */
export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string; ferdig?: string; feil?: string }> }) {
  const { id = "", ferdig, feil } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:py-24">
      <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-slate-300/70">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-950">{ferdig ? "Varselet er slått av" : "Vil du slå av varselet?"}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {ferdig
            ? "Du får ikke flere e-poster om dette søket. Har du flere varsler, finner du dem på Min side."
            : "Du får ikke flere e-poster om dette søket, og søket slettes fra Min side. Andre varsler og meldinger får du som før."}
        </p>
        {feil && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            Vi fikk ikke slått av varselet. Prøv igjen, eller slå det av på Min side.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {ferdig || !id ? null : (
            <form method="post" action={`/api/avmeld?id=${encodeURIComponent(id)}`}>
              <input type="hidden" name="skjema" value="1" />
              <button className={btnPrimary}>Slå av varselet</button>
            </form>
          )}
          <Link href={ferdig ? "/marked" : "/account"} className={btnSecondary}>
            {ferdig ? "Se markedet" : "Gå til Min side"}
          </Link>
        </div>
      </div>
    </div>
  );
}
