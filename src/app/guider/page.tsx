import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { UtkastLinje } from "@/components/GuideInnhold";
import { GUIDER, GUIDER_LIVE } from "@/lib/guider";

export const metadata: Metadata = {
  title: "Guider for fotballkortsamlere",
  description: "Korte guider om å selge fotballkort, finne verdien, forstå korttypene og sende kort trygt i posten.",
  alternates: { canonical: "/guider" },
  robots: GUIDER_LIVE ? undefined : { index: false, follow: false },
};

export default function GuiderPage() {
  return (
    <div className="min-h-screen">
      <UtkastLinje />
      <PageHeader eyebrow="Guider" title="Guider for samlere" lead="Korte svar på det samlere oftest lurer på når de skal selge, prise og sende fotballkort." />
      <div className="container-custom max-w-3xl pb-16 pt-10">
        <ul className="space-y-3">
          {GUIDER.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guider/${g.slug}`}
                className="flex items-center justify-between gap-4 rounded-[12px] p-5 ring-1 ring-inset ring-slate-300/70 transition hover:ring-primary sm:p-6"
              >
                <span>
                  <span className="block font-heading text-lg font-semibold tracking-tight text-slate-950">{g.kort}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-slate-600">{g.beskrivelse}</span>
                </span>
                <ArrowRightIcon className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
