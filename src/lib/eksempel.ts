/**
 * BRYTER: hvor merket «Eksempelannonse» vises på forsiden.
 * «alle»:     på kortene i karusellen og på annonsekortene (slik det var til og med 22. november).
 * «annonser»: ikke i karusellen på telefon, men fortsatt på annonsekortene lenger ned. Valgt av eieren 22. november.
 * «ingen»:    heller ikke på annonsekortene på forsiden.
 * Karusellen på PC styres av EKS_I_KARUSELL_PC under. Merket står uansett på selve annonsesiden, i markedet og i søk. Kortene er HOBBYSTRADAs egne og ikke til salgs,
 * så valget bør være avklart med juridisk rådgiver (Låvli).
 */
export const EKS_MERKE_FORSIDE = "annonser" as "alle" | "annonser" | "ingen";

/** Merket på kortene i karusellen på telefon. */
export const EKS_I_KARUSELL = EKS_MERKE_FORSIDE === "alle";
/**
 * BRYTER: merket på kortene i karusellen på PC. «false» = likt som på telefon (valgt av eieren 15. desember, «ønsker at utseende skal være likt»).
 * Sett til «true» for å få merket tilbake på holderne på PC.
 */
export const EKS_I_KARUSELL_PC = false as boolean;
/** Merket på annonsekortene på forsiden. */
export const EKS_PA_ANNONSEKORT = EKS_MERKE_FORSIDE !== "ingen";
