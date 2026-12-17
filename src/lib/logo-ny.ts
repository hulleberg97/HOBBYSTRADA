/**
 * BRYTER: true = den nye logoen (eierens bilde 17.12.2026, tegnet som vektor i blue-700 med navnet i Suisse Intl) i toppmenyen,
 * bunnfeltet og åpningen. false = den gamle logoen.
 * Filene ligger i public/brand/ny/ og er IKKE i git: navnet er tegnet med bokstavformene fra den lisensierte skriften Suisse Intl,
 * og prosjektet på GitHub er offentlig. De legges inn ved opplasting til testadressen, slik skriftfilene gjør.
 */
export const LOGO_NY = true as boolean;
/** Øk dette tallet hver gang logofilene endres, så nettlesere (særlig Safari på iPhone) henter de nye i stedet for å bruke gamle fra hurtiglageret. */
const V = "?v=3";
export const LOGO_NY_LIGGENDE = "/brand/ny/logo-liggende.svg" + V;
export const LOGO_NY_LIGGENDE_HVIT = "/brand/ny/logo-liggende-hvit-tekst.svg" + V;
export const LOGO_NY_STAENDE_HVIT = "/brand/ny/logo-staende-hvit-tekst.svg" + V;
/** Symbolet på navneplaten i kortvifta (HeroFan.tsx bruker samme versjon i klassenavnet) */
export const SYMBOL_NY = "/brand/symbol-ny.svg" + V;
/** Bredde delt på høyde for den liggende logoen */
export const LOGO_NY_FORHOLD = 593 / 125; // filene er beskåret helt inn til logoen, så navnet blir så stort som mulig i menyhøyden
