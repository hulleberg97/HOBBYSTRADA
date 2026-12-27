"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { kildeFor, sideFor, type Kilde } from "@/lib/besok";

/** Holdes bare i minnet så lenge siden er åpen. Ingenting lagres i nettleseren. */
let forrige: string | null = null;
let kilde: Kilde = "direkte";

/**
 * Sender én telling for hver side som åpnes: sidetype, kilde (f.eks. «Instagram») og om det er et nytt besøk.
 * Et nytt besøk er når noen kommer inn utenfra. Oppfrisking, tilbakeknappen og retur fra Vipps regnes ikke som nye.
 */
export function TellBesok() {
  const sti = usePathname();
  useEffect(() => {
    if (navigator.webdriver || sti === forrige) return;
    const forste = forrige === null;
    forrige = sti;
    let nytt = false;
    if (forste) {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      let vert = "";
      try {
        vert = new URL(document.referrer).hostname;
      } catch {}
      const internt = vert === location.hostname || /(^|\.)(vipps\.no|vippsmobilepay\.com)$/.test(vert);
      nytt = !internt && (!nav || nav.type === "navigate");
      if (!internt) kilde = kildeFor(location.search, document.referrer);
    }
    const side = sideFor(sti);
    if (!side) return;
    fetch("/api/besok", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ side, kilde, nytt }) }).catch(() => {});
  }, [sti]);
  return null;
}
