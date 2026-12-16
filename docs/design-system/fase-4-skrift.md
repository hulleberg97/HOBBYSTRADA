# Fase 4 – skrift (Suisse Intl)

Bygget 16.12.2026 på testgrenen, oppå fase 3. Alle valg under kan designeren endre.

## Hva som er gjort

- **Én skrift overalt:** `--font-primary` fra `tokens.css` («Suisse Intl», «Helvetica Neue», Arial) brukes til brødtekst, overskrifter og tall. Schibsted Grotesk, Sora og Fraunces (Google Fonts) er tatt ut av `layout.tsx`, så nettsiden henter ikke lenger skrift fra Google.
- **Skriftfilene ligger ikke i repoet.** `@font-face` i `globals.css` peker på `/fonts/suisse/SuisseIntl-{Regular,Medium,Semibold}.woff2`. Mappen `public/fonts/suisse/` står i `.gitignore`. Uten filene (testadressen og bygg fra GitHub) vises reserveskriften. Filene legges inn først når lisensen står på HOBBYSTRADA ULLEBERG og det er bestemt hvor de skal ligge.
- **Ingen falsk fet:** `font-synthesis-weight: none`. Tailwinds `font-bold`, `font-extrabold` og `font-black` er satt til 600, og alle `font-weight: 700/800/900` i `globals.css` er satt til 600 (Suisse Intl har bare 400, 500 og 600).
- **Overskrifter:** `.font-heading` har vekt 500 (typeskalaen sier 500 for alle overskrifter).
- **Forsideoverskriften «Finn ditt neste kort»:** Suisse Intl Semibold 600 (eierens ønske 16.12.2026: «suisse bold på forsiden»; pakken har ingen Bold 700, så Semibold er den kraftigste vekten), sporing -0,045 em. «neste» er ikke kursiv. Den blå streken under «neste» er skjult etter eierens ønske («fjern den streken, den passer ikke»); elementet `.mt-strek` står igjen uten strek.
- **Magasintittelen** (`.mag-tittel`) og de skjulte variantene som brukte Sora, Jakarta eller Fraunces, bruker nå `--font-primary`.

## Kontrollert lokalt (med skriftfilene)

- Alle tre vektene lastes, ingen feil på siden.
- PC: overskrift, knapper, vifte og infolinje får plass uten å rulle i 15 vindusstørrelser fra 1024 × 700 til 3840 × 2000.
- Telefon: navn og sett på navneplaten kuttes ikke på bredder fra 320 til 430. Konstantene for tegnbredde (0,68 og 0,56) er beholdt; de gir fortsatt plass med Suisse Intl.
- Telefontesten med simulert berøring er bestått (samme ene `target-size`-merknad som før fasen).
- Uten skriftfilene sitter streken under «neste» fortsatt ved grunnlinjen.

## Ikke gjort her (fase 5)

Vekt på korttitler (medium) og priser (semibold) i rutenettet, knappetekst 500 og størrelser på merker hører til komponentfasen.

## Testadressen med Suisse Intl (16.12.2026)

Eieren ba om at Suisse Intl skal vises på testadressen. Filene kan ikke ligge i GitHub, fordi prosjektet er offentlig. Derfor:

- Testadressen (`hobbystrada-test.vercel.app`) bygges ikke lenger automatisk fra grenen `testside`. Domenet er koblet til grenen `testside-skrift`, som ikke skal oppdateres.
- En oppdatering lastes opp fra en lokal kopi av `testside` med skriftfilene lagt i `public/fonts/suisse/` (Vercel CLI, `vercel deploy`, forhåndsvisning, aldri `--prod`). Deretter pekes testadressen til den nye opplastingen (alias).
- Skriftfilene ligger bak passordet: uten innlogging sendes forespørselen til `/privat`.
- Den ekte nettsiden er ikke berørt og bruker fortsatt ikke Suisse Intl. Før skriften kan brukes der, må lisensen stå på HOBBYSTRADA ULLEBERG, og det må bestemmes hvor filene skal ligge.
- Slik tilbakestilles testadressen til vanlig drift: sett domenets gitBranch tilbake til `testside` i Vercel (Settings → Domains) og slett grenen `testside-skrift`.
## Justert etter før/etter-sammenligningen (fase 6)

Suisse Intl er litt bredere enn Schibsted Grotesk. To steder ble for trange:

- Knappene øverst på telefonforsiden gikk 1–2 px utenfor raden. De har fått knappetekstens sporing fra typeskalaen (-0,01 em).
- Raden «Lagre / Del / Rapporter» på annonsesiden gjorde siden 2 px for bred på 320 px skjermer. Raden kan nå bryte til to linjer når den ikke får plass (`flex-wrap`). Den kontaktknappen som følger med nederst på telefon, har samme sporing.
- Navnet i den faste linjen nederst på annonsesiden kuttes med «…» litt tidligere enn før for lange navn (for eksempel Bastian Schweinsteiger på 390 px). Det er tilsiktet kutting som før.
