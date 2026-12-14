import type { KarusellKort } from "@/components/KortKarusell";
import { formatPrice } from "@/lib/format";
import { frontpageRow } from "@/lib/frontpage-row";
import type { Listing } from "@/lib/types";

/**
 * Kortene i karusellen øverst på forsiden: de samme som i forsideraden, i samme rekkefølge
 * (betalt plassering først, så kortene admin har valgt). «visEks» styrer om merket «Eksempelannonse» står på kortene.
 */
export function karusellKort(all: Listing[], antall: number, visEks: boolean): KarusellKort[] {
  return frontpageRow(all)
    .filter((l) => l.image)
    .slice(0, antall)
    .map((l) => ({
      href: `/annonse/${l.slug}`,
      src: l.image!,
      navn: l.player,
      sett: l.set ?? "",
      pris: formatPrice(l.price),
      sted: l.location ?? "",
      // Typen uten «Nummerert» (opplaget står ved siden av), høyst to typer
      type: l.types.filter((t) => t !== "Nummerert").slice(0, 2).join(" + "),
      opplag: l.numbered ?? "",
      eksempel: Boolean(l.isExample) && visEks,
      visEks,
      loft: l.frontpage ? "Toppannonse" : l.featured ? "Fremhevet" : "",
      l,
    }));
}
