import { Apning } from "@/components/Apning";
import Link from "next/link";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CheckIcon,
  ChevronRightIcon,
  FlagIcon,
  LayoutGridIcon,
  PenLineIcon,
  PlusIcon,
  ScanSearchIcon,
  ShieldCheckIcon,
  ShirtIcon,
  StarIcon,
} from "lucide-react";
import { Slab } from "@/components/HeroFan";
import { MagRull } from "@/components/MagRull";
import { KortScene } from "@/components/KortScene";
import { karusellKort } from "@/lib/karusell";
import { MobilForside } from "@/components/MobilForside";
import { EKS_PA_ANNONSEKORT } from "@/lib/eksempel";
import { FORSIDE_KLASSE } from "@/lib/forside-bakgrunn";
import { formatPrice } from "@/lib/format";
import { Eyebrow, btnSecondary } from "@/components/ui";
import { BOOSTS, BOOST_PERKS } from "@/lib/boosts";
import { frontpageRow } from "@/lib/frontpage-row";
import { ListingGrid } from "@/components/ListingCard";
import { categoryCounts, getListings, newest } from "@/lib/listings";

export const revalidate = 60;

export const metadata = { alternates: { canonical: "/" } };

/**
 * BRYTER for toppen av forsiden på PC.
 * «rull»: kortraden som glir sakte bortover (slik PC-forsiden var til og med 14. desember).
 * «scene»: samme karusell som på telefon, tilpasset PC.
 */
const PC_TOPP = "scene" as "rull" | "scene";
/**
 * BRYTER: oppsettet i toppen av forsiden på PC (gjelder bare når PC_TOPP er «scene», og bare i vinduer fra 1024 px).
 * «midt»: overskrift, knapper og karusell midtstilt under hverandre.
 * «delt»: overskrift og knapper til venstre, karusellen til høyre.
 */
const PC_OPPSETT = "delt" as "midt" | "delt";

export default async function Home() {
  const all = await getListings();
  const featured = all
    .filter((l) => l.featured)
    .sort((a, b) => Number(Boolean(b.frontpage)) - Number(Boolean(a.frontpage)))
    .slice(0, 4);
  const latest = newest(all.filter((l) => !l.featured)).slice(0, 8);
  const c = categoryCounts(all);
  // Forsiden: toppannonser, så Fremhevet, så kort admin har valgt. Nyeste bare som reserve.
  const fanList = frontpageRow(all);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.hobbystrada.no";
  // Forteller søkemotorer hva nettstedet heter og hvilken logo det har. Bare navn, adresse til siden og logo.
  const siteLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${site}/#nettsted`, url: site, name: "HOBBYSTRADA", alternateName: "Hobbystrada", inLanguage: "nb" },
      { "@type": "Organization", "@id": `${site}/#virksomhet`, url: site, name: "HOBBYSTRADA", logo: `${site}/icon.png` },
    ],
  };
  return (
    <div className="bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd).replace(/</g, "\\u003c") }} />
      {/* Telefon og nettbrett: søk, faner og annonser med en gang. PC: overskrift og annonserad som før. */}
      <Apning />
      <MobilForside all={all} />
      {fanList[0] && (
        <section className={`vis-magasin mag kun-pc flex flex-col justify-between bg-background${PC_TOPP === "scene" && PC_OPPSETT === "delt" ? " mag-delt" : ""}${FORSIDE_KLASSE}`}>
          <div className="mag-topp mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-6 px-6 pt-6 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-4 lg:pt-6">
            <div className="relative z-10">
              <div className="mt-d hidden">
                <h1 className="mt-h text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.035em] text-slate-950 sm:text-[3.2rem] lg:text-[3.8rem]">
                  <span className="mag-l">Finn ditt</span>{" "}
                  <span className="mag-l">
                    <span className="mt-strek">neste</span> kort
                  </span>
                </h1>
                <p className="mt-3 text-[13px] font-medium text-slate-600 sm:text-[15px] lg:text-base">Markedsplass for kjøp og salg av fotballkort.</p>
              </div>
              <div className="mag-knapper mt-7 flex flex-wrap gap-2.5">
                <Link className="inline-flex h-12 items-center gap-2 rounded-full bg-knapp px-6 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk" href="/marked">
                  Se alle annonser
                  <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link className="knapp-selg inline-flex h-12 items-center gap-1.5 rounded-full px-6 text-sm font-medium tracking-[-0.01em] text-primary ring-1 ring-inset ring-slate-950/30 transition hover:bg-slate-950/5" href="/selg">
                  <PlusIcon className="knapp-pluss hidden h-4 w-4" aria-hidden="true" />
                  Legg ut kort
                </Link>
              </div>
            </div>
          </div>
          {PC_TOPP === "scene" ? (
            // Samme karusell som på telefon, tilpasset PC: større kort, to synlige på hver side, pilknapper og piltaster
            <div className="mag-kortscene">
              <KortScene kort={karusellKort(all, 8, true)} apen holder pc tett={PC_OPPSETT === "delt"} info="kompakt" />
            </div>
          ) : (
            <>
              {/* Forsideraden glir sakte bortover uten stans (tre kopier, så den aldri får en synlig skjøt). Stopper når musa er over, og kan sveipes på mobil. */}
              <div className="mag-rull-ramme relative mx-auto w-full max-w-[1320px] select-none overflow-hidden px-6 [touch-action:pan-y] sm:px-8">
                <MagRull className="mag-rull flex w-max pt-3" aria-label="Flere kort">
                  {[0, 1, 2].flatMap((k) =>
                    fanList.map((l, i) => (
                      <li key={`${k}-${l.slug}`} data-slug={l.slug} className="relative mr-3 shrink-0 lg:mr-4" aria-hidden={k > 0 ? true : undefined}>
                        <Link href={`/annonse/${l.slug}`} className="block transition hover:opacity-90" tabIndex={k > 0 ? -1 : undefined}>
                          <Slab l={l} eager={k === 0 && i < 6} />
                        </Link>
                        {/* Liten prislapp under hvert kort, glir med raden */}
                        <Link
                          href={`/annonse/${l.slug}`}
                          tabIndex={-1}
                          className="pill-hver fan-pill absolute left-1/2 top-full z-10 mt-2 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-slate-50 py-1 pl-3 pr-1 text-[12px] font-semibold text-slate-950 shadow-[0_8px_24px_-14px_rgb(19_21_27/0.35)] ring-1 ring-inset ring-slate-200"
                        >
                          <span className="text-slate-950">{formatPrice(l.price)}</span>
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200">
                            <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    )),
                  )}
                </MagRull>
              </div>
            </>
          )}
        </section>
      )}
      <section className="kun-pc bg-background">
        <div className="mx-auto max-w-[1320px] px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <h2 className="sr-only">Kategorier</h2>
          <ul className="kat-rad -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:auto-cols-fr sm:grid-flow-col sm:gap-2 sm:overflow-visible sm:rounded-3xl sm:bg-white sm:p-2 sm:ring-1 sm:ring-slate-300/80">
            {c.autograf > 0 && (
              <li className="shrink-0 snap-start sm:min-w-0">
                <Link
                  className="group flex h-full items-center gap-2 whitespace-nowrap rounded-full bg-[#fff] py-2 pl-3 pr-3.5 shadow-[inset_0_0_0_1px_var(--stroke-default)] transition hover:shadow-[inset_0_0_0_1px_var(--stroke-control)] sm:flex-col sm:gap-2.5 sm:whitespace-normal sm:rounded-[12px] sm:px-2 sm:py-4 sm:text-center sm:shadow-none sm:hover:bg-slate-100 sm:hover:shadow-none"
                  href="/sok?q=autograf"
                >
                  <PenLineIcon className="h-5 w-5 shrink-0 text-primary transition group-hover:text-slate-950 sm:h-8 sm:w-8" strokeWidth={1.4} aria-hidden="true" />
                  <span className="text-[13px] font-medium leading-tight text-slate-950 sm:text-sm">Autografkort</span>
                  <span className="text-xs font-medium text-slate-600">
                    {c.autograf}
                    <span className="hidden sm:inline"> kort</span>
                  </span>
                </Link>
              </li>
            )}
            {c.relic > 0 && (
              <li className="shrink-0 snap-start sm:min-w-0">
                <Link
                  className="group flex h-full items-center gap-2 whitespace-nowrap rounded-full bg-[#fff] py-2 pl-3 pr-3.5 shadow-[inset_0_0_0_1px_var(--stroke-default)] transition hover:shadow-[inset_0_0_0_1px_var(--stroke-control)] sm:flex-col sm:gap-2.5 sm:whitespace-normal sm:rounded-[12px] sm:px-2 sm:py-4 sm:text-center sm:shadow-none sm:hover:bg-slate-100 sm:hover:shadow-none"
                  href="/sok?q=relic"
                >
                  <ShirtIcon className="h-5 w-5 shrink-0 text-primary transition group-hover:text-slate-950 sm:h-8 sm:w-8" strokeWidth={1.4} aria-hidden="true" />
                  <span className="text-[13px] font-medium leading-tight text-slate-950 sm:text-sm">
                    Patch / relic
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    {c.relic}
                    <span className="hidden sm:inline"> kort</span>
                  </span>
                </Link>
              </li>
            )}
            {c.numbered > 0 && (
              <li className="shrink-0 snap-start sm:min-w-0">
                <Link
                  className="group flex h-full items-center gap-2 whitespace-nowrap rounded-full bg-[#fff] py-2 pl-3 pr-3.5 shadow-[inset_0_0_0_1px_var(--stroke-default)] transition hover:shadow-[inset_0_0_0_1px_var(--stroke-control)] sm:flex-col sm:gap-2.5 sm:whitespace-normal sm:rounded-[12px] sm:px-2 sm:py-4 sm:text-center sm:shadow-none sm:hover:bg-slate-100 sm:hover:shadow-none"
                  href="/marked?type=Nummerert"
                >
                  <span
                    className="flex h-5 shrink-0 items-center justify-center text-[14px] font-medium leading-none tracking-tight text-primary transition group-hover:text-slate-950 sm:h-8 sm:w-8 sm:text-[22px]"
                    aria-hidden="true"
                  >
                    1/1
                  </span>
                  <span className="text-[13px] font-medium leading-tight text-slate-950 sm:text-sm">
                    Nummererte kort
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    {c.numbered}
                    <span className="hidden sm:inline"> kort</span>
                  </span>
                </Link>
              </li>
            )}
            {c.rookie > 0 && (
              <li className="shrink-0 snap-start sm:min-w-0">
                <Link
                  className="group flex h-full items-center gap-2 whitespace-nowrap rounded-full bg-[#fff] py-2 pl-3 pr-3.5 shadow-[inset_0_0_0_1px_var(--stroke-default)] transition hover:shadow-[inset_0_0_0_1px_var(--stroke-control)] sm:flex-col sm:gap-2.5 sm:whitespace-normal sm:rounded-[12px] sm:px-2 sm:py-4 sm:text-center sm:shadow-none sm:hover:bg-slate-100 sm:hover:shadow-none"
                  href="/sok?q=RC"
                >
                  <StarIcon className="h-5 w-5 shrink-0 text-primary transition group-hover:text-slate-950 sm:h-8 sm:w-8" strokeWidth={1.4} aria-hidden="true" />
                  <span className="text-[13px] font-medium leading-tight text-slate-950 sm:text-sm">Rookies</span>
                  <span className="text-xs font-medium text-slate-600">
                    {c.rookie}
                    <span className="hidden sm:inline"> kort</span>
                  </span>
                </Link>
              </li>
            )}
            {c.base > 0 && (
              <li className="shrink-0 snap-start sm:min-w-0">
                <Link
                  className="group flex h-full items-center gap-2 whitespace-nowrap rounded-full bg-[#fff] py-2 pl-3 pr-3.5 shadow-[inset_0_0_0_1px_var(--stroke-default)] transition hover:shadow-[inset_0_0_0_1px_var(--stroke-control)] sm:flex-col sm:gap-2.5 sm:whitespace-normal sm:rounded-[12px] sm:px-2 sm:py-4 sm:text-center sm:shadow-none sm:hover:bg-slate-100 sm:hover:shadow-none"
                  href="/marked?type=Base"
                >
                  <BadgeCheckIcon className="h-5 w-5 shrink-0 text-primary transition group-hover:text-slate-950 sm:h-8 sm:w-8" strokeWidth={1.4} aria-hidden="true" />
                  <span className="text-[13px] font-medium leading-tight text-slate-950 sm:text-sm">Base</span>
                  <span className="text-xs font-medium text-slate-600">
                    {c.base}
                    <span className="hidden sm:inline"> kort</span>
                  </span>
                </Link>
              </li>
            )}
            <li className="shrink-0 snap-start sm:min-w-0">
              <Link
                className="group flex h-full items-center gap-2 whitespace-nowrap rounded-full bg-[#fff] py-2 pl-3 pr-3.5 shadow-[inset_0_0_0_1px_var(--stroke-default)] transition hover:shadow-[inset_0_0_0_1px_var(--stroke-control)] sm:flex-col sm:gap-2.5 sm:whitespace-normal sm:rounded-[12px] sm:px-2 sm:py-4 sm:text-center sm:shadow-none sm:hover:bg-slate-100 sm:hover:shadow-none"
                href="/marked"
              >
                <LayoutGridIcon className="h-5 w-5 shrink-0 text-primary transition group-hover:text-slate-950 sm:h-8 sm:w-8" strokeWidth={1.4} aria-hidden="true" />
                <span className="text-[13px] font-medium leading-tight text-slate-950 sm:text-sm">Alle kort</span>
                <span className="text-xs font-medium text-slate-600">
                  {c.all}
                    <span className="hidden sm:inline"> kort</span>
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
      {featured.length > 0 && (
        <section className="kun-pc bg-background">
          <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <div className="flex items-end justify-between gap-6">
              <div>
                <h2 className="font-heading text-2xl font-bold tracking-[-0.03em] text-slate-950 sm:text-[32px]">Utvalgte kort</h2>
                <p className="mt-1 text-sm text-slate-700 sm:text-[15px]">Kort selgerne har løftet frem</p>
              </div>
              <Link
                className="tap inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-slate-900 underline-offset-4 transition hover:underline"
                href="/marked"
              >
                Se alle
                <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ListingGrid listings={featured} eksMerke={EKS_PA_ANNONSEKORT} />
          </div>
        </section>
      )}
      <section className="kun-pc bg-background">
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-[-0.03em] text-slate-950 sm:text-[32px]">Nyeste annonser</h2>
              <p className="mt-1 text-sm text-slate-700 sm:text-[15px]">Nylig lagt ut</p>
            </div>
            <Link
              className="tap inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-slate-900 underline-offset-4 transition hover:underline"
              href="/marked"
            >
              Se alle
              <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ListingGrid listings={latest} eksMerke={EKS_PA_ANNONSEKORT} />
        </div>
      </section>
      <section className="seksjon-alt bg-background">
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <Eyebrow>Slik fungerer det</Eyebrow>
          <h2 className="mt-3 font-heading text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-[44px]">Ingen mellomledd</h2>
          <p className="mt-2 text-base text-slate-600 sm:text-[18px]">Kjøper og selger avtaler direkte.</p>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-slate-300/70 sm:p-9">
              <p className="text-[11px] font-medium uppercase tracking-normal text-slate-600">For kjøpere</p>
              <ol className="mt-5 space-y-6">
                <li className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">1</span>
                  <div>
                    <p className="font-medium text-slate-950">Finn kortet</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">Søk på spiller, sett eller kortnummer.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">2</span>
                  <div>
                    <p className="font-medium text-slate-950">Kontakt selgeren</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">Send en melding i chatten rett fra annonsen.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">3</span>
                  <div>
                    <p className="font-medium text-slate-950">Gjør avtalen</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">Avtal pris, betaling og frakt eller henting dere imellom.</p>
                  </div>
                </li>
              </ol>
              <Link
                className="mt-8 inline-flex h-11 w-max items-center gap-2 rounded-full px-5 text-sm font-medium tracking-[-0.01em] transition bg-white text-primary ring-1 ring-inset ring-slate-300"
                href="/marked"
              >
                Utforsk markedet
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-slate-300/70 sm:p-9">
              <p className="text-[11px] font-medium uppercase tracking-normal text-slate-600">For selgere</p>
              <ol className="mt-5 space-y-6">
                <li className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">1</span>
                  <div>
                    <p className="font-medium text-slate-950">Legg ut kort</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
                      Fyll inn spiller, sett, tilstand og pris, last opp bilder – ferdig på et par minutter.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">2</span>
                  <div>
                    <p className="font-medium text-slate-950">Bli kontaktet</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">Kjøperne tar kontakt med deg. Du bestemmer selv.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">3</span>
                  <div>
                    <p className="font-medium text-slate-950">Løft annonsen</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">Vil du selge raskere, kan du fremheve den eller legge den øverst.</p>
                  </div>
                </li>
              </ol>
              <Link
                className="mt-8 inline-flex h-11 w-max items-center gap-2 rounded-full px-5 text-sm font-medium tracking-[-0.01em] transition bg-knapp text-pa-knapp hover:bg-knapp-hover active:bg-knapp-trykk"
                href="/selg"
              >
                Legg ut kort
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="trygg-handel" className="scroll-mt-24 bg-background">
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <Eyebrow>Trygg handel</Eyebrow>
          <h2 className="mt-3 font-heading text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-[44px]">Handle trygt</h2>
          <p className="mt-2 max-w-xl text-base text-slate-700 sm:text-[18px]">Kjøper og selger avtaler direkte, så ta noen enkle forholdsregler.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-slate-300/70 sm:p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
                <ScanSearchIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-medium tracking-tight text-slate-950">Se kortet først</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">Be om bilder av begge sider av kortet. Sjekk at nummer og opplag stemmer med annonsen.</p>
            </div>
            <div className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-slate-300/70 sm:p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
                <ShieldCheckIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-medium tracking-tight text-slate-950">Betal og send trygt</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">Avtal betaling og frakt i chatten, og vurder frakt med sporing.</p>
            </div>
            <div className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-slate-300/70 sm:p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
                <FlagIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-medium tracking-tight text-slate-950">Rapporter mistenkelige annonser</h3>
              <Link className={`${btnSecondary} mt-5 w-max`} href="/kontakt">
                Rapporter annonse
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="seksjon-alt bg-background">
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Annonseløft</Eyebrow>
              <h2 className="mt-3 font-heading text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-[44px]">Selg raskere</h2>
              <p className="mt-2 max-w-xl text-base text-slate-700 sm:text-[18px]">
                Vil du selge raskere, løfter du annonsen til toppen eller gir den eget merke.
              </p>
            </div>
            <Link
              className="inline-flex h-11 items-center gap-2 rounded-full bg-knapp px-5 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk"
              href="/annonseloft"
            >
              Løft annonsen din
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {(["top", "featured", "frontpage"] as const).map((key) => (
              <Link
                key={key}
                href="/annonseloft"
                className="boost-card group relative flex flex-col rounded-[12px] bg-white p-6 text-slate-950 ring-1 ring-slate-300/70 transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(19_21_27/0.35)] hover:ring-2 hover:ring-accent active:translate-y-0 active:scale-[0.99] sm:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-medium tracking-tight">{BOOSTS[key].name}</h3>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-800 ring-1 ring-slate-300">{BOOSTS[key].days} dager</span>
                </div>
                <p className="mt-6 flex items-baseline gap-1.5">
                  <span className="pris-tall font-heading text-5xl font-bold tracking-[-0.05em]">{BOOSTS[key].price}</span>
                  <span className="text-sm font-medium text-slate-700">kr</span>
                </p>
                <ul className="mt-6 space-y-2.5">
                  {BOOST_PERKS[key].map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5 text-sm text-slate-800">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto flex items-center gap-1.5 pt-6 text-sm font-semibold text-[var(--text-primary)]">
                  Velg
                  <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
