# HOBBYSTRADA – prosjektinstruksjoner

Denne filen leses automatisk i hver økt. Den ble opprettet 16.12.2026 i fase 2 av den visuelle migreringen.
Prosjektet hadde ingen `CLAUDE.md` fra før. Prosjektreglene under er hentet fra `docs/STATUS.md`, som fortsatt gjelder.
Står noe ulikt her og i `docs/STATUS.md`, gjelder `docs/STATUS.md`, og avviket meldes til eieren.

## Prosjektregler (fra `docs/STATUS.md`)

- Les `docs/STATUS.md` først i en ny økt. Den forklarer hvor prosjektet står og hvordan eieren vil jobbe.
- Eieren er ikke-teknisk. Svar alltid på norsk.
- Visuelle endringer vises som utkast (egen gren, bilde eller testadresse) og går først live når eieren sier «live» eller «sett live».
- Tekst- og juridiske endringer fra eierens juridiske rådgiver legges inn ordrett. Avvik flagges tilbake.
- Be aldri om hemmelige nøkler i chatten, og lim dem aldri inn. Nøkler ligger i Vercel. Supabase-SQL kjører eieren selv.
- Prosjektet på GitHub er offentlig. Legg aldri passord, e-postadresser, nøkler eller lisensierte filer i repoet.
- Den ekte nettsiden publiseres fra `main`. Publisering: `npm run build`, commit, `git push -u origin main`, vent til Vercel melder READY.
- Lokal testing: `PORT=3718 npx next start -p 3718`. Lokalt bygg bruker seed-data uten Supabase. Stopp bare servere du selv startet.
- Kontroller før commit: `npx tsc --noEmit -p .`, `npx eslint src` og `npm run build`. `npm run lint` feiler på gamle skisseskript i `docs/utkast-forside/`; koden i `src` skal være ren.
- Det finnes ingen automatiske tester og ingen CI. Endringer kontrolleres i nettleser med skript (se `docs/utkast-forside/` og `docs/design-system/baseline/`).

## Visuelt designsystem

All utvikling av brukergrensesnittet skal følge det godkjente designsystemet i `docs/design-system/`.
Les `DESIGN_SYSTEM.md`, `tokens.css` og `design-system.html` der før du endrer noe visuelt.

### Rekkefølge når kildene er uenige

1. Existing product structure, behavior, and functionality are non-negotiable.
2. `docs/design-system/tokens.css` defines approved visual token values.
3. `docs/design-system/DESIGN_SYSTEM.md` defines application rules and component specifications.
4. `docs/design-system/design-system.html` demonstrates intended visual styling.
5. Existing project instructions (the section above and `docs/STATUS.md`) continue to apply.

If any reference conflicts with another or with existing layout constraints, report the conflict before implementing it.
Do not introduce parallel styling systems or duplicate component libraries.
Designerens manual («Hobbystrada — Visual Identity Migration») har forrang foran `IMPLEMENTATION.md` der de er uenige.

### Designerens instruksjoner

Teksten under er designpakkens `CLAUDE.md` (V1.0), uendret.

> Consult DESIGN_SYSTEM.md, tokens.css and design-system.html before UI work.
>
> Use International Blue as the sole chromatic brand accent; keep marketplace surfaces neutral. Reserve blue for primary actions, links, selected states and focus. Preserve original imagery and meaningful status distinctions. Gradients are optional communication assets, not default UI. Use primary/secondary text for essential information; tertiary and lower tokens are decorative or disabled only. Use stroke-control for essential control boundaries and validate WCAG AA in context. Never use color alone to communicate state.
>
> Use licensed local Suisse Intl Regular 400, Medium 500, Semibold 600; verify actual font metadata. Use fallback until fonts are supplied. Preserve semantic headings and responsive wrapping. Sizes are reference targets, not permission to change layout.
>
> Buttons: primary blue, neutral inverse, secondary muted, outline transparent with accessible control border, ghost transparent with subtle hover, subtle selected fill, destructive error text/fill. Default radius 8px, reference heights 32/40/48px. Preserve existing dimensions and touch targets. Inputs: subtle fill, control border, 8px radius, blue focus outline, error state with text. Chips: full radius, neutral inactive, strong neutral or brand selected. Cards: 12px radius, subtle border, neutral image surface, medium title, semibold price. Badges: 4px radius, neutral metadata, semantic status only. Dialogs: elevated surface, 16px radius, restrained shadow. Preserve existing hover, pressed, focus-visible, selected, loading, disabled, error and success behavior. Spacing scale is for future use only; do not globally change padding, margins or grids.
>
> Preserve all content, routes, layout, component composition, spacing, breakpoints, navigation, animations, user flows, functionality, APIs, authentication, authorization and data. No new components, dependencies or theme feature. Adapt existing shared components rather than replacing them. If visual targets conflict with layout or accessibility, report and seek approval. Reference examples are fictional and must not be copied into production.

### Slik gjelder instruksjonene i dette prosjektet

- **Faser.** Migreringen har sju faser. Eieren bestemte 16.12.2026 at fasene 3–6 bygges etter hverandre uten stopp, og at designeren vurderer helheten etterpå. Valg som er tatt uten designerens svar, står i fasenotatene. Fase 7 krever «sett live». Eieren satte hele testversjonen live 18.12.2026, før designerens vurdering. Status står i `docs/design-system/LES-MEG.md`.
- **Egen gren.** Videre utvikling skjer på grenen `testside`, som vises på testadressen. Ingenting flettes til `main` før eieren sier «sett live».
- **Én stilkilde.** All stil ligger i `src/app/globals.css` og i Tailwind-klasser. `docs/design-system/tokens.css` er verdireferanse og skal ikke lastes som eget stilark. Fem av navnene i filen (`--radius-xs` til `--radius-xl`) er de samme som Tailwinds egne, med andre verdier.
- **Globale regler styrer mer enn klassene.** `globals.css` overstyrer farge og radius på mange Tailwind-klasser. Sjekk beregnet stil i nettleser før og etter en endring; ikke stol på klassenavnet.
- **Skriftfilene er ikke i repoet, og skal aldri dit.** Eieren bekreftet 18.12.2026 at Suisse Int'l er godkjent for nettsiden. Filene ligger på den ekte siden (`/fonts/suisse/`), og `scripts/hent-skrift.mjs` henter dem derfra før hvert bygg. Bygget til den ekte siden stopper hvis de ikke kan hentes. Mangler de på den ekte siden, må de lastes opp på nytt fra designerens pakke (se `docs/STATUS.md`).
- **Mørkt tema og gradienter brukes ikke.** `tokens.css` definerer begge, men nettsiden har ingen temabryter, og manualen sier at ingen skal lages.
- **Skiller som skal bevares:** merkingen av betalt plassering («Annonseløft»), «Eksempelannonse», Vipps-merkene, og feil, advarsel, suksess og ulest. Farge skal aldri være eneste signal.
- **Uavklart per fase 2:** fargen på «Annonseløft», hvilke knapper som skal bli blå, forsideoverskriften i serif, og vektene over 600. Se listen i `docs/design-system/LES-MEG.md`. Ikke bestem dette selv.
- **Før-bilder og måleskript** ligger i `docs/design-system/baseline/`. Sammenlign mot dem etter hver visuell endring.
