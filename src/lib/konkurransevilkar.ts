import { COMPANY } from "./company";

/** Konkurransevilkårene er Låvlis tekst av 24. desember 2026, lagt inn ordrett, med ett unntak: overskriften er rettet av eieren samme dag,
 *  fordi premien er et kort og ikke en draktbit. Endringer skal ellers komme fra Låvli.
 *  Punkt 1 (andre avsnitt), 6 (siste avsnitt), 8 og 10 er endret etter Låvlis tekst av 28. desember 2026 (Facebook og TikTok i tillegg til Instagram).
 *  Et avsnitt er en streng. Lenker skrives [tekst](/sti). */
export const KONKURRANSE_TITTEL = "Konkurransevilkår – Vinn et signert Haaland-kort med kampbrukt draktbit";
export const KONKURRANSE_UPDATED = "28. desember 2026";

export const KONKURRANSEVILKAR: { title: string; blocks: string[] }[] = [
  {
    title: "1. Arrangør",
    blocks: [
      `Konkurransen arrangeres av Hobbystrada Ulleberg, org.nr. ${COMPANY.orgnr}, ${COMPANY.street}, ${COMPANY.postal}, e-post ${COMPANY.email} («Hobbystrada»).`,
      "Konkurransen deles på Instagram, Facebook og TikTok, men du deltar bare på Hobbystrada, slik punkt 5 beskriver. Konkurransen er ikke sponset, støttet eller administrert av, eller tilknyttet, Instagram, Facebook, Meta eller TikTok. Ved å delta bekrefter du dette, og du fritar dem for ethvert ansvar knyttet til konkurransen. Konkurransen har heller ingen tilknytning til Erling Braut Haaland eller kortprodusenten, og er ikke godkjent av dem.",
    ],
  },
  {
    title: "2. Premie",
    blocks: [
      "Premien er ett samlekort av Erling Haaland med signatur og en bit av kampbrukt drakt. Premien kan ikke byttes i kontanter eller andre varer. Det trekkes én vinner.",
    ],
  },
  {
    title: "3. Konkurranseperiode",
    blocks: ["Konkurransen starter 24. desember 2026 og varer til og med 30. januar 2027 kl. 23.59. Trekningen skjer 31. januar 2027."],
  },
  {
    title: "4. Hvem kan delta",
    blocks: [
      "Konkurransen er åpen for personer som er 18 år eller eldre og bosatt i Norge. Deltakeren må ha en brukerkonto på Hobbystrada. Kontoen opprettes med innlogging via Vipps.",
      "Det er gratis å delta. Deltakelse krever ikke kjøp, og deltakeren trenger ikke å samtykke til å få markedsføring. Kjøp av annonseløft gir ingen bedre vinnersjanse.",
      "Hobbystrada kan be vinneren bekrefte at vilkårene for å delta er oppfylt, for eksempel alder.",
    ],
  },
  {
    title: "5. Slik deltar du",
    blocks: [
      "Du deltar ved å legge ut minst én annonse for et kort på Hobbystrada i konkurranseperioden. Annonsen må gjelde et ekte kort som du eier og har rett til å selge, og den må følge reglene for bruk av Hobbystrada.",
      "Hver deltaker har én vinnersjanse, uansett hvor mange annonser deltakeren legger ut.",
      "Hobbystrada kan holde utenfor konkurransen annonser som er falske, villedende eller i strid med reglene for bruk av nettsiden. Det samme gjelder annonser som er lagt ut bare for å delta i konkurransen, uten at kortet faktisk tilbys for salg.",
    ],
  },
  {
    title: "6. Trekning og varsling av vinneren",
    blocks: [
      "Vinneren trekkes tilfeldig blant alle deltakere med minst én gyldig annonse i konkurranseperioden.",
      "Vinneren varsles via kontaktinformasjonen som er registrert på brukerkontoen på Hobbystrada. Vinneren må svare innen 7 dager etter varselet. Svarer vinneren ikke innen fristen, eller viser det seg at vinneren ikke oppfyller vilkårene, trekkes en ny vinner på samme måte.",
      "Vinnerens fornavn, slik det vises på annonsene på Hobbystrada, offentliggjøres på Hobbystradas profil på Instagram etter trekningen. Hvis vinneren samtykker, offentliggjøres fornavnet også på Hobbystradas profiler på Facebook og TikTok.",
    ],
  },
  {
    title: "7. Utlevering av premien",
    blocks: [
      "Premien sendes til vinneren uten kostnad innenfor Norge. Vinneren må oppgi en leveringsadresse i Norge. Premien sendes så snart som mulig etter at vinneren har bekreftet at premien tas imot.",
    ],
  },
  {
    title: "8. Personopplysninger",
    blocks: [
      "Hobbystrada Ulleberg er behandlingsansvarlig for personopplysninger som behandles i konkurransen.",
      "For å gjennomføre trekningen bruker vi opplysninger vi allerede har om deg fra kontoen og annonsene dine: navn, e-post og hvilke annonser du har lagt ut i konkurranseperioden. For vinneren behandler vi i tillegg leveringsadressen vinneren oppgir, og fornavnet som offentliggjøres etter punkt 6.",
      "Opplysningene brukes bare til å gjennomføre trekningen, kontakte og offentliggjøre vinneren, sende premien og dokumentere at premien er delt ut. De brukes ikke til markedsføring. Grunnlaget for behandlingen er avtale, det vil si at du deltar i konkurransen på disse vilkårene (personvernforordningen artikkel 6 nr. 1 bokstav b).",
      "Offentliggjøring av fornavnet på Facebook og TikTok skjer bare med vinnerens samtykke (personvernforordningen artikkel 6 nr. 1 bokstav a), og samtykket kan trekkes tilbake når som helst.",
      "Listen over deltakere slettes når vinneren har tatt imot premien. Opplysninger om vinneren og dokumentasjon på at premien er sendt, slettes 12 måneder etter at premien er sendt. Bortsett fra fornavnet som offentliggjøres etter punkt 6, deles opplysningene ikke med andre enn fraktleverandøren som leverer premien.",
      `Du har rett til innsyn, retting, sletting, begrensning av behandlingen og dataportabilitet, og du kan klage til Datatilsynet. Skriv til ${COMPANY.email} for å bruke rettighetene dine. [Personvernerklæringen](/personvern) på hobbystrada.no gjelder i tillegg.`,
    ],
  },
  { title: "9. Skatt", blocks: ["Premien har en verdi under 10 000 kroner og er derfor ikke skattepliktig for vinneren."] },
  {
    title: "10. Øvrige forhold",
    blocks: [
      "Hobbystrada kan avlyse eller endre konkurransen dersom det oppstår forhold utenfor Hobbystradas kontroll, for eksempel tekniske feil eller misbruk. Endringer skal ikke stille deltakerne dårligere, og de kunngjøres på Hobbystradas profiler på Instagram, Facebook og TikTok og her i vilkårene, med dato for endringen.",
      `Spørsmål om konkurransen kan sendes til ${COMPANY.email}, via [kontaktskjemaet](/kontakt) på hobbystrada.no eller som direktemelding på Instagram.`,
    ],
  },
  {
    title: "Endringer 28. desember 2026",
    blocks: [
      "Konkurransen deles nå også på Facebook og TikTok. Punkt 1: Lagt til at konkurransen ikke er tilknyttet Instagram, Facebook, Meta eller TikTok, og at deltakerne fritar dem for ansvar. Punkt 6 og 8: Vinnerens fornavn offentliggjøres på Facebook og TikTok bare med vinnerens samtykke. Punkt 10: Endringer kunngjøres på Instagram, Facebook og TikTok og her i vilkårene. Reglene for å delta er ikke endret.",
    ],
  },
];
