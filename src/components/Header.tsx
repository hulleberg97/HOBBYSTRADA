"use client";

import { LOGO_NY, LOGO_NY_LIGGENDE, LOGO_NY_FORHOLD } from "@/lib/logo-ny";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BellIcon, CircleUserIcon, HeartIcon, LayoutGridIcon, ChevronDownIcon, MenuIcon, MessageCircleIcon, SearchIcon, XIcon } from "lucide-react";
import { FavoriteCount } from "./FavoriteButton";
import { BUNNMENY } from "@/lib/telefon-oppsett";
import { useUser } from "./useUser";
import { SearchSuggest } from "./SearchSuggest";

// Lastes bare for innloggede, så Supabase-koden ikke følger med for alle besøkende
const UnreadBadge = dynamic(() => import("./UnreadBadge").then((m) => m.UnreadBadge), { ssr: false });
const NotificationBadge = dynamic(() => import("./NotificationBadge").then((m) => m.NotificationBadge), { ssr: false });

const MOBILE_NAV = [
  ["/marked", "Markedet"],
  ["/selg", "Legg ut kort"],
  ["/favoritter", "Favoritter"],
];

/** Alt som forklarer hvordan markedet virker, samlet i én meny. */
const HELP = [
  ["/#trygg-handel", "Trygg handel", "Slik handler du trygt"],
  ["/annonseloft", "Annonseløft", "Selg raskere med synlighet"],
  ["/solgt", "Solgte kort", "Se prisene på solgte kort"],
  ["/sporsmal", "Spørsmål og svar", "Svar på det folk lurer på"],
  ["/om-oss", "Om oss", "Om markedet og hvem som driver det"],
  ["/kontakt", "Kontakt", "Send oss en melding"],
];

/** BRYTER (prøve 17.12.2026): true = logoen i toppmenyen i International Blue (logo-bla.svg). false = den opprinnelige mørke logoen. */
const LOGO_BLA = true as boolean;

export function Header() {
  const user = useUser();
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);
  const [menuTop, setMenuTop] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [help, setHelp] = useState(false);
  const helpRef = useRef<HTMLDivElement>(null);

  // Lukk «Slik fungerer det» ved klikk utenfor eller Escape
  useEffect(() => {
    if (!help) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !helpRef.current?.contains(e.target as Node)) setHelp(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [help]);

  // Esc lukker telefonmenyen
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);

  // Esc lukker søket
  useEffect(() => {
    if (!searchOpen) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [searchOpen]);

  // Mobilmenyen: lås siden bak, så bare menyen ruller
  useEffect(() => {
    if (!menu) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    const place = () => setMenuTop(headerRef.current?.getBoundingClientRect().bottom ?? 0);
    place();
    window.addEventListener("resize", place);
    return () => {
      html.style.overflow = before;
      window.removeEventListener("resize", place);
    };
  }, [menu]);

  const go = (term: string) => {
    // Søket går rett til markedet, der filtrene er
    router.push(term.trim() ? `/marked?q=${encodeURIComponent(term.trim())}` : "/marked");
    setMenu(false);
    setSearchOpen(false);
  };
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    go(q);
  };

  // Uten bunnmeny på telefon: ikonene som krever innlogging vises der først når man er logget inn
  const innloggetIkon = !BUNNMENY && !user ? "kun-pc " : "";

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-primary backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
          {/* Logoen er alltid en forsideknapp: lukker meny og søk, og ruller til toppen om du allerede er på forsiden */}
          <Link
            className="flex shrink-0 items-center gap-2"
            href="/"
            aria-label="HOBBYSTRADA – til forsiden"
            onClick={(e) => {
              setMenu(false);
              setSearchOpen(false);
              setHelp(false);
              if (path === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
                router.refresh();
              }
            }}
          >
            {LOGO_NY ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={LOGO_NY_LIGGENDE} alt="HOBBYSTRADA" data-logo="ny" width={Math.round(36 * LOGO_NY_FORHOLD)} height={36} fetchPriority="high" className="h-[26px] w-auto min-[390px]:h-[28px] sm:h-[32px] lg:h-[36px]" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={LOGO_BLA ? "/brand/logo-bla.svg" : "/brand/logo.svg"} alt="HOBBYSTRADA" data-logo={LOGO_BLA ? "bla" : undefined} width={169} height={28} fetchPriority="high" className="h-[22px] w-auto sm:h-[28px]" />
            )}
          </Link>
          <nav className="ml-auto hidden items-center gap-1 xl:flex" aria-label="Hovedmeny">
            <Link
              data-current={path.startsWith("/marked") ? "true" : undefined}
              className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-primary data-[current=true]:bg-slate-100 data-[current=true]:text-primary"
              href="/marked"
            >
              <LayoutGridIcon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              Markedet
            </Link>
            <div ref={helpRef} className="relative">
              <button
                type="button"
                aria-expanded={help}
                aria-haspopup="true"
                onClick={() => setHelp(!help)}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-primary aria-expanded:bg-slate-100 aria-expanded:text-primary"
              >
                Slik fungerer det
                <ChevronDownIcon className="h-4 w-4 transition [[aria-expanded=true]_&]:rotate-180" aria-hidden="true" />
              </button>
              {help && (
                <div className="absolute right-0 top-full z-50 mt-2 w-[340px] rounded-[16px] bg-white p-2 shadow-xl ring-1 ring-slate-300/70">
                  {HELP.map(([href, label, hint]) => (
                    <Link key={href} href={href} onClick={() => setHelp(false)} className="block rounded-2xl px-4 py-3 transition hover:bg-slate-100">
                      <span className="block text-sm font-semibold text-slate-950">{label}</span>
                      <span className="block text-xs text-slate-500">{hint}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <div className="hode-ikoner ml-auto flex items-center gap-1.5 xl:ml-0">
            {/* Telefon uten bunnmeny: «Logg inn» står også i toppmenyen når man ikke er logget inn (hode-logg-vis, se globals.css).
                Innlogget er det ikke plass ved siden av de fem ikonene, og «Min side» ligger da i menyen (☰). */}
            <Link
              className={`${!BUNNMENY && user === null ? "hode-logg-vis " : ""}hidden h-10 items-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-medium tracking-[-0.01em] text-slate-700 transition hover:bg-slate-200 sm:flex`}
              href={user ? "/account" : "/auth/login"}
              aria-label={user ? "Min side" : "Logg inn"}
            >
              <CircleUserIcon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              <span className="hode-logg-tekst">{user ? "Min side" : "Logg inn"}</span>
            </Link>
            <button
              type="button"
              aria-label={searchOpen ? "Lukk søk" : "Søk"}
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen(!searchOpen);
                setMenu(false);
              }}
              className="i-bunnmeny hode-sok flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 aria-expanded:bg-slate-100"
            >
              {searchOpen ? <XIcon className="h-5 w-5" aria-hidden="true" /> : <SearchIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />}
            </button>
            {/* PC: alltid med fra start, så ikonene ikke flytter seg når innloggingen er sjekket.
                Telefon uten bunnmeny: meldinger og favoritter vises først når man er logget inn (kun-pc skjuler dem på telefon).
                Favoritter virker også uten innlogging, og ligger da i menyen (☰). */}
            <Link
              href={user ? "/meldinger" : "/auth/login?next=/meldinger"}
              aria-label="Meldinger"
              className={`${innloggetIkon}i-bunnmeny relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100`}
            >
              <MessageCircleIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              {user && <UnreadBadge />}
            </Link>
            {user && (
              <Link
                href="/varsler"
                aria-label="Varsler"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
              >
                <BellIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                <NotificationBadge />
              </Link>
            )}
            <Link
              href="/favoritter"
              aria-label="Favoritter"
              className={`${innloggetIkon}hode-hjerte relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100`}
            >
              <HeartIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              <FavoriteCount />
            </Link>
            <Link
              className="selg-topp hidden h-10 items-center whitespace-nowrap rounded-full bg-knapp px-5 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk sm:flex"
              href="/selg"
            >
              Legg ut kort
            </Link>
            <button
              type="button"
              aria-label={menu ? "Lukk meny" : "Åpne meny"}
              aria-expanded={menu}
              onClick={() => {
                setMenu(!menu);
                setSearchOpen(false);
              }}
              className="hode-meny flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-slate-100 xl:hidden"
            >
              {menu ? <XIcon className="h-5 w-5" aria-hidden="true" /> : <MenuIcon className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
        {searchOpen && (
          <form className="mx-auto max-w-[1320px] px-4 pb-3 sm:px-6 lg:px-8" role="search" onSubmit={search}>
            <label className="relative mx-auto block max-w-2xl">
              <span className="sr-only">Søk etter spiller, klubb eller sett</span>
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <SearchSuggest
                value={q}
                onChange={setQ}
                onPick={go}
                inputProps={{
                  placeholder: "Søk etter spiller, klubb eller sett",
                  autoFocus: true,
                  className:
                    "h-11 w-full rounded-full border border-slate-300 bg-white pl-11 pr-4 text-[15px] outline-none placeholder:text-muted-foreground focus:border-brand",
                }}
              />
            </label>
          </form>
        )}
      </header>
      {menu && (
        <div
          style={{ top: menuTop }}
          className="fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-y-auto overscroll-contain border-t border-slate-200 bg-white px-4 pt-2 sm:pb-6 xl:hidden"
        >
          <nav className="mx-auto flex w-full max-w-[1320px] flex-col sm:px-2" aria-label="Mobilmeny">
            {(user ? [["/meldinger", "Meldinger"], ["/varsler", "Varsler"], ...MOBILE_NAV] : MOBILE_NAV).map(([href, label]) => (
              <Link
                key={href}
                onClick={() => setMenu(false)}
                className="flex items-center justify-between border-b border-slate-100 py-4 text-lg font-medium tracking-tight last:border-0"
                href={href}
              >
                {label}
                <span className="text-slate-400">›</span>
              </Link>
            ))}
            <p className="mt-6 text-[11px] font-medium uppercase tracking-normal text-slate-600">Slik fungerer det</p>
            <ul className="mt-1">
              {HELP.map(([href, label]) => (
                <li key={href}>
                  <Link
                    onClick={() => setMenu(false)}
                    className="flex items-center justify-between border-b border-slate-100 py-3 text-[15px] font-medium text-slate-700 last:border-0"
                    href={href}
                  >
                    {label}
                    <span className="text-slate-400">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="sticky bottom-0 -mx-4 mt-auto grid grid-cols-2 gap-2 bg-white px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:hidden">
            <Link
              onClick={() => setMenu(false)}
              className="flex h-12 items-center justify-center rounded-full bg-[var(--neutral-200)] text-sm font-medium tracking-[-0.01em] text-slate-950"
              href={user ? "/account" : "/auth/login"}
            >
              {user ? "Min side" : "Logg inn"}
            </Link>
            <Link
              onClick={() => setMenu(false)}
              className="flex h-12 items-center justify-center rounded-full bg-knapp text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk"
              href="/selg"
            >
              Legg ut kort
            </Link>
          </div>
          {user && (
            <form action="/auth/logout" method="post" className="pt-2 sm:mt-auto sm:pt-6">
              <button className="h-12 w-full rounded-full text-sm font-medium tracking-[-0.01em] text-slate-700 ring-1 ring-inset ring-[var(--stroke-control)] transition hover:bg-slate-50">Logg ut</button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
