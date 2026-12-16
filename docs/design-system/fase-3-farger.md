# Fase 3 – farger: valg og regler

Eieren ba 16.12.2026 om at alle fasene bygges på testsiden uten stopp, og at designeren vurderer helheten etterpå.
Der designerens spørsmål ikke er besvart, er valgene under brukt. Hvert valg kan endres ett sted.

Denne fasen endrer bare farger. Skrift, størrelser, avstander, radius, skyggers form, oppsett, innhold og funksjon skal være uendret.

## 1. Tokens

Designerens primitiver og semantiske tokens (lys utgave) legges i `:root` i `src/app/globals.css` med designerens egne navn:
`--blue-50` … `--blue-950`, `--neutral-0` … `--neutral-900`, `--alpha-100` … `--alpha-800`, `--fill-*`, `--text-*`, `--stroke-*`, `--action-*`, `--status-*`.

Ikke med i denne fasen: `--radius-*`, `--font-*`, `--space-*`, `--type-*`, `--gradient-*` og det mørke temaet.

### Dagens tematokens pekes til designerens

`@theme inline` bruker i dag `hsl(var(--x))`. Innpakningen `hsl()` fjernes overalt, og `--x` settes til en ferdig farge.

| Dagens token | Ny verdi |
|---|---|
| `--background` | `var(--fill-base)` |
| `--foreground` | `var(--text-primary)` |
| `--muted` | `var(--fill-muted)` |
| `--muted-foreground` | `var(--text-secondary)` |
| `--border` | `var(--stroke-default)` |
| `--ring` | `var(--stroke-focus)` |
| `--primary` | `var(--action-neutral)` |
| `--primary-foreground` | `var(--action-on-neutral)` |
| `--destructive` | `var(--status-error-text)` (#BE123C) |
| `--destructive-foreground` | `#FFFFFF` |
| `--ink`, `--ink-raised`, `--ink-soft` | `var(--neutral-900)`, `var(--neutral-900)`, `var(--neutral-800)` |
| `--accent`, `--accent-foreground` | Uendret gull. Brukes bare til betalt plassering, se punkt 4 |
| `--gold-light`, `--gold-deep` | Uendret der de merker betalt plassering; ellers erstattes bruken, se punkt 4 |

`--destructive` får tekstvarianten av feilfargen, fordi hvit tekst på `status-error` (#F43F5E) bare gir 3,67:1.

### Nye fargenavn for blå

Legges i `@theme inline`, slik at de blir vanlige Tailwind-klasser (`bg-brand`, `text-brand`, `ring-brand` …):

| Navn | Verdi | Bruk |
|---|---|---|
| `--color-brand` | `var(--action-primary)` | Primærhandling, lenker, fokus |
| `--color-brand-hover` | `var(--action-primary-hover)` | Mus over primærknapp |
| `--color-brand-pressed` | `var(--action-primary-pressed)` | Trykket primærknapp |
| `--color-brand-subtle` | `var(--fill-brand-subtle)` | Lys blå flate (info) |
| `--color-brand-muted` | `var(--action-selected)` | Valgt flate |
| `--color-brand-strong` | `var(--action-on-selected)` | Tekst på lys blå flate |

### Gråskalaen (`slate`)

`slate`-fargene pekes til designerens nøytrale skala i `@theme inline`, så de 870 klassene i komponentene følger med uten å endres:

| slate | nøytral |
|---|---|
| 50 | `--neutral-100` |
| 100 | `--neutral-200` |
| 200 | `--neutral-300` |
| 300 | `--neutral-400` |
| 400 | `--neutral-500` |
| 500 | `--neutral-600` |
| 600 | `--neutral-700` |
| 700 | `--neutral-700` |
| 800 | `--neutral-800` |
| 900 | `--neutral-900` |
| 950 | `--neutral-900` |

De globale reglene som i dag skriver om `slate`-klasser, beholdes, men får tokenverdier:

| Regel i dag | Ny verdi |
|---|---|
| `.text-slate-950`, `.text-slate-900` → `#111` | `var(--text-primary)` |
| `.text-slate-500/600/700` → varmgrå | `var(--text-secondary)` |
| `.text-slate-400` (i `main`) → `--nb-dempet` | `var(--text-tertiary)` |
| `.ring-slate-200/300` → `#e6e6e6` | `var(--stroke-default)` |
| `.border-slate-200/300` → `#ececec` | `var(--stroke-default)` |
| `.bg-slate-50/100` (i `main`) → `--nb-flate` | `var(--fill-subtle)` / `var(--fill-muted)` |

## 2. Farger skrevet rett i koden

| I dag | Blir |
|---|---|
| Marine `#0b1426`, `#0b1f32`, `#0f1c29`, `#060b13`, `rgb(11 20 38 / α)` på flater, tekst, kanter og skygger | `--neutral-900` (#13151B), med samme alfa: `rgb(19 21 27 / α)` |
| Nesten-svart tekst `#111` | `--text-primary` |
| Varmgrå tekst (`#6b655e`, `#5f5a54`, `#4a4640` o.l.) | `--text-secondary` |
| Varme, lyse flater (`#f7f5f0`, `#f5f1e8`, `#ebe6da`, `#e3dccb`, `--nb-*`) | `--neutral-100` … `--neutral-300` etter lyshet |
| Lyse grå kanter (`#e6e6e6`, `#ececec`) | `--stroke-default` |
| Glans og fargeovergang på knapper og flater | Flat farge fra token |
| `hover:bg-black` på mørk knapp | `hover:bg-slate-800` (nøytral 800) |

Fargeoverganger som er masker (`mask-image`) er funksjon, ikke farge, og står urørt.

## 3. Blå

Blå (#263CFF) brukes bare til:

1. **Primærhandling.** Felles `btnPrimary`, knappen som fullfører et skjema eller en flyt (logg inn, registrer, publiser og lagre annonse, send melding og bud, send kontaktskjema, gå til betaling), og den ene hovedknappen som leder inn i kjerneflyten på en side (den fylte knappen øverst på forsiden, hovedknappen i tomtilstander, 404).
   Klasser: `bg-brand text-white hover:bg-brand-hover active:bg-brand-pressed`.
2. **Lenker i tekst.** `text-brand`.
3. **Fokus.** Fokusringen og feltenes fokuskant: `--stroke-focus`.
4. **Valgt alternativ med kant eller ring** (valgt pakke, radioknapp, avkrysning): `--stroke-brand`, og `accent-color` på skjemakontroller.
5. **Ulest og info** (teller for uleste meldinger og varsler, infobokser): `--status-info` med tilhørende tekst- og flatefarge.

Blir værende nøytrale (#13151B via `bg-primary`):

- «Selg»-knappen i toppmenyen, valgte chips, faner og sidetall, tallsirkler, ikonknapper, egne chatbobler og merker. Referansen viser valgt chip som nøytral.
- «Åpne Vipps og betal selgeren», som er bevisst nøytral.
- Par av valg som i dag er like fremtredende (for eksempel i samtykkeboksen) skal fortsatt være like. Ingen av dem gjøres blå.

## 4. Gull

Gull er ikke en del av designsystemet. Det beholdes ett sted, som et unntak designeren må ta stilling til:

- **Merkingen av betalt plassering:** «Annonseløft»-merket (alle tre nivåer), rammen på fremhevede annonser, og visningen av pakkene der gull forklarer hva kjøperen får. Koden omtaler dette som lovpålagt merking, og salgsvilkårene nevner «gullmerke og gullramme».

Gull som bare er pynt, fjernes:

| I dag | Blir |
|---|---|
| Liten etikett over overskrifter (`Eyebrow`): gulltekst og gullstrek | `--text-secondary` og `--neutral-900` |
| Prisutheving i gull | `--text-primary` |
| Streken under «neste» i forsideoverskriften | `--action-primary` (blå) |
| Gullkant ved mus over kategorier og kort | `--stroke-control`; valgt tilstand `--stroke-brand` |
| Gull strek under toppmenyen | `--stroke-default` |
| Gull på budmerke i chat, teller på favoritter, bjelle, admin-lenke | Nøytral eller info, etter hva det betyr |
| Gull på «venter på betaling» | `--status-warning` med tekstfarge |

Urørt, fordi det er bilde eller tredjepart:

- Kortholderen på forsiden (ramme, navneplate med gullring, vindu), plassholderkortet og merket «Eksempelannonse».
- Logoen og ikonene.
- Vipps-oransje på «Verifisert med Vipps» og Vipps-innlogging.

## 5. Statusfarger

Designerens statusfarger er de samme som Tailwinds `emerald`, `amber` og `rose`. Klassene som finnes i dag, beholdes.

| Skille | I dag | Blir |
|---|---|---|
| Suksess | `emerald-*` | Uendret |
| Advarsel og «venter» | `amber-*` | Uendret |
| Feil og sletting | `destructive` #d02525, `red-*` | `destructive` #BE123C; `red-*` byttes til `destructive` |
| Ulest | `sky-600`, `sky-50` | `brand`, `brand-subtle` |
| Favoritt | `rose-600` | Uendret |
| Solgt og skjult | `slate` | Følger gråskalaen |

## 6. Utenfor denne fasen

- E-postmaler, Instagram-bildet, delingsbildet, ikoner, logo og PDF-kvittering.
- Død kode: regler og komponenter som ikke er i bruk, ryddes ikke. De kan få nye farger hvis det skjer av seg selv.
- Skyggenes form og styrke (fase 5).
