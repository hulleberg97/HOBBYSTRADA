/**
 * BRYTER: true = den nye logoen i toppmenyen, bunnfeltet, åpningen og på navneplaten i kortvifta. false = den gamle logoen.
 * Logoen (valgt av eieren 17.12.2026) er merket «Bredere hakk»: en rett blokk med to brede, skrå hakk og en tynn skrå spalte,
 * som sammen leses som en H. Navnet står med små bokstaver i Suisse Intl Semibold. Fargen er blue-950 på lyse flater og hvit
 * på mørke. Filene bygges av et skript utenfor repoet (se docs/design-system/fase-6-alle-farger.md).
 * Filene med navnet ligger i public/brand/ny/ og er IKKE i git: navnet er tegnet med bokstavformene fra den lisensierte
 * skriften Suisse Intl, og prosjektet på GitHub er offentlig. De legges inn ved opplasting til testadressen, slik skriftfilene
 * gjør. Merket alene (public/brand/symbol-ny.svg) og ikonene har ingen bokstaver og ligger i git.
 */
export const LOGO_NY = true as boolean;
/** Øk dette tallet hver gang logofilene endres, så nettlesere (særlig Safari på iPhone) henter de nye i stedet for å bruke gamle fra hurtiglageret. */
const V = "?v=4";
export const LOGO_NY_LIGGENDE = "/brand/ny/logo-liggende.svg" + V;
export const LOGO_NY_LIGGENDE_HVIT = "/brand/ny/logo-liggende-hvit-tekst.svg" + V;
export const LOGO_NY_STAENDE_HVIT = "/brand/ny/logo-staende-hvit-tekst.svg" + V;
/** Symbolet på navneplaten i kortvifta (HeroFan.tsx bruker samme versjon i klassenavnet) */
export const SYMBOL_NY = "/brand/symbol-ny.svg" + V;
/** Bredde delt på høyde for den liggende logoen */
export const LOGO_NY_FORHOLD = 446.29 / 87; // filene er beskåret helt inn til logoen, så navnet blir så stort som mulig i menyhøyden
