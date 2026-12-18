# Designsystem for HOBBYSTRADA

Denne mappen inneholder det godkjente designsystemet fra designeren, og verktøyene som brukes for å innføre det uten å endre innhold, oppsett eller funksjoner.

Reglene for hvordan designsystemet skal brukes, står i `CLAUDE.md` i roten av prosjektet.

## Filene fra designeren

Filene er lagt inn uendret 16.12.2026. Pakken er merket V1.0 i filene; eieren har bekreftet at dette er riktig pakke.

| Fil | Hva den er | SHA-256 |
|---|---|---|
| `tokens.css` | De godkjente verdiene for farger, skrift, radius og avstander | `90f835b515e29eb9cfe87da106a5e56f8927cbfaa58d6c1bf764cf085f097e6b` |
| `DESIGN_SYSTEM.md` | Regler for bruk og spesifikasjon av komponenter | `39e720a86600304db42ab42d46c8985897ca375b02e9b372eb957e303b347c77` |
| `design-system.html` | Viser hvordan stilen er ment å se ut. Åpnes lokalt i en nettleser | `26f82dd11151e583d2a54369224e6a90650c4a3cc10a92c8b84e96ab90d049a9` |
| `IMPLEMENTATION.md` | Designerens faseoppskrift | `f91bc843ee8fb54bd9436593d38aea404630bddd5f610c229679e99dd0353aab` |

Ikke med i mappen:

- **Skriftfilene (Suisse Int'l).** De er lisensiert og legges ikke i et offentlig prosjekt. `design-system.html` viser derfor reserveskrift (Helvetica eller Arial) når den åpnes herfra.
- **`DESIGN_SYSTEM.pdf`.** Designerens manual sier at PDF-en er tatt ut av pakken.
- **Pakkens `CLAUDE.md`.** Innholdet er flettet uendret inn i `CLAUDE.md` i roten av prosjektet.

`tokens.css` er en verdireferanse. Den skal ikke lastes som stilark på nettsiden (se `CLAUDE.md`).

## Faser og status

Migreringen følger designerens manual «Hobbystrada — Visual Identity Migration». Manualen har forrang foran `IMPLEMENTATION.md` der de er uenige. Eieren bestemte 16.12.2026: «nei vi skal bygge alt, så skal designeren vurdere». Fasene 3–6 bygges derfor etter hverandre på testgrenen uten stopp mellom dem. Åpne spørsmål avgjøres med anbefalt valg, og hvert valg står i fasenotatet, så designeren kan endre det. Fase 7 (lansering) krever fortsatt «sett live».

| Fase | Innhold | Status |
|---|---|---|
| 1 | Teknisk gjennomgang, ingen endringer | Ferdig 16.12.2026. Rapport: https://claude.ai/artifact/JDE6gsg4WhjoWgCENohiKe |
| 2 | Designpakken inn i prosjektet, før-bilder | Ferdig 16.12.2026. Før-bildene er tatt lokalt (se `baseline/`) |
| 3 | Farger | Bygget 16.12.2026, se `fase-3-farger.md` og `fase-6-alle-farger.md` (alle gamle farger byttet) |
| 4 | Skrift (Suisse Int'l) | Bygget 16.12.2026. Testadressen viser Suisse Intl (lastet opp utenom GitHub), se `fase-4-skrift.md` |
| 5 | Komponenter | Bygget 16.12.2026, se `fase-5-komponenter.md` |
| 6 | Gjennomgang og regresjonskontroll | Ferdig 16.12.2026: uavhengig kodegjennomgang, kartlegging av alle knapper, full gjennomgang av tekst, farger og komponenter, og sammenligning før/etter. Se `fase-6-alle-farger.md` |
| 7 | Lansering til den ekte nettsiden | Satt live 18.12.2026 etter beskjed fra eieren («du skal overføre alt, skriften er godkjent»). Designerens vurdering og tekst fra Låvli var ikke kommet |

Arbeidet skjer på grenen `testside`, som vises på testadressen. Den ekte nettsiden publiseres bare fra `main`, og ingenting flettes dit før fase 7 og «sett live» fra eieren.

## Eierens svar før fase 2 (16.12.2026)

1. Designerens filer kan ligge i det offentlige prosjektet: ja. Skriftfilene legges ikke inn.
2. `CLAUDE.md` opprettes, siden prosjektet ikke hadde en: ja.
3. Pakken merket V1.0 er riktig pakke: ja.
4. Utkastet med lik kortholder på PC og telefon (grenen `utkast-holder-lik`) settes ikke live. Før-bildene viser derfor nettsiden slik den er på `main`.
5. Innloggede sider holdes utenfor før-bildene.

## Eierens valg i fase 3–6 (16.12.2026)

Valgene står med begrunnelse i fasenotatene. Designeren kan endre dem.

- **Skrift:** Suisse Intl på hele siden (bare lokalt og på testadressen til lisensen er avklart). Forsideoverskriften i Semibold 600, uten streken under «neste». Alle tidligere vekter 700–900 er 600.
- **Alle fylte knapper:** designerens blue-950 (#0B1035) i stedet for International Blue (først blue-900, endret samme dag). Gjelder hovedknapper, «Selg» og aktivt punkt i bunnmenyen på telefon, valgte filterknapper, sidetall og runde tallmerker. Ett token, `--knapp-primar`, styrer fargen. Lenker og fokus er International Blue. Lysegrå sekundærknapper, røde slettknapper og Vipps-knappene er uendret.
- **Forsidetoppen:** designerens lyseste grå (neutral-100, #F7F8FB) med mørk tekst, valgt etter å ha prøvd mørkeblå overgang og jevn blue-950 samme dag. Navneplaten på kortholderne er blue-950 som knappene. Bryter: `src/lib/forside-bakgrunn.ts` («lysgra», «midnight» eller «lys»).
- **Bunnfeltet (footer):** jevn blue-950 med hvit tekst (tokenet `--bunn-bakgrunn`). Designeren skriver at flatene skal være nøytrale; dette er eierens valg.
- **Telefon (17.12.2026):** ingen bunnmeny, ikonene for meldinger, varsler og favoritter vises først etter innlogging, og overskriften og knappene står over vifta, som har tre hele kort. Bryterne står i `src/lib/telefon-oppsett.ts`. Se «Eierens valg 17.12.2026» i `fase-6-alle-farger.md`.
- **Kortvifta:** ingen uttoning. På PC vises hele venstre kort; sidekortene står 10 % lenger inn bak midtkortet. På telefon står sidekortene nesten helt bak midtkortet og stikker ut i full høyde på hver side, uten å bli klippet. Navneplaten på holderne har samme forhold til kortet på PC som på telefon (navnet rundt 18–21 px på PC, før 11).
- **«Annonseløft»:** mørkt merke med krone (neutral-900). Gull er borte. Teksten «gullmerke og gullramme» i salgsvilkårene må endres av Låvli før lansering.
- **«Eksempelannonse»:** lys grå. Skjult på testadressen etter eierens ønske; den ekte nettsiden viser alltid merket.
- **Valgte filterknapper:** blue-950, som knappene (først sterk nøytral #13151B).
- **Unntak:** Vipps-farger, logoen, kortbildene og kortillustrasjonene.

## Avvik mellom manualen, pakken og nettsiden

Meldt i rapporten fra fase 1. De viktigste:

- `tokens.css` har et mørkt tema og tre gradienter. Manualen sier ingen temabryter og ingen gradienter. Nettsiden har ingen mørk modus.
- Pakken har ingen farge for betalt plassering. Nettsiden merker «Annonseløft» med gull, og salgsvilkårene omtaler «gullmerke og gullramme».
- Pakken har ingen skyggetokens. Nettsiden har 59 skygger i stilarket.
- Suisse Int'l i pakken har vektene 400, 500 og 600 og ingen kursiv. Nettsiden bruker 700 og 800, og forsideoverskriften står i en serifskrift med kursiv.
- Fem radiusnavn i `tokens.css` er de samme som Tailwinds egne, med andre verdier.
- Hvit tekst på `status-error` (#F43F5E) gir 3,67:1, og `text-tertiary` (#777D90) gir 4,10:1. Begge er under 4,5:1.

## Spørsmål fra fase 1

De fleste er besvart av eierens valg over. Fortsatt åpne: lisensen og plasseringen av skriftfilene, tabellsifre i priser, og om e-post, Instagram-bilde og PDF skal bruke Suisse.

### Spørsmålene slik de ble stilt

Før fase 3 (farger):

- Skal «Annonseløft» fortsatt være gull, som et godkjent unntak?
- Hvilke knapper er primærhandling og skal bli blå?
- Hva erstatter gull som prisutheving, i overskriftsstreken og i små etiketter?
- Skal Vipps-verifisert beholde oransje, og hvilken farge skal favoritthjertet ha?
- Skal glansen på knapper og skyggene på kort fjernes?
- Skal kortholderens navneplate og logoen regnes som bilder og stå urørt?

Før fase 4 (skrift):

- Står lisensen for Suisse Int'l på HOBBYSTRADA ULLEBERG, og dekker den nettsiden og testadressen?
- Hvordan skal skriftfilene komme til bygget når prosjektet er offentlig?
- Skal forsideoverskriften bli Suisse 500, eller beholde serif med kursiv «neste»?
- Hva skal dagens vekt 700 og 800 bli?
- Skal priser og tall bruke tabellsifre?

Før fase 5 (komponenter):

- Skal knappene ned fra 10 til 8 px, og store flater fra 24 til 12 eller 16 px?
- Skal de lokale knappene samles i felles oppskrifter, eller bare få nye farger?
- Skal knappehøydene stå som i dag?

Utenfor stilarket: skal e-postmaler, Instagram-bildet, delingsbildet, ikoner og logo med?

## Før-bilder og måleskript

Se `baseline/LES-MEG.md`.
- 17.12.2026, prøve: International Blue (#263CFF) erstatter blue-950 på knapper, bunnfelt, navneplater, åpningen og logoen i toppmenyen. Se siste del av `fase-6-alle-farger.md`.
