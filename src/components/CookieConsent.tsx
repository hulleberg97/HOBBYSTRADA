"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { TELLING_PA } from "@/lib/besok";
import { lagreSamtykke, useSamtykke } from "@/lib/samtykke";

const EVENT = "open-cookie-settings";

export function CookieButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(EVENT))} className="tap transition hover:text-white">
      {TELLING_PA ? "Innstillinger for informasjonskapsler" : "Om informasjonskapsler"}
    </button>
  );
}

/** Spør om vi får telle besøket. Vises til den besøkende har svart, og når «Innstillinger for informasjonskapsler» åpnes. Ja og nei er like store og like synlige. */
function Besoksvalg({ aapnet, lukk }: { aapnet: boolean; lukk: () => void }) {
  const svar = useSamtykke();
  const sti = usePathname();
  if (!aapnet && (svar !== "ikke-svart" || sti.startsWith("/admin"))) return null;
  const velg = (s: "ja" | "nei") => {
    lagreSamtykke(s);
    lukk();
  };
  const knapp = "inline-flex h-11 flex-1 items-center justify-center rounded-full bg-knapp px-4 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk";
  return (
    <section
      aria-label="Om informasjonskapsler"
      className="kake fixed inset-x-3 bottom-3 z-50 mx-auto max-w-lg rounded-[16px] bg-white p-3.5 text-[13px] text-slate-700 shadow-[0_12px_32px_-12px_rgb(19_21_27/0.28)] ring-1 ring-slate-200 sm:p-5 sm:text-sm"
    >
      <p className="font-heading text-base font-medium tracking-[-0.02em] text-primary">Om informasjonskapsler</p>
      {/* UTKAST: teksten i vinduet er ikke fra Låvli ennå */}
      <p className="mt-1 leading-snug sm:leading-relaxed">
        <span className="font-medium text-slate-950">Kan vi telle besøket ditt?</span> Da ser vi hvor besøkene kommer fra og hvilke sider som brukes. Vi lagrer bare summer per dag, ingenting om deg.{" "}
        <Link href="/personvern#informasjonskapsler" className="whitespace-nowrap font-medium text-brand underline underline-offset-2">
          Les mer
        </Link>
      </p>
      {aapnet && svar !== "ikke-svart" && <p className="mt-2 font-medium text-slate-950">Du har svart {svar}.</p>}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => velg("nei")} className={knapp}>
          Nei
        </button>
        <button type="button" onClick={() => velg("ja")} className={knapp}>
          Ja
        </button>
      </div>
    </section>
  );
}

/** Uten telling bruker siden bare nødvendige informasjonskapsler, og da vises informasjonen bare når den blir bedt om. */
export function CookieConsent() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener(EVENT, show);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener(EVENT, show);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const close = () => setOpen(false);
  if (TELLING_PA) return <Besoksvalg aapnet={open} lukk={close} />;
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-label="Informasjonskapsler"
      className="kake fixed inset-x-3 bottom-3 z-50 mx-auto max-w-lg rounded-[16px] bg-white p-5 text-sm text-slate-700 shadow-[0_12px_32px_-12px_rgb(19_21_27/0.28)] ring-1 ring-slate-200 sm:p-6"
    >
      <p className="font-heading text-lg font-medium tracking-[-0.02em] text-primary">Informasjonskapsler</p>
      <p className="mt-1.5 leading-relaxed">
        Vi bruker bare informasjonskapsler og lagring i nettleseren som trengs for at siden skal virke, som innlogging, eller som du selv ber om, som favoritter. Vi bruker ikke sporing, analyse eller annonser, og har derfor ingen innstillinger å velge.{" "}
        <Link href="/personvern#informasjonskapsler" className="font-medium text-brand underline underline-offset-2">
          Les mer
        </Link>
      </p>
      <button
        type="button"
        onClick={close}
        className="mt-4 inline-flex h-11 items-center rounded-full bg-knapp px-5 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk"
      >
        Lukk
      </button>
    </div>
  );
}
