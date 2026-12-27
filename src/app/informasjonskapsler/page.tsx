import type { Metadata } from "next";
import { LegalPage, List } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Informasjonskapsler",
  description: "Hvilke informasjonskapsler HOBBYSTRADA bruker, og hva de brukes til.",
  alternates: { canonical: "/informasjonskapsler" },
};

export default function CookiePage() {
  return (
    <LegalPage
      title="Informasjonskapsler"
      updated="27. desember 2026"
      sections={[
        {
          title: "Hva vi bruker",
          body: (
            <>
              <p>Vi bruker bare informasjonskapsler og lokal lagring som trengs for at siden skal virke:</p>
              <List
                items={[
                  "Innlogging (sb-…-auth-token): holder deg innlogget. Fornyes ved hvert besøk, slettes når du logger ut, og senest 90 dager etter siste besøk.",
                  "Vipps-innlogging (vipps_oidc): sikrer innloggingen og slettes etter 10 minutter.",
                  "Favoritter og lukkede varsler: lagres bare i nettleseren din, ikke hos oss, til du fjerner dem eller tømmer nettleseren.",
                ]}
              />
            </>
          ),
        },
        // UTKAST: dette avsnittet og «Hva vi ikke bruker» er ikke fra Låvli ennå
        {
          title: "Besøkstelling",
          body: (
            <p>
              Vi har en enkel besøkstelling som bare brukes hvis du sier ja i vinduet «Om informasjonskapsler». Tellingen setter ingen informasjonskapsler og bruker ingen id. Valget ditt (ja eller
              nei) lagres i nettleseren din i 12 måneder. Du kan endre det når som helst under «Innstillinger for informasjonskapsler» nederst på siden.
            </p>
          ),
        },
        {
          title: "Hva vi ikke bruker",
          body: <p>Vi bruker ikke informasjonskapsler for sporing, analyse eller annonser.</p>,
        },
        {
          title: "Slik sletter du dem",
          body: <p>Du kan slette informasjonskapsler i innstillingene i nettleseren din. Da blir du logget ut.</p>,
        },
      ]}
    />
  );
}
