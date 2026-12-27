"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { kildeFor, sideFor, type Kilde } from "@/lib/besok";
import { useSamtykke } from "@/lib/samtykke";

/** Holdes bare i minnet så lenge siden er åpen. */
let forrige: string | null = null;
let kilde: Kilde = "direkte";

/**
 * Teller sider som åpnes, bare når den besøkende har sagt ja. Før et ja leses og sendes ingenting.
 * Sender sidetype, kilde (f.eks. «Instagram»), telefon/PC, og om den besøkende nettopp kom inn på nettsiden.
 * Oppfrisking, tilbakeknappen og retur fra Vipps regnes ikke som nye besøk.
 */
export function TellBesok() {
  const sti = usePathname();
  const ja = useSamtykke() === "ja";
  useEffect(() => {
    if (!ja || navigator.webdriver || sti === forrige) return;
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
      // Adressen de kom inn på, ikke den de står på nå: noen svarer først etter å ha gått videre
      if (!internt) kilde = kildeFor(nav ? new URL(nav.name).search : location.search, document.referrer);
    }
    const side = sideFor(sti);
    if (!side) return;
    const enhet = /mobi|android|iphone|ipad/i.test(navigator.userAgent) ? "telefon" : "pc";
    fetch("/api/besok", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ side, kilde, enhet, nytt }) }).catch(() => {});
  }, [sti, ja]);
  return null;
}
