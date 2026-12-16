import type { Metadata } from "next";

export const metadata: Metadata = { title: "Åpner snart", robots: { index: false, follow: false } };

const field =
  "w-full rounded-[8px] border border-[color:var(--stroke-control)] bg-[color:var(--fill-subtle)] px-3 py-[11.5px] text-sm placeholder:text-muted-foreground focus:border-brand focus:outline-none transition-colors";
const button =
  "flex w-full items-center justify-center gap-2 rounded-[8px] bg-knapp py-3.5 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition-colors hover:bg-knapp-hover active:bg-knapp-trykk";

export default async function Page({ searchParams }: { searchParams: Promise<{ neste?: string; feil?: string }> }) {
  const { neste = "/", feil } = await searchParams;
  return (
    <div className="container-custom py-24">
      <div className="mx-auto max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-heading text-h2 font-semibold">Åpner snart</h1>
          <p className="mt-2 text-sm text-muted-foreground">HOBBYSTRADA er ikke åpnet for alle ennå. Har du fått passordet, kan du logge inn her.</p>
        </div>
        <form className="space-y-5" method="post" action="/api/privat">
          <input type="hidden" name="neste" value={neste} />
          <div>
            <label htmlFor="passord" className="mb-2 block text-xs font-medium uppercase tracking-normal">
              Passord
            </label>
            <input id="passord" name="passord" type="password" required autoFocus autoComplete="current-password" className={field} />
          </div>
          {feil && <p className="text-sm text-destructive">Feil passord. Prøv igjen.</p>}
          <button className={button}>Gå inn</button>
        </form>
      </div>
    </div>
  );
}
