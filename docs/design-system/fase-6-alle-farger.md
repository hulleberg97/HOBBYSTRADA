# Alle gamle farger byttet, Midnight på forsiden (16.12.2026)

Eieren ba om at alle gamle farger og skrifttyper byttes til designsystemet før lenken sendes til designeren.

## Byttet
- Marine, gull, krem og varmgrå er erstattet med tokens fra `tokens.css` (nøytrale, blå og statusfarger) i `globals.css` og i komponentene.
- «Annonseløft» er mørk (neutral-900) med krone (valg 1), også «Aktivt løft» på Min side. Gull er fjernet.
- «Eksempelannonse» er lys grå.
- Kortholderen er nøytral. E-post, Instagram-bilde og PDF bruker samme farger og Suisse Intl.

## Forsiden: gradienten «Midnight»
- Toppen på PC og telefon har `--gradient-midnight` med hvit tekst (`--text-inverse`). Bryter: `src/lib/forside-bakgrunn.ts`.
- Knappene på den mørke flaten: «Se alle annonser» er nøytral invers (hvit), «Legg ut kort» er kontur i hvitt.
- Navneplaten på kortholderen og infolinjen under vifta har samme gradient og hvit tekst. «Annonseløft» i infolinjen er hvit.
- Fokusringen på mørk flate er blue-300, som designeren bruker for mørk flate.
- Kortvifta har ingen uttoning mot kantene og ingen mørk hinne over sidekortene. Kortstørrelsen er uendret.
- Gradienten er gjort mørkere etter eierens ønske: blue-950 → blue-900 → blue-800 (alle fra tokens.css), i stedet for designerens Midnight som ender i International Blue.
- PC: hele venstre kort synes. Sidekortene står 10 % lenger inn bak midtkortet (OPPSETT.pcTett i KortScene.tsx), og vifta klippes ved ytterkanten av sidekortene i stedet for ved kolonnen. Målt i 12 vindusstørrelser fra 1024 × 700 til 3840 × 2000: hele kortet synes, minst 15 px luft til teksten, ingen vannrett rulling.
- Telefon er uendret: der ville et helt venstre kort dekke overskriften.
- Designeren skriver at gradientene er valgfrie og hører til kommunikasjon. Valget må godkjennes av ham.

## Eksempelmerket på testadressen
- Testadressen bygges med `NEXT_PUBLIC_SKJUL_EKSEMPELMERKE=1`, så merket «Eksempelannonse» vises ikke der (eierens ønske).
- Den ekte nettsiden bygges uten denne verdien og viser alltid merket. Opplysningene på selve annonsesiden («Ikke til salgs», «Dette er en eksempelannonse») står fortsatt.

## Rettet etter uavhengig gjennomgang
- Felt: hover gir mørkere kant, deaktivert felt ser deaktivert ut.
- Søkefeltet i toppmenyen har kontrollkant (stroke-control).
- Fokusring i bunnteksten: blue-300 (kontrast over 3:1 mot mørk flate).
- Mørke knapper har hover og trykk igjen.
- Dialoger har den dempede skyggen fra designsystemet.
- Alle priser står i Semibold 600 (klassen `pris-tall`).
- Chips, faner og runde ikonknapper er runde igjen.
- Valgt annonseløft beholder den blå valgrammen ved hover.
- Ulest samtale i meldinger får blå flate igjen.
- Konturknappen på telefonforsiden har kontrollkant, hovedknappen har hover og trykk.

## Ikke endret
- Logoen (gull strek i merket), Vipps-merket, kortbildene og bildet i e-posttoppen.
- Teksten «gullmerke og gullramme» i salgsvilkårene og prisbeskrivelsene. Den må endres av juridisk rådgiver før lansering.

## Åpent til designeren og eieren
- Reserveskriften (Arial på Windows) har ikke vekt 500, så Medium vises som Regular uten skriftfilene. Skriftfilene må være på plass før lansering.
- Infolinjen på telefon kutter settnavnet når «Annonseløft» står ved siden av. Det gjør den også på den ekte siden i dag.
