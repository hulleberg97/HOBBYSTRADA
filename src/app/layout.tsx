import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { BunnMeny } from "@/components/BunnMeny";
import { TellBesok } from "@/components/TellBesok";
import { TELLING_PA } from "@/lib/besok";
import { BUNNMENY } from "@/lib/telefon-oppsett";
import { hiddenFromSearch } from "@/lib/private";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.hobbystrada.no"),
  title: { default: "Fotballkort – kjøp og selg direkte | HOBBYSTRADA", template: "%s | HOBBYSTRADA" },
  description: "HOBBYSTRADA er en norsk markedsplass for fotballkort. Samlere kjøper og selger direkte av hverandre. Logg inn med Vipps og legg ut gratis.",
  openGraph: { locale: "nb_NO", siteName: "HOBBYSTRADA", type: "website" },
  // Før lansering: ingen indeksering, også når passordet er tatt bort for gjennomgang
  ...(hiddenFromSearch() ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nb" suppressHydrationWarning data-stil="pro" data-tone="1" data-meny="c" data-glans="1" data-linje="s6" data-tittel="2" data-ot="u1" data-vis="magasin" data-stort="ren" data-tittel2="d" data-skrift="fraunces">
      <body>
        {/* Norske feilmeldinger i skjemaer, uansett språk i nettleseren */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{document.addEventListener("invalid",function(e){var f=e.target,v=f.validity,m="";if(v.valueMissing)m=f.type==="checkbox"?"Kryss av her for å gå videre.":f.tagName==="SELECT"?"Velg et alternativ.":"Fyll ut dette feltet.";else if(v.typeMismatch&&f.type==="email")m="Skriv inn en gyldig e-postadresse.";else if(v.tooShort)m="Bruk minst "+f.minLength+" tegn.";else if(v.rangeUnderflow||v.rangeOverflow)m="Verdien er utenfor det som er tillatt.";f.setCustomValidity(m)},true);document.addEventListener("input",function(e){if(e.target.setCustomValidity)e.target.setCustomValidity("")},true);document.addEventListener("change",function(e){if(e.target.setCustomValidity)e.target.setCustomValidity("")},true)}catch(e){}})()`,
          }}
        />
        <a href="#innhold" className="sr-only z-[100] rounded-full bg-primary px-4 py-2 text-sm font-medium tracking-[-0.01em] text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Hopp til innhold
        </a>
        <Header />
        <main id="innhold" className="site-main">{children}</main>
        <Footer />
        {BUNNMENY && <BunnMeny />}
        <CookieConsent />
        {TELLING_PA && <TellBesok />}
      </body>
    </html>
  );
}
