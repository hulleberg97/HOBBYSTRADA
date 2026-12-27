import Link from "next/link";
import { LOGO_NY, LOGO_NY_LIGGENDE_HVIT, LOGO_NY_FORHOLD } from "@/lib/logo-ny";
import { CookieButton } from "./CookieConsent";
import { SOSIALE } from "@/lib/sosiale";
import { AccountLinks } from "./AccountLinks";
import { GUIDER_LIVE } from "@/lib/guider";

const IKON = {
  Instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  TikTok: <path d="M21 7.9v4a9.9 9.9 0 0 1-5-1.9v4.5a6.5 6.5 0 1 1-8-6.3v4.3a2.5 2.5 0 1 0 4 2V3h4.1A6 6 0 0 0 21 7.9z" />,
  Facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
};

const COLS = [
  {
    title: "Markedet",
    links: [
      ["/marked", "Alle kort"],
      ["/sok?q=autograf", "Autografkort"],
      ["/sok?q=relic", "Patch / relic"],
      ["/solgt", "Solgte kort"],
      ["/sok", "Søk"],
    ],
  },
  {
    title: "Selg",
    links: [
      ["/selg", "Legg ut kort"],
      ["/annonseloft", "Annonseløft"],
      ["/sporsmal", "Spørsmål og svar"],
      // Lenken vises først når guidene er publisert
      ...(GUIDER_LIVE ? [["/guider", "Guider"]] : []),
    ],
  },
  {
    title: "Om oss",
    links: [
      ["/om-oss", "Om markedet"],
      ["/#trygg-handel", "Trygg handel"],
      ["/kontakt", "Kontakt"],
    ],
    account: true,
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 [background:var(--bunn-bakgrunn)] text-white">
      <div className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Link className="inline-block" aria-label="HOBBYSTRADA" href="/">
              {LOGO_NY ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={LOGO_NY_LIGGENDE_HVIT} alt="HOBBYSTRADA" width={Math.round(32 * LOGO_NY_FORHOLD)} height={32} className="h-[32px] w-auto" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/brand/logo-hvit.svg" alt="HOBBYSTRADA" width={169} height={28} className="h-[28px] w-auto" />
              )}
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">Annonser for fotballkort i Norge. Kjøper og selger gjør avtalen direkte.</p>
            <div className="mt-5 flex gap-3">
              {SOSIALE.map(
                ({ navn, href }) =>
                  href && (
                    <a
                      key={navn}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`HOBBYSTRADA på ${navn}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-white/20 text-white/70 transition hover:bg-white/10 hover:text-white"
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {IKON[navn]}
                      </svg>
                    </a>
                  ),
              )}
            </div>
          </div>
          <div className="fot-kol columns-2 gap-8 sm:grid sm:grid-cols-3 [&>div]:mb-8 [&>div]:break-inside-avoid sm:[&>div]:mb-0">
            {COLS.map((c) => (
              <div key={c.title}>
                <p className="text-xs font-medium uppercase tracking-normal text-white/55">{c.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map(([href, label]) => (
                    <li key={href}>
                      <Link className="relative text-sm text-white/75 transition before:absolute before:-inset-y-2 before:inset-x-0 before:content-[''] hover:text-white" href={href}>
                        {label}
                      </Link>
                    </li>
                  ))}
                  {"account" in c && <AccountLinks className="relative text-sm text-white/75 transition before:absolute before:-inset-y-2 before:inset-x-0 before:content-[''] hover:text-white" />}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} HOBBYSTRADA</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {(
              [
                ["/vilkar", "Vilkår"],
                ["/salgsvilkar", "Salgsvilkår"],
                ["/personvern", "Personvern"],
                ["/salgsvilkar#angrerett", "Angrerett"],
              ] as const
            ).map(([href, label]) => (
              <Link key={href} href={href} className="relative transition before:absolute before:-inset-y-2.5 before:inset-x-0 before:content-[''] hover:text-white">
                {label}
              </Link>
            ))}
            <CookieButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
