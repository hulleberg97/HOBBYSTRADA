import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { LegalPage } from "@/components/LegalPage";
import { KONKURRANSEVILKAR, KONKURRANSE_TITTEL, KONKURRANSE_UPDATED } from "@/lib/konkurransevilkar";

export const metadata: Metadata = {
  title: "Konkurransevilkår",
  description: "Vilkårene for konkurransen på HOBBYSTRADA: slik deltar du, frist, trekning og premie.",
  alternates: { canonical: "/konkurranse" },
};

/** Gjør [tekst](/sti) til lenker. */
const medLenker = (tekst: string) =>
  tekst.split(/(\[[^\]]+\]\([^)]+\))/g).map((del, i) => {
    const lenke = del.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return lenke ? (
      <Link key={i} href={lenke[2]} className="text-brand underline underline-offset-2">
        {lenke[1]}
      </Link>
    ) : (
      <Fragment key={i}>{del}</Fragment>
    );
  });

export default function KonkurransePage() {
  return (
    <LegalPage
      title={KONKURRANSE_TITTEL}
      updated={KONKURRANSE_UPDATED}
      kontakt={false}
      sections={KONKURRANSEVILKAR.map((s) => ({
        title: s.title,
        body: s.blocks.map((b, i) => (
          <p key={i} className={i ? "mt-3" : undefined}>
            {medLenker(b)}
          </p>
        )),
      }))}
    />
  );
}
