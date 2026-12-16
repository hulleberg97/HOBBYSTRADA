# Fase 5 – komponenter

Bygget 16.12.2026 på testgrenen, oppå fase 3 (farger) og fase 4 (skrift). Alle valg under kan designeren endre. Høyder, bredder, avstander og oppsett er ikke endret.

## Hva som er gjort

| Komponent | Endring | Hvor |
|---|---|---|
| Knapper med fast høyde (`h-9` til `h-14`) | 8 px hjørner (var 10 px, eller helt runde på telefonforsiden) | `globals.css` (regel for `rounded-full`, ny regel for `rounded-md` til `rounded-2xl` i `<main>`, `.kun-mobil`, `.tl-knapper`) |
| Felt og nedtrekk | 8 px hjørner, dempet fylt flate (`--fill-subtle`), kontrollkant (`--stroke-control`), blå kant ved fokus (`--stroke-focus`) | `ui.tsx` (`field`), `SellForm.tsx`, `EditListing.tsx`, ny regel i `globals.css` for felt med `border` i `<main>` |
| Filterpiller og faner (chips) | Uendret: helt runde, nøytral inaktiv, mørk valgt | – |
| Kort i rutenettet | Bildeflaten har 12 px hjørner (som før). Tittel medium 500 (var 400), pris semibold 600 (var 500 på markedet) | `globals.css` (`.card-title`, `.card-pris`) |
| Merker | 4 px hjørner (var helt runde): «Annonseløft», «Solgt», korttype, gradering (PSA) | `ListingCard.tsx`, `KortScene.tsx`, `KortKarusell.tsx`, `BoostPicker.tsx`, `annonse/[slug]/page.tsx`, `.fs-k-loft` |
| Dialoger | 16 px hjørner og mildere skygge: samtykkeboksen for informasjonskapsler og filterpanelet | `CookieConsent.tsx`, `FilterPanel.tsx` |

## Ikke endret (bevisst)

- Kortholderen i vifta, «Eksempelannonse»-merket, logoen, Vipps-merkene og bildene.
- Knappetekst har fortsatt vekt 600. Typeskalaen sier 500 for knapper; det er en synlig endring på alle knapper, så den er lagt fram for designeren som eget spørsmål.
- Den skjulte, opprinnelige telefontoppen (`.fb-to`) er ikke rørt.

## Kjent fra før (ikke fra designsystemet)

- I infolinjen under vifta på telefon vises en liten prikk foran «Annonseløft» når settnavnet ikke får plass. Den fantes også før fase 3.

## Kontrollert lokalt

- Ingen feil på forsiden, markedet, en annonse og salgsskjemaet, på telefon og PC, og ingen vannrett rulling.
- Telefontesten med simulert berøring er bestått (samme ene `target-size`-merknad som før).
- PC-forsiden får plass i 15 vindusstørrelser.
