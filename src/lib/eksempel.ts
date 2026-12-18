/**
 * BRYTER: hvor merket «Eksempelannonse» vises på forsiden.
 * «alle»:     på kortene i karusellen og på annonsekortene (slik det var til og med 22. november).
 * «annonser»: ikke i karusellen på telefon, men fortsatt på annonsekortene lenger ned. Valgt av eieren 22. november.
 * «ingen»:    heller ikke på annonsekortene på forsiden.
 * Kortraden på PC viser alltid merket. Merket står uansett på selve annonsesiden, i markedet og i søk. Kortene er HOBBYSTRADAs egne og ikke til salgs,
 * så valget bør være avklart med juridisk rådgiver (Låvli).
 */
export const EKS_MERKE_FORSIDE = "annonser" as "alle" | "annonser" | "ingen";

/** Merket på kortene i karusellen på telefon. */
export const EKS_I_KARUSELL = EKS_MERKE_FORSIDE === "alle";
/** Merket på annonsekortene på forsiden. */
export const EKS_PA_ANNONSEKORT = EKS_MERKE_FORSIDE !== "ingen";

/**
 * Eksempelannonser er ikke til salgs. Man kan sende melding om dem (eieren 18.12.2026), men ikke gi bud eller betale.
 * «Ikke til salgs – eksempelannonse» står fortsatt på annonsen.
 *
 * BRYTER, bare for testadressen: med NEXT_PUBLIC_EKSEMPEL_MELDINGER=1 kan eksempelannonser også få bud som vanlige annonser,
 * så chatten kan prøves med en annen bruker (eieren 17.12.2026). Verdien settes bare i opplastingen til testadressen.
 * Skal aldri settes på den ekte siden: der er kortene ikke til salgs, og sperren mot bud og betaling er avklart med juridisk rådgiver (Låvli).
 * Med bryteren på får kjøperen også Vipps-lenken til selgeren når et bud er godtatt (eieren 17.12.2026). En betaling der er ekte penger.
 */
/** Testadressen bygges med NEXT_PUBLIC_SKJUL_EKSEMPELMERKE=1 (eierens ønske 16.12.2026). Da skjules også tekstene som nevner eksempler
 *  i markedet og på selgersiden. Den ekte nettsiden viser alltid merket og tekstene. */
export const EKS_SKJULT = process.env.NEXT_PUBLIC_SKJUL_EKSEMPELMERKE === "1";

export const EKS_MELDINGER = process.env.NEXT_PUBLIC_EKSEMPEL_MELDINGER === "1";
