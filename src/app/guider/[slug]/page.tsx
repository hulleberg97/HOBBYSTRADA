import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { GuideInnhold, UtkastLinje } from "@/components/GuideInnhold";
import { GUIDER, GUIDER_LIVE, finnGuide } from "@/lib/guider";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDER.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = finnGuide((await params).slug);
  if (!g) return { title: "Fant ikke siden" };
  return {
    title: g.tittel,
    description: g.beskrivelse,
    alternates: { canonical: `/guider/${g.slug}` },
    robots: GUIDER_LIVE ? undefined : { index: false, follow: false },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = finnGuide((await params).slug);
  if (!g) notFound();
  return (
    <div className="min-h-screen">
      <UtkastLinje />
      <PageHeader eyebrow="Guide" title={g.tittel}>
        <p className="mt-4 text-sm">
          <Link href="/guider" className="font-semibold text-slate-700 underline underline-offset-2">
            Alle guider
          </Link>
        </p>
      </PageHeader>
      <GuideInnhold guide={g} />
    </div>
  );
}
