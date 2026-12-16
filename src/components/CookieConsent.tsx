"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const EVENT = "open-cookie-settings";

export function CookieButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(EVENT))} className="tap transition hover:text-white">
      Om informasjonskapsler
    </button>
  );
}

/** Siden bruker bare nødvendige informasjonskapsler, så vi viser informasjonen bare når den blir bedt om. */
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
  if (!open) return null;
  const close = () => setOpen(false);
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
