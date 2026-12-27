"use client";

import { useSyncExternalStore } from "react";

/** Svaret på om vi får telle besøket. Lagres bare i nettleseren, i 12 måneder. Deretter spør vi på nytt. */
export type Svar = "ja" | "nei";
const NOKKEL = "besokstelling";
const HENDELSE = "besokstelling-endret";

/** «ukjent» brukes på serveren og til siden er klar, så ingenting vises eller sendes for tidlig. */
function les(): Svar | "ikke-svart" {
  try {
    const { svar, tid } = JSON.parse(localStorage.getItem(NOKKEL) ?? "{}");
    const utlop = new Date(tid);
    utlop.setMonth(utlop.getMonth() + 12);
    if ((svar === "ja" || svar === "nei") && utlop.getTime() > Date.now()) return svar;
  } catch {}
  return minne ?? "ikke-svart";
}
/** Hvis nettleseren nekter lagring, huskes svaret så lenge siden er åpen. */
let minne: Svar | null = null;

function abonner(cb: () => void) {
  window.addEventListener(HENDELSE, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(HENDELSE, cb);
    window.removeEventListener("storage", cb);
  };
}

export const useSamtykke = () => useSyncExternalStore<Svar | "ikke-svart" | "ukjent">(abonner, les, () => "ukjent");

export function lagreSamtykke(svar: Svar) {
  try {
    localStorage.setItem(NOKKEL, JSON.stringify({ svar, tid: new Date().toISOString() }));
    minne = null;
  } catch {
    minne = svar;
  }
  window.dispatchEvent(new Event(HENDELSE));
}
