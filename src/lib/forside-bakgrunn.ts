/**
 * BRYTER: bakgrunnen bak toppen av forsiden (overskrift, knapper og kortvifta), på PC og telefon.
 * «lysgra»:   designerens lyseste grå (neutral-100, #F7F8FB) med mørk tekst. Valgt av eieren 16.12.2026 på testsiden («lysest grå»).
 * «midnight»: jevn mørkeblå (blue-950, tokenet --flate-midnight) med hvit tekst. Eierens forrige valg samme dag.
 * «lys»:      hvit flate som før migreringen.
 */
export const FORSIDE_BAKGRUNN = "lysgra" as "lysgra" | "midnight" | "lys";

/** Klassen som settes på forsidetoppen (PC og telefon). Stilene ligger i globals.css. */
export const FORSIDE_KLASSE = FORSIDE_BAKGRUNN === "midnight" ? " forside-midnight" : FORSIDE_BAKGRUNN === "lysgra" ? " forside-lysgra" : "";
