/**
 * BRYTERE for telefon. Bytt verdien og legg ut på nytt for å bytte tilbake.
 *
 * BUNNMENY: true = fast meny nederst på telefon og nettbrett (Hjem, Søk, Selg, Meldinger, Min side), slik det var.
 * false = ingen bunnmeny. Søk står da i toppmenyen, og Legg ut kort, Logg inn / Min side og Favoritter ligger i menyen (☰).
 */
export const BUNNMENY = false as boolean;

/**
 * TL_OPPSETT: toppen av telefonforsiden.
 * «side» = overskrift og knapper til venstre, vifta til høyre med sidekortene bak midtkortet (slik det var).
 * «over» = overskrift, undertekst og knapper øverst i full bredde, og vifta under med tre hele kort, som på PC.
 */
export const TL_OPPSETT = "over" as "side" | "over";
