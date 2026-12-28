# HOBBYSTRADA – status og arbeidsmåte (oppdatert 15. november 2026)

Les denne først i en ny sesjon. Den oppsummerer hvor prosjektet står, hvordan eieren vil jobbe, og hva som gjenstår.

## Hvem og hva

- Eier: Halvor Ulleberg, HOBBYSTRADA ULLEBERG (ENK, org.nr. 938 698 929, Stalsbergs gate 4, 3612 Kongsberg, post@hobbystrada.no, 40 10 57 42). Ikke-teknisk. **Svar alltid på norsk.**
- Nettsiden: www.hobbystrada.no. Markedsplass for fotballkort mellom private samlere. Vipps-innlogging, chat med bud, betaling direkte mellom partene (qr.vipps.no-lenke med selgerens nummer), annonseløft (39/79/199 kr) er eneste inntekt.
- Låvli = eierens juridiske rådgiver (KI-verktøy). Eieren limer inn Låvlis meldinger; de skal gjennomføres, med avvik flagget tilbake.
- Elise = testbruker (Hotmail-adresse). Testkontoen beholdes til lansering.

## Arbeidsmåte eieren vil ha

- **Visuelle endringer vises som utkast med skjermbilde før de går live.** Legg utkast på egen gren (`utkast-*`), vis bilde, vent på «live»/«sett live»/«kjør live». Eieren har reagert når noe gikk live uten godkjenning.
- Tekst- og juridiske endringer fra Låvli legges rett inn og deployes.
- Aldri be om eller lime inn hemmelige nøkler i chatten. Supabase-SQL kjører eieren selv i SQL Editor (gi ham SQL å lime inn). Vipps-nøkler ligger i Vercel.
- Deploy: `npm run build`, commit, `git push -u origin main`, poll Vercel til READY. Commit-trailer: `Co-Authored-By` + `Claude-Session` (se system-reminder i sesjonen).
- Passord på siden: miljøvariabel `SITE_PASSWORD` i Vercel (eieren oppgir verdien). «passord av/på» = sett tom/verdi + tom commit for ny utrulling. Gjestelenker er fjernet.
- «lanser» = sett `SKJUL_FOR_SOKEMOTORER` av, fjern passord, send inn sitemap, slett testkontoen, slett eksempelannonsene når ekte annonser kommer.
- Lokal testing: `PORT=3718 npx next start -p 3718`; stopp med `for p in $(pgrep -f "next-serve[r]|next star[t]"); do kill $p; done`. Lokalt bygg bruker seed-data (ingen Supabase). Midlertidige testsider lages under `src/app/lavli-test/` og slettes før commit. Playwright headless_shell ligger i `/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell`.

## Juridisk (ferdig, Låvli har godkjent)

- Vilkår, personvernerklæring, salgsvilkår, angreskjema, FAQ og korte tekster er Låvlis reviderte versjoner (30. okt 2026), ordrett. Arkiv i `docs/juridisk/` (hentes fra live med scratchpad-skriptet `juridisk/hent.js`).
- Refusjonssiden er slått sammen med salgsvilkårene (`/refusjon` → `/salgsvilkar#angrerett`). Bunntekst: «Angrerett».
- Refusjon ved angring regnes i hele timer, påbegynt time teller ikke, rundes opp i kundens favør (`src/lib/angrerett.ts`). Angrefrist vises med klokkeslett.
- Kassen: boks 1 «ber om oppstart», boks 2 «forstår at angreretten går tapt», linje over knappen «Ved å trykke … godtar du salgsvilkårene».
- Vipps-knappen i chatten er nøytral («Åpne Vipps og betal selgeren»), ingen Vipps-logo/farge.
- Visningstelleren teller bare på serveren (ingen lagring i nettleseren).
- Eksempelannonser (eierens 28 kort): merket «Eksempelannonse», ikke til salgs, vises etter ekte annonser, men ser ellers ut som vanlige annonser (tid, Vipps-merke, visninger).
- Avviste annonser slettes etter 35 dager, ikke under klage. Utestengelse: begrunnelse obligatorisk, klage innen 30 dager, «Avgjørelsen er tatt av et menneske».
- Protokoll etter art. 30 ligger som Claude-dokument: https://claude.ai/artifact/GP7xWXKJsBuR5kLStU2n9x (tre åpne punkter eieren skal krysse av).
- Test med ekte bruker 1. nov er dokumentert: `docs/juridisk/2026-11-01-test-med-ekte-bruker.pdf` og `2026-11-01-kassen-angreskjema-beregning.pdf`.
- Setningen om domstolene i vedtaks-e-poster er bevisst utelatt (eierens valg); legges inn når DSA gjelder i Norge.

## Teknisk status

- Annonseløft aktiveres automatisk: Vipps-webhook (`/api/vipps/webhook`, slått på fra adminpanelet, hemmelighet i `site_settings`), pluss sjekk ved retur/Min side/admin/cron. Ingen manuell godkjenning.
- SQL-filer i `supabase/` er alle kjørt per 1. nov (inkl. 012 med grant på `boost_invoice_seq`, 013, 021, 022).
- Forsideraden kan sveipes på mobil (`src/components/MagRull.tsx`), glir videre straks fingeren slipper.
- Annonsekort: tittel reservert til to linjer, visninger ved prisen.
- Tid «lagt ut for … siden» regnes i nettleseren (`TidSiden`), så mellomlagring ikke viser gammel tid.
- E-post via SMTP hos Domene AS. SPF, DKIM og DMARC (p=none) er på plass i DNS per 6. nov. Hotmail kan forsinke e-post.
- Siden er åpen (ingen passord) og indekserbar siden 5. nov («myk åpning»). Google Search Console: TXT-bekreftelse lagt i DNS 6. nov (cPanel Zone Editor hos Domene AS); eieren sender inn sitemap selv.
- Teknisk gjennomgang 15. nov: Next.js 16.4.6 og nodemailer 10.5.0 (lukker kritiske sikkerhetsvarsler, `npm audit` viser 0), ubrukt `three` fjernet. Eksempelannonser gir ikke lenger pris/«på lager» til Google (ingen `offers` i JSON-LD, søketekst «Eksempelannonse. Kortet tilhører HOBBYSTRADA og er ikke til salgs.»). Forsiden forteller Google navn og logo (WebSite/Organization, uten person- eller adresseopplysninger). Innloggingssidene er `noindex`. Fart målt: forside 94, marked 92, annonse 95 (mobil, median av tre). Ingen fartsendringer trengtes; to forsøk ble målt og forkastet.
- 15. nov (2), etter «sett begge live»: eksempelannonser er `noindex` og tatt ut av sitemap (bare ekte annonser og faste sider ligger der). «Verifisert med Vipps»-merket har litt mørkere tekst (#b43a0a) for kontrastkravet.
- 15. nov (3): annonsekortene har typemerket på én linje («Autograf + Patch +1»), grå plassholder mens bildet lastes, og hjertet flyttes ned under merkeraden på smale telefoner (under 360 px, på kort som har et merke). Merket «Eksempelannonse» er én felles komponent (`ExampleBadge`) for kort, forsiderad og annonseside,. Eieren valgte «diskré flik» 15. nov: liten mørk flik med gullstrek, helt oppe i hjørnet av kortet. De andre utkastene er fjernet fra koden.
- 15. nov (4): alle offentlige sider har egen tittel og beskrivelse til søkemotorene (står i `metadata` øverst i hver `page.tsx`; forsidens ligger i `layout.tsx`). Tekstene sier hva siden er og holder seg til det som stemmer: norsk markedsplass for fotballkort, direkte mellom samlere, Vipps-innlogging, gratis å legge ut. Eieren ba 15. nov om at uttrykket «ingen provisjon» fjernes: det er tatt ut av tekstene til søkemotorene og av markedsføringstekstene i `docs/markedsforing/`. Det står fortsatt én setning i vilkårene punkt 2 («Vi tar ingen provisjon og holder ingen penger.»), som er Låvlis tekst og venter på eierens avklaring med Låvli. Instagram-bildene N-02/F-02, Q-03, S-02, K-06, K-19 og M-12 (og videoene Q-03 og S-02) har uttrykket i selve bildet og må bygges på nytt før bruk. Visningstelleren teller ikke roboter: kjente roboter filtreres på nettlesernavn i `/api/visning`, og automatisk styrte nettlesere hoppes over i `TellVisning`. Ingenting lagres om besøkende.
- 15. nov (5): «Legg ut kort» har fått en veiledning under innloggingen («Slik selger du fotballkort på HOBBYSTRADA», `SellGuide.tsx`): fire steg og tre spørsmål (pris, verdi, hvilke kort). Vises bare til den som ikke er klar til å legge ut. Laget for synlighet på søket «selge fotballkort», der ingen markedsplass ligger på førstesiden. Innholdet følger spørsmål og svar og vilkårene; prisene hentes fra `BOOSTS`. Neste mulige steg for synlighet: egne sider per korttype når det finnes ekte annonser.
- IndexNow (Bing, Yandex, Seznam, Naver m.fl.): nøkkelfilen `public/518aa9f2f243d38010313fe88327d2a8.txt` (ikke hemmelig, skal ligge offentlig). Nye eller endrede adresser meldes med en POST til `https://api.indexnow.org/indexnow` med `host`, `key` og `urlList`. Første innmelding 15. nov med alle adressene i nettstedskartet.
- 15. nov (6), feil meldt av tester: «Legg ut kort» stoppet uten forklaring på siste steg. Årsak: «Neste» sjekket ikke påkrevde felt (et `fieldset` melder alltid at det er gyldig), så man kunne nå siste steg med tomme felt, og nettleseren nektet da å sende inn uten å vise noe. Rettet i `SellForm.tsx`: feltene sjekkes ett for ett i hvert steg, og mangler noe ved innsending, åpnes steget der det mangler, med beskjed. Skjemaet har `noValidate`, så all kontroll går gjennom `firstInvalid`.
- SATT LIVE 14. des (eieren: «sett live»): grenen `utkast-pc-vifte` er flettet inn i main. Bytte tilbake til kortraden på PC: `PC_TOPP = "rull"` øverst i `src/app/page.tsx`. Bakgrunn: Eieren ba om «samme kortvifte som på telefon» på PC, tilpasset PC, som utkast før publisering. På PC er kortraden som glir bortover byttet ut med scenen (`KortScene pc`, bryteren `PC_TOPP = "scene"` øverst i `src/app/page.tsx`; `"rull"` gir kortraden tilbake). PC-utgaven har større kort (størrelsen følger skjermhøyden), to synlige kort på hver side, pilknapper ved infolinjen, piltaster, dra med musa og pause mens musa er over. Overskrift, knapper og scene står samlet midt i første skjermbilde. «Eksempelannonse» står på holderne på PC, som i kortraden i dag (på telefon er merket fjernet fra karusellen). Kortlisten er flyttet til `src/lib/karusell.ts`. Testet lokalt på 1280×720 til 2560×1440 (`docs/utkast-forside/test-pc-vifte.js`), film laget med `film-pc-vifte.js`.
- JUSTERT 14. des etter eierens tilbakemelding («ønsker at den skal gå av seg selv, slik som på telefon», «den må også bli litt større», «optimaliser størrelsen for pc»): PC-karusellen står ikke lenger stille når musa er over. Etter bruk (pil, dra, klikk, piltast) venter den 8 sekunder (`VENT_PC_MS` i `KortScene.tsx`) og går så videre av seg selv. Telefon stopper fortsatt etter første berøring. Kortbredden på PC regnes fra vindushøyden: `clamp(180px, min((100svh − 367px) / 1.61, 24vw), 380px)` (345 px under 760 px høyde, der overskriften er mindre) i `globals.css`. Midtkort: 263 px ved 1440×790 (før 214), 331 ved 1440×900 (før 282), 380 ved 1920×1080 (før 320). 24vw hindrer at de fem kortene blir bredere enn vinduet. Test: `docs/utkast-forside/test-pc-vifte.js`.
- RETTET 14. des (eieren: «vifta beveger seg fortsatt ikke»): karusellen sto helt stille når maskinen har «mindre bevegelse» slått på (`prefers-reduced-motion`), både på PC og telefon. Det var den eneste betingelsen i koden som stopper den helt, og i Chrome uten innstillingen gikk den av seg selv på den ekte siden. Årsaken hos eieren er IKKE bekreftet. Nå bytter den kort av seg selv også da, med en rolig toning uten glidning (`byttRolig` i `KortScene.tsx`). Sjekken av skjult utgave bruker størrelsen på skjermen i stedet for `offsetParent`. Hjelper det ikke: spør om nettleser (Safari/Chrome/Edge) og Windows/Mac. Safari på Mac er ikke testet.
- SATT LIVE 14. des (eieren: «sett live»): grenen `utkast-pc-proporsjoner` er flettet inn i main. Eieren: «ønsker at knappestørrelse i forhold til vifte er optimalt». På PC (vindu fra 1024 px) er overskrift, undertekst, knapper, infolinje og piler satt i én enhet `--u` = `clamp(6px, min(0.88svh, 0.72vw), 10px)` i `globals.css`, så forholdet til kortene er likt på alle skjermer. Kortbredde: `(100svh − 116px − 30,6u) / 1,61`, maks 24vw og 420 px. Midtkort i utkastet: 218 px ved 1366×650 (live 189), 287 ved 1440×790 (live 263), 336 ved 1440×900 (live 331), 418 ved 1920×1080 (live 380). Knapper 39–51 px høye (live 48 fast), overskrift 45–75 px (live 46/59). Måleskript: `docs/utkast-forside/maal-pc-vifte.js` på grenen.
- ENDRET 14. des (eieren: «kortvifta går ikke slik den gjør på telefon»): karusellen glir nå likt hos alle, også når maskinen har «mindre bevegelse» slått på. Toningen fra rettingen over ligger bak bryteren `ROLIG_VED_MINDRE_BEVEGELSE` øverst i `KortScene.tsx` (false = glir hos alle, true = toning uten glidning med den innstillingen). Dette går på tvers av innstillingen til besøkende som har bedt om mindre bevegelse. Eieren er gjort oppmerksom på det. Årsaken hos eieren er fortsatt IKKE bekreftet (nettleser og Windows/Mac ukjent, Safari ikke testet).
- JEVNERE BEVEGELSE 14. des (eieren: «nå funker den som den skal», ba om «så sømløst som mulig», «ingen hakking», «ingen lagging»). `KortScene.tsx` er skrevet om innvendig, utseendet er uendret: (1) `tegn` skriver bare `transform` og `opacity` direkte på kortene og på et eget slørlag `.fs-dim` (før: CSS-variabler og `::after`, som tvang nettleseren til å regne stiler for hele kortet og tegne det på nytt for hvert bilde). (2) Bevegelsen er en kritisk dempet fjær (`fjaer`, `STIV_AUTO` 11, `STIV_HAND` 14) som tar med seg farten, så det ikke blir rykk ved slipp, raske klikk eller avbrudd. Myk start: `MYK_START_AUTO` 0,11 s og `MYK_START_HAND` 0,045 s. Et sveip bærer farten videre (`BAER_FARTEN` 0,16 s). (3) Draing tegnes én gang per bilde. (4) Kortene lages én gang (`useMemo`), så bytte av infolinje ikke regner dem ut på nytt. (5) Kort utenfor det synlige har synlighet 0,001 i stedet for 0, så de er ferdig tegnet før de glir inn, og bildene pakkes ut ved start. (6) Lysningen av sidekort når musa er over (PC) er fjernet, fordi den blafret når kortene gled under musa. Målt i hodeløs Chrome med 4× CPU-brems, PC «går av seg selv ×3»: bilder over 25 ms 36 → 13, rastrering 240 stk/429 ms → 30 stk/31 ms; telefon: 15 → 0. Uten brems: jevnt 16,7 ms. Måleskript: `docs/utkast-forside/maal-ytelse-vifte.js`, `maal-jevnhet-vifte.js`, `test-avbrudd-vifte.js`. Ikke målt på ekte maskinvare eller i Safari.
- GUIDER PUBLISERT 14. des (eieren: «sett guide live»): `GUIDER_LIVE = true`. Sidene er åpne for Google, står i nettstedskartet og lenkes fra bunnen av siden («Guider» under «Selg»). Det er ikke bekreftet at Låvli har sett på de seks punktene i dokumentet; eieren er minnet om det. Sett `GUIDER_LIVE = false` for å skjule dem igjen. Bakgrunn: eieren spurte hvordan han får flere søk fra Google, og fikk fire guider som utkast (dokumentet «Utkast: fire guider til hobbystrada.no», med seks punkter Låvli skal se på). Han ba om å se dem på nettsiden før de er live. Sidene ligger på `/guider` og `/guider/<slug>` (`src/lib/guider.ts` har all tekst, `GuideInnhold.tsx` tegner den). Bryteren `GUIDER_LIVE = false` i `src/lib/guider.ts` gjør at sidene er noindex/nofollow, ikke står i nettstedskartet, ikke lenkes fra bunnen av siden og viser en gul «Utkast»-linje. Publisering: sett `GUIDER_LIVE = true` etter at eieren har sagt «sett live» og Låvli har sett på punktene. Tekstene er IKKE godkjent av Låvli ennå. Ordet «provisjon» er bevisst ikke brukt.
- LIVE SOM TEST (22. nov, eieren ba om «teste live a4b1»): ny forside for telefon og nettbrett. Den vises bare på berøringsskjermer under 1024 px (`pointer: coarse` i `globals.css`); eieren vil beholde originalen på PC, så mus og pekeplate får alltid den opprinnelige forsiden, også i smalt vindu. Øverst: overskrift (gullmerket «Norsk markedsplass for fotballkort» og den svarte streken under buen ble fjernet samme dag etter ønske fra eieren), en bue med sju kort som glir forbi (utkast A4b-1, hvit ramme rundt kortene), søkefelt og knappene «Se alle annonser» og «Legg ut kort». Under: faner (Alle, Autograf, Patch …) og annonsene (`MobilForside.tsx`, `ForsideFaner.tsx`, stiler `.fb-*` nederst i `globals.css`). Fast bunnmeny på telefon (`BunnMeny.tsx`: Hjem, Søk, Selg, Meldinger, Min side; ikke på annonseside, samtale, innlogging, betaling, kvittering, admin). PC er uendret. Buen bruker bare HOBBYSTRADAs egne kort (eksempelannonsene, i forsiderekkefølgen fra admin), uten merke, navn og pris. Eieren ba samme dag om at kortene skulle være trykkbare og interaktive: et trykk åpner annonsen (som er merket «Eksempelannonse» på annonsesiden), og buen kan dras sidelengs med fingeren (`KortBue.tsx`, styrer CSS-animasjonene med Web Animations). Merket vises ikke på kortene i buen; det er ikke avklart med Låvli. Har vi færre enn tre egne kort med bilde, vises ikke buen: ved «lanser» (eksemplene slettes) må buen få en ny kilde, eller forsvinner den. Eieren har også sett varianter med grå undertekst og med navn og pris (A4b1b, A4b1n1–n4), men har ikke valgt dem. Kildene til alle prototypene ligger i `docs/utkast-forside/`. Samme dag etter tilbakemeldinger fra eieren på telefon: tekstfelt med egen ramme får ikke lenger den felles fokusrammen inni (`:focus-visible`-unntaket i `globals.css`), og på Meldinger er «Min side» og fanene skjult på telefon (`kun-pc`), fordi siden åpnes fra bunnmenyen. Samtalelisten viser forbokstaver når annonsebildet er borte (`ListingThumb`). Bunnmenyen skjules mens skjermtastaturet er oppe (`useSkriver` i `BunnMeny.tsx`), ellers legger iPhone den midt på skjermen over tastaturet. Fokusregelen i `globals.css` står i `:where()` så egne feltregler (som `.fb-sok input`) alltid vinner; uten det kom den doble rammen tilbake på forsidens søkefelt. UTKAST som venter på eieren (ikke live): grenen `utkast-holder` viser kortene i buen i holderen med navneplate og «Eksempelannonse» (samme `Slab` som kortraden på PC), valgfritt med speiling (`data-speil` på `.fb-bue`). Eieren har fått tre filmer (uten speiling, med speiling, og med den gamle hvite rammen på annonsene) og åtte forslag til ny overskrift (`docs/utkast-forside/overskrifter.js`), men har ikke valgt. LIVE fra 22. nov kveld (eieren: «sett den live på telefon med mulighet for å bytte tilbake»): toppen av telefonforsiden er byttet fra buen til en karusell av liggende hvite fliser (`KortKarusell.tsx`, stiler `.fk*`): kortet til venstre, og sett, navn, pris, korttype med ikon og opplag, sted med nål og pilknapp til høyre. Hele flisen er lenke. Den viser kortene fra forsideraden (`frontpageRow`, samme som PC), med «Eksempelannonse» på eksempler og «Annonseløft» på betalt plassering, går til neste flis hvert 3,4 s og kan sveipes. Overskriften er «Finn ditt neste kort» i Fraunces med «neste» i kursiv og linjen «Markedsplass for kjøp og salg av fotballkort.» under. BYTTE TILBAKE til buen: sett `TOPP = "bue"` øverst i `MobilForside.tsx` og sett live (begge variantene er testet). Grenen `utkast-holder` (buen med holder fra PC) er ikke valgt. UTKAST som venter på eieren (ikke live): grenen `utkast-scene` har en tredje topp, «scenen» (`KortScene.tsx`, `TOPP = "scene"`): en kombinasjon av flis-karusellen og prototype A4d, med kortene på rekke i et panel som tar farge etter kortet og et felt med annonseinformasjon (miniatyrene ble fjernet etter ønske fra eieren). Grundig testet, se `docs/utkast-forside/LES-MEG.md`. Sett live ved å flette grenen inn i main. NYESTE UTKAST (ikke live): grenen `utkast-annonser-forst` bygger videre på scenen og snur rekkefølgen på telefonforsiden (bryteren `OPPSETT`): overskrift, søk, faner og annonser med en gang, karusellen som «Utvalgte kort» etter fire annonser, ingen knapper i toppen, og renere annonsekort uten visningstall (`ListingCard rent`). Se `docs/utkast-forside/LES-MEG.md`. Oppå den ligger grenen `utkast-kino-galleri` (`OPPSETT = "kino"`): samme rekkefølge i kinematisk drakt, med mørk topp og søk i glass, lyst galleri på avrundede ark, studiokort (`ListingCard studio`), «Utvalgte kort» som mørkt bånd, og topplinje og bunnmeny som følger bakgrunnen (`KinoSoner.tsx`). Eieren har fått film av begge og har ikke valgt. SISTE RETNING fra eieren (22. nov kveld): han sendte filmen av scenen uten småbilder og ba om den karusellen sammen med «versjonen som var til i dag». Tolket som forsiden slik den var på telefon før 22. november, med scenen i stedet for kortraden: grenen `utkast-original-scene` (bryteren `MOBIL_FORSIDE` i `src/lib/forside.ts`). Tolkningen ble ikke bekreftet. Eieren gikk i stedet videre på den nye telefonforsiden med scenen øverst, og ba om scenen uten boks, på hvit bakgrunn og i full bredde, med søk, to knapper og faner under: grenen `utkast-scene-apen` (`KortScene apen`). Deretter svarte han «samme utseende men beholde type karusell», tolket som utseendet fra filmen `holder-C` med scenen som karusell: grenen `utkast-scene-holder` (stor midtstilt overskrift, kortene i holderen fra PC, og hvit ramme på annonsekortene på telefon igjen). Tolkningen er ikke bekreftet. Oppå den ligger `utkast-nike-skrift`: eieren ba om samme skrift som Nike. Nikes skrifter er lisensbelagte, så utkastet bruker Inter og Anton som frie alternativer (bryteren `TEKST`), bare på telefonforsiden. Eieren valgte ingen av skriftene (heller ikke seks andre forslag) og ba om den opprinnelige overskriften: grenen `utkast-scene-holder-2` (bygger på `utkast-scene-holder`, uten skriftbyttet), med Fraunces-overskriften fra PC med gull strek under «neste» og underteksten. SATT LIVE 22. nov sent på kvelden (eieren: «sett live»): `utkast-scene-holder-2` er flettet inn i main. På telefon er forsiden nå: den opprinnelige Fraunces-overskriften med gull strek under «neste» og undertekst, scenen uten boks med kortene i holderen (`KortScene apen holder`), infofelt, søkefelt, knappene «Se alle annonser» og «Legg ut kort», faner med ikoner og annonsene. Annonsekortene på telefon har igjen hvit ramme med skygge og tittelen først, også i markedet og søk. Bytte tilbake: `git revert` av flettingen, eller `TOPP = "flis"`/`"bue"` i `MobilForside.tsx` for en annen karusell under samme overskrift. Oppdatert samme kveld (eieren: «ønsker film a live»): `utkast-kompakt-info` er flettet inn i main. Kortene i holderne er større (168 px mot 152 på en vanlig telefon, nabokortene går helt ut til kantene), og infofeltet er en smal linje på 50 px med navn og sett til venstre og pris og pil til høyre (`KortScene info="kompakt"`, bryteren `INFO` i `MobilForside.tsx`). Sted, korttype og opplag vises ikke lenger i linjen. `INFO = "full"` gir det gamle feltet, `"ren"` gir varianten uten ramme. Deretter (eieren: «sett live»): søkefeltet er fjernet fra telefonforsiden (`SOKEFELT = false` i `MobilForside.tsx`), fordi «Søk» ligger i bunnmenyen. Knappene står rett under infolinjen. `SOKEFELT = true` gir feltet tilbake. Deretter (eieren: «sett live, mener kun på karusell»): merket «Eksempelannonse» er fjernet fra holderne i karusellen på telefon (`EKS_MERKE_FORSIDE = "annonser"` i `src/lib/eksempel.ts`). Annonsekortene på forsiden, kortraden på PC, annonsesiden, markedet og søk viser merket som før. Eieren er anbefalt å avklare dette med Låvli; det er ikke bekreftet at han har gjort det. De andre utkastgrenene (`utkast-annonser-forst`, `utkast-kino-galleri`, `utkast-original-scene`, `utkast-nike-skrift`, `utkast-holder`) er ikke valgt. Spør før noe flettes inn; ingen av utkastgrenene er satt live. Den gamle grenen `utkast-kino` er den helmørke varianten eieren avviste, og kan slettes. Angre: `git revert` av flettingen fra `utkast-buen`. Ikke testet innlogget: ulest-merket i bunnmenyen.
- Designsystem «HOBBYSTRADA» finnes som Claude-artefakt (synket fra koden): https://claude.ai/artifact/2Q8CY4WFoM6Vs6rvtvvN3w. Et forside-testlerret ble laget 3. nov og slettet igjen på eierens ønske.

## Gjenstår (eieren selv)

1. Test angring etter ett døgn med Elise (skal vise 24 av 72 timer og 26 kr), send bilder til Låvli. Refunder Elises to testbetalinger i Vipps-portalen.
2. Databehandleravtale hos Domene AS (personvernerklæringen sier avtalen finnes). DKIM er gjort.
3. Melding til skattekontoret om oppbevaring i Stockholm (utkast gitt i samtalen 1. nov).
4. Regnskapsfører: kreditnota ved refusjon.
5. Lese protokollen og krysse av åpne punkter.
6. Si «lanser».

## Markedsføring (klart i `docs/markedsforing/`)

- Facebook-innlegg og melding til gruppeadministratorer.
- Instagram-melding til breakere (uformell).
- Instagram-karuseller ligger i scratchpad/zip fra tidligere («HOBBYSTRADA - Instagram …»); eieren har ikke valgt chat-variant E/F/G ennå.
- Tilbakemelding fra kontakt («Ed»): sveip på forsiden (gjort), skrivefeil (venter på skjermbilder), vurdere løftet visuell identitet. Tre retninger (A Samleren, B Stadion, C Chrome) ble vist som bilder 2. nov; eieren har ikke valgt.

## FORSLAG TIL NY OVERSKRIFT OG OPPSETT 14. des (bare skisser, ingenting bygget)
Eieren ba om forslag til ny overskrift og nytt oppsett for forsiden. Fire skisser er tegnet oppå den ekte
forsiden (PC 1440×860 og telefon 390×780) med `docs/utkast-forside/overskrift-og-oppsett.js`:
- A «Der samlere finner *hverandre*» – PC: tekst og knapper til venstre, stor vifte til høyre.
- B «Finn kortet. Gjør *avtalen*.» – vifta først, overskrift og knapper i én linje under.
- C «Fotballkortene du *leter* etter» – kategoriene rett under overskriften i stedet for de to knappene.
- D «*Samlingen* din starter her» – større overskrift, knappene på hver side av infolinjen på PC.
Anbefalt: C (har «fotballkort» i overskriften, og kategoriene gir en vei inn). Venter på eierens valg.
Det valgte forslaget bygges som ordentlig utkast på egen gren før noe går live.

## FLERE VARIANTER AV FORSLAG A 15. des (bare skisser, ingenting bygget)
Eieren ba om flere forslag av A (tekst til venstre, vifte til høyre). Fire skisser med
`docs/utkast-forside/oppsett-A-varianter.js`, alle med overskriften «Der samlere finner *hverandre*»:
- A1 speilvendt (vifta til venstre på PC; knappene før vifta på telefon)
- A2 med kategoriene under knappene (telefon: kategoriene rett under overskriften, knappene borte)
- A3 kortinfo og piler i venstre kolonne, større kort (429 px mot 383 på 1440×860)
- A4 tre punkter under knappene: «Innlogging med Vipps», «Chat rett fra annonsen», «Kjøper og selger avtaler direkte»
Punktene i A4 er nye formuleringer på forsiden og bør innom Låvli før de går live. Venter på eierens valg.

## FORSLAG A MED DAGENS TEKST 15. des (bare skisse, ingenting bygget)
Eieren ba om A (tekst til venstre, vifte til høyre) med dagens overskrift «Finn ditt *neste* kort» og dagens
undertekst. Skisse med `docs/utkast-forside/oppsett-A-dagens-tekst.js`: PC med overskriften over to linjer
(«Finn ditt / neste kort»), telefon i to utgaver (to linjer venstrestilt, eller én linje venstrestilt).
Venter på eierens valg. Bygges som ordentlig utkast på egen gren med film før noe går live.

## FORSLAG A2 MED DAGENS TEKST 15. des (bare skisse, ingenting bygget)
Eieren ba også om A2 (A med kategoriene) med dagens overskrift «Finn ditt *neste* kort». Skisse med
`docs/utkast-forside/oppsett-A2-dagens-tekst.js`: PC med kategoriene under knappene («Finn etter type»),
telefon med kategoriene rett under overskriften og uten de to knappene, i to utgaver (to linjer / én linje).
Venter på eierens valg mellom A og A2 og telefonutgave. Bygges som ordentlig utkast med film før noe går live.

## UTKAST: DELT OPPSETT PÅ PC 15. des (gren `utkast-pc-delt`, ikke live)
Eieren valgte forslag A med dagens tekst og telefon uendret. Bygget ordentlig bak bryteren `PC_OPPSETT`
("midt" | "delt") i `src/app/page.tsx`; seksjonen får klassen `mag-delt`, og reglene ligger i `globals.css`
under «PC, delt oppsett» (bare vinduer fra 1024 px; smalere PC-vinduer og telefon er som før).
- Overskriften «Finn ditt / neste kort» over to linjer til venstre, på linje med logoen. Undertekst og knapper under.
- Karusellen til høyre: midtkort 276–440 px (389 på 1440×900), ett synlig kort på hver side, tonet ut mot teksten og kanten.
- Målt i 15 vindusstørrelser (`docs/utkast-forside/maal-pc-delt.js`): alt på første skjermbilde, to linjer, ingen vannrett rulling.
- PC-testen (alle sanne), telefontesten (0 feil) og axe (0 brudd) er kjørt lokalt. Ikke testet i Safari.
- NB: `justify-items: center` på `.mag-topp` midtstiller også blokk-barn i nyere Chrome; derfor `justify-items: normal` i delt oppsett.
Settes live ved å flette grenen inn i main når eieren sier «sett live».

## DELT OPPSETT PÅ PC ER LIVE 15. des
Grenen `utkast-pc-delt` er flettet inn i main. Bryteren `PC_OPPSETT` i `src/app/page.tsx` står på "delt".
Eieren ba om mulighet til å gå tilbake: sett bryteren til "midt" (originalen, midtstilt overskrift over karusellen),
bygg og push. Begge stillingene er bygget og målt før publisering (original: 15 av 15 vinduer, h1 59 px og kort 336 px
på 1440×900, som før). Sier eieren «bytt tilbake på PC» eller «tilbake til original», er det denne bryteren.

## SKISSE: PC-OPPSETTET PÅ TELEFON 15. des (bare skisser, ingenting bygget)
Eieren spurte hvordan PC-oppsettet (tekst til venstre, vifte til høyre) ville sett ut på telefon. To skisser med
`docs/utkast-forside/telefon-delt-skisser.js`, ved siden av dagens telefonforside (390×780):
- 1 «helt lik, nedskalert»: PC-toppen krympet til 390 px. Overskrift ca. 22 px, undertekst ca. 5 px, knapper ca. 11 px høye – ubrukelig.
- 2 «samme oppsett, tilpasset»: overskrift 30 px over to linjer, knappene under hverandre (40 px), vifte til høyre
  med 138 px kort (168 i dag), infolinjen i full bredde under. Fanene kommer på 433 px mot 615 i dag.
Venter på eierens valg. Bygges som ordentlig utkast med film før noe går live.

## UTKAST: TELEFON HELT LIK PC, NEDSKALERT 15. des (gren `utkast-telefon-lik-pc`, ikke live)
Eieren valgte skisse 1 («helt lik PC, nedskalert») for telefon, med mulighet for å gå tilbake til originalen.
Bygget ordentlig bak bryteren `TOPP` i `src/components/MobilForside.tsx`: ny verdi "pc" (originalen er "scene").
- Egen blokk `.tl` med samme innhold som PC-toppen (h1 over to linjer, undertekst, to knapper, `KortScene` med `pc`).
- Reglene ligger i `globals.css` under «Telefon, lik PC»: `--p` = skjermbredden / 1440 (én PC-piksel), `--u` = PC-ens
  målestokk ved 1440×860. Alle mål er PC-målene uttrykt i `--p`/`--u`, også holderen rundt kortene. Ren CSS, ingen JS.
- Målt mot PC-toppen skalert ned (`docs/utkast-forside/sammenlign-telefon-pc.js`): største avvik 0,9 px på 390 og 320, 1,7 px på 768.
- På 390 px: toppen 213 px høy, overskrift 20,9 px, undertekst 5,0 px, knappetekst 3,8 px, knapper 48×11,8 px,
  piler 11,4 px, infolinje 157×14,8 px, midtkort 105 px. Fanene kommer på 314 px (615 i dag).
- Berøringstest (`test-telefon-lik-pc.js`): alt virker (av seg selv, sveip, piler, sidekort, annonse, knapper). 0 feil på siden.
- axe: 1 brudd, `target-size` (to trykkflater under 24 px, WCAG 2.2 AA). Eieren er advart om liten tekst og små knapper.
- «Eksempelannonse» står ikke på holderne på telefon (eierens tidligere valg), ellers likt PC.
- NB: telefonseksjonen inneholder nå også en `.fs[data-pc]`; testskriptene for PC bruker derfor `.mag .fs[data-pc]`.
Settes live ved å flette grenen inn i main når eieren sier «sett live». Tilbake til original: `TOPP = "scene"`.

## LIVE: TELEFON HELT LIK PC, NEDSKALERT 15. des
Eieren sa «sett live» etter å ha fått utkastet med advarsel om liten tekst og små knapper (se avsnittet over).
Bryteren `TOPP` i `src/components/MobilForside.tsx` står nå på "pc". **Tilbake til original: sett `TOPP = "scene"`**, bygg og legg ut.
Kjent svakhet som eieren har godtatt: axe `target-size` (knapper 12 px og piler 11 px høye på 390 px bredde).

## UTKAST: TELEFONTOPPEN STØRRE 15. des (gren `utkast-telefon-storre`, ikke live)
Eieren spurte «Klarer vi å lage hele litt større?» etter at «lik PC» gikk live på telefon.
- Ny variabel `--k` på `.tl` i `globals.css` forstørrer alt likt (1 = nøyaktig PC skalert ned). Utkastet bruker 1.45.
- Venstremargen er `100vw * 16 / 390` (på linje med logoen i topplinjen), og underteksten går over to linjer (`text-wrap: balance`).
- 1.45 er grensen: ved 1.5 er overskriften 4 px fra kortene, og over det går den inn i dem. Vil eieren ha enda større,
  må oppsettet endres (f.eks. knappene under hverandre eller smalere kortdel), ikke bare `--k`.
- På 390 px: overskrift 30,3 px (før 20,9), undertekst 7,2 px (5,0), knapper 17,1 px høye (11,8), knappetekst 5,5 px (3,8),
  piler 16,6 px (11,4), midtkort 153 px (105), toppen 309 px høy (213). Får plass på 320, 360, 390, 430 og 768 uten vannrett rulling.
- Berøringstesten er bestått, 0 feil på siden, axe 0 brudd (23 bestått). PC-testene uendret (15/15 vindusstørrelser).
- Måleskript: `docs/utkast-forside/maal-telefon-storrelse.js` (K= og W= velger målestokker og bredder).
Settes live ved å flette grenen inn i main når eieren sier «sett live».

## LIVE: TELEFONTOPPEN 45 % STØRRE 15. des
Eieren sa «Sett live, med forbehold om å angre». Flettet inn som 4716ad6 (main sto på 62c6973 før).
**Angre (tilbake til «helt lik PC, nedskalert»):** i `.tl`-blokken i `src/app/globals.css`: sett `--k: 1`,
`padding-left: calc(var(--p) * 92)`, og bytt `text-wrap: balance` med `white-space: nowrap` på `.tl-tekst p`
(eller `git revert -m 1 4716ad6`). Bygg og legg ut.
**Helt tilbake til den opprinnelige telefonforsiden:** `TOPP = "scene"` i `src/components/MobilForside.tsx`.

## UTKAST: TELEFONTOPPEN TILPASSET TELEFON 15. des (gren `utkast-telefon-tilpasset`, ikke live)
Eieren spurte «Har du mulighet å lage den større og mer tilpasset telefon uten å forandre layout?» (live er «lik PC» med --k 1.45).
- Ny bryter `TL_STORRELSE` i `src/components/MobilForside.tsx`: "tilpasset" (utkastet) | "lik" (det som er live). Klassen `tl-tilpasset` på `.tl`.
- Samme oppsett (tekst til venstre, karusell til høyre, piler og infolinje under kortene, knappene side om side), men størrelsene
  er valgt for telefon i stedet for å være forstørret likt. Reglene står i `globals.css` under «tilpasset telefon», med
  variablene `--m` (1 px ved 390 bred, maks 1,7 px), `--tk` (tekstdelens andel, 45 %), `--kwm` (kortbredde 163), `--h1` (34).
- På 390 px (live i parentes): overskrift 34 px (30), undertekst 11 px (7), knapper 30 px høye med 8,5 px tekst (17 / 5,5),
  piler 26 px (17), infolinje 136×38 med navn 10,5 px og pris 11 px (163×21, 6,4 / 7,7), midtkort 163 px (153), toppen 346 px (309).
- Infolinjen: navnet har hele bredden, sett og pris deler linjen under. Navn kuttes ikke (testet med 21 tegn). Lange settnavn
  kuttes med «…» (4 av 8 i testdataene); settet står i sin helhet på platen på kortet. «Annonseløft» krymper aldri.
- `KortScene`: ny prop `ettSidekort` (kort to plasser unna er `inert` på telefon), og `data-fjern` følges nå for seg.
  Før ble merket stående igjen på kort som kom inn i PC-oppsettet (ingen synlig virkning før, fordi ingen regel brukte det der).
- Grensen i bredden: overskriften og knappene slutter 8–10 px før sidekortet. Større tekst krever smalere kortdel eller knapper under hverandre.
- Tester lokalt: berøringstesten bestått, 0 feil på siden, får plass på 320/360/390/430/768, PC uendret (15/15).
  axe: 1 funn `target-size` på «Legg ut kort». Det er et falskt funn: sidekortets ramme strekker seg inn bak teksten, men er klippet bort.
  Trykktest punkt for punkt viser at hele knappen kan trykkes (30 px høy).
- Skript: `docs/utkast-forside/maal-telefon-tilpasset.js` og `test-telefon-infolinje.js`.
Settes live ved å flette grenen inn i main når eieren sier «sett live». Angre etterpå: `TL_STORRELSE = "lik"`.

## LIVE: TELEFONTOPPEN TILPASSET TELEFON 15. des
Eieren sa «Sett live». Flettet inn som 5f5c918 (main sto på 30d9db3 før).
**Angre (tilbake til «alt forstørret likt fra PC», 45 %):** sett `TL_STORRELSE = "lik"` i `src/components/MobilForside.tsx`, bygg og legg ut.
**Helt tilbake til den opprinnelige telefonforsiden:** `TOPP = "scene"` samme sted.

## SKISSER: KNAPPENE UNDER KORTVIFTA 15. des (ikke bygget, ikke live)
Eieren spurte «Kan vi oppgradere passende knapper under kortvifta?». Tolket som pilene og infolinjen rett under karusellen.
Fire skisser tegnet oppå forsiden (telefon og PC) med `docs/utkast-forside/knapper-under-vifta.js`:
1 Navneplate (mørk blå med gullkant, som platen på kortet), 2 Samlet kapsel (piler og info i én hvit kapsel),
3 Prisknapp (prisen som mørk knapp med pil), 4 Mørk knapp (som «Se alle annonser», piler som «Legg ut kort»).
Anbefalt: 1. Venter på eierens valg. Det valgte bygges ordentlig som utkast før noe går live.

## UTKAST: KNAPPENE UNDER VIFTA SOM KAPSEL 15. des (gren `utkast-kapsel`, ikke live)
Eieren valgte skisse 2 («Samlet kapsel»). Bygget ordentlig for telefon og PC.
- Ny bryter `STYR` i `src/components/KortScene.tsx`: "kapsel" (utkastet) | "delt" (det som er live). Setter `data-styr="kapsel"` på `.fs` når `pc` er satt.
- Reglene står i `globals.css` under «Knappene under vifta som én kapsel»: `.fs-styr` er en hvit kapsel med tynn kant og skygge,
  pilene er grå (#eef1f6) og blir mørke når musa er over, infodelen har ingen egen ramme og får lys grå bakgrunn når musa er over.
- PC: infodelen har fast bredde (`width`, ikke `flex-basis`: en flex-beholder med `fit-content` regner ikke med `flex-basis`).
  Kapselen er 635×64 ved 1440×860 (før: rad på 688×54), midtstilt under vifta. Får plass i alle 15 vindusstørrelser.
- Telefon (tilpasset): kapselen er 195×42 ved 390, pilene 26 px, infodelen 137×36. Raden med kapselen tones ikke lenger ut i
  kantene (masken på `.tl-scene` har to lag, `--stripe` er høyden på raden), og det er 10 px luft under så skyggen ikke klippes.
- Tester lokalt: berøringstesten og PC-testen bestått, 0 feil på siden, PC axe 0 brudd. Telefon axe: samme falske funn som før
  (`target-size` på «Legg ut kort», se avsnittet om tilpasset telefon).
- Måleskript: `docs/utkast-forside/maal-kapsel.js`.
Settes live ved å flette grenen inn i main når eieren sier «sett live». Angre etterpå: `STYR = "delt"`.

## LIVE: PILENE OG INFOLINJEN PÅ TELEFON RETTET 15. des
Eieren avviste kapselen («Ønsker å beholde begge knappene som de er!») og meldte at knappene var uskarpe og skjeve på telefon.
Grenen `utkast-kapsel` brukes derfor ikke (bryteren `STYR` finnes bare der). Forstørrede skjermbilder viste tre feil i
raden under vifta på telefon (`.tl.tl-tilpasset`), som nå er rettet i `globals.css`:
- Venstre pil lå i sonen der kortene tones ut (masken på `.tl-scene`) og var halvveis gjennomsiktig. Masken har nå to lag,
  og raden nederst (`--stripe`, 56 px ved 390) tones ikke ut.
- Infolinjen var klippet i bunnen (`.tl-scene` hadde ingen luft under raden). Nå 10 px luft, og toppen har 8 px mindre under.
  Rammen på infolinjen var 0,5 px (skalert fra PC); nå 1 px som pilene.
- Raden sto 3 px til venstre for midten av kortet (2 px luft til venstre, 8 til høyre). Nå 5 px på hver side.
- Mål rundes til hele piksler (partall) med `round()`: piler 28 px, ikon 14 px (står midt i), infolinje 38 px, knappene 30 px.
  En vanlig verdi står foran hver `round()` for eldre nettlesere.
De to knappene «Se alle annonser» og «Legg ut kort» var skarpe og er bare rundet til hele piksler i høyden.
Kontroll: `docs/utkast-forside/zoom-piler-telefon.js` (375, 390, 393, 402, 430): raden står midt under kortet, lik luft på sidene.

## Pilene og infolinjen under vifta på telefon: skarp kant og hele piksler (15.12.2026)
- Bakgrunn: eieren sendte et innzoomet iPhone-bilde der kanten på pilene og infolinjen var myk og tykkere nederst, mens fanene under var skarpe.
- Endret i `.tl.tl-tilpasset` i `globals.css` (bare telefon): kanten er nå `inset 0 0 0 1px #d3d8e0` (samme måte som fanene), uten skygge. Før var den en halvgjennomsiktig ytre ring + skygge under infolinjen.
- Plassering og størrelse er rundet til hele piksler med `round()` (kolonnebredde, padding, høyden på `.fs-bane`, marg/luft i `.fs-styr`), med vanlig verdi som reserve foran.
- Kontroll: `docs/utkast-forside/hele-piksler-telefon.js` (bredder 360–430). Utseendet ellers er uendret. Ikke testet i Safari på ekte iPhone.
- Oppfølging samme dag («Ser ut som en kant under boblen med kant»): på eierens iPhone-bilde var underkanten av infolinjen klippet rett av, og bakgrunnen i toppen sluttet med en hard kant 16 px under.
  - `.fs[data-apen][data-pc] { overflow: visible; }` (PC og telefon). Vifta hadde `overflow-x: clip; overflow-y: visible`, og infolinjen ligger helt nederst i den; Safari klippet underkanten. Boksen rundt (`.mag-kortscene` / `.tl-scene`) klipper fortsatt sidene.
  - `.tl.tl-tilpasset::after`: bakgrunnen tones ut i hvitt de nederste 34 m (bare telefon). Fjern regelen for å få den harde kanten tilbake.

## Større tekst på navneplaten på holderen, telefon (15.12.2026) – live
- Eieren: «Kunne du laget teksten større og passende» (etter et innzoomet skjermbilde av navneplaten på kortet).
- `.tl.tl-tilpasset .fan-slab > div:first-child …` i `globals.css`: navn 8,5 m (før 4,6 px), sett 7 m (før 4,2 px), logo 15 m (før 11 px), platen 31 px høy (før 25). Bare telefon; PC er uendret.
- Lange navn krymper så de får plass på én linje: `min(ønsket, plass / antall tegn / tegnbredde)`, med nedre grense 6 m (navn) og 5,5 m (sett); under grensen kuttes teksten med «…». `--tegn` settes på `<p>` i `HeroFan.tsx` (Slab).
- Kortet blir 6 px høyere; luften ned til infolinjen er 20 px (før 26).
- Kontroll: `docs/utkast-forside/maal-navneplate-telefon.js` (bredder 320–430), berøringstesten og PC-testene bestått lokalt.

## Testadresse med passord (16.12.2026)

- **18.12.2026: passordet er fjernet** etter ønske fra eieren. `SITE_PASSWORD` for **Preview** er slettet i Vercel (Production er ikke rørt). Testadressen er fortsatt skjult for Google, fordi opplastingen setter `SKJUL_FOR_SOKEMOTORER=1`. Det er `noindex` på sidene som skjuler den; `robots.txt` på testadresser slipper inn verktøy som henter siden. Sette passord på igjen: eieren legger inn `SITE_PASSWORD` for Preview i Vercel, så ny opplasting. Punktene under om passord gjelder bare når det er satt.
- **Adresse:** https://hobbystrada-test.vercel.app – viser grenen `testside`, men følger den **ikke** av seg selv (rettet 27.12.2026). Etter push: eksporter grenen til en ren mappe (`git archive testside`), kjør `vercel deploy` (ikke `--prod`) med byggeinnstillingene `SKJUL_FOR_SOKEMOTORER=1`, `NEXT_PUBLIC_SKJUL_EKSEMPELMERKE=1`, `NEXT_PUBLIC_EKSEMPEL_MELDINGER=1` og `NEXT_PUBLIC_SITE_URL=https://hobbystrada-test.vercel.app` (alle unntatt merket også som `-e`), og flytt adressen til den nye versjonen med `POST /v2/deployments/<id>/aliases`. Den ekte siden (`main`) påvirkes ikke.
- **Passord:** nettsidens eget passord (`/privat`), fra miljøvariabelen `SITE_PASSWORD` for **Preview** i Vercel. Eieren setter verdien selv i Vercel; den skal ikke skrives i chatten. Etter bytte: tom commit på `testside` for ny utrulling.
- **Unntak fra Vercel-innlogging:** bare denne ene adressen er unntatt (Vercel → Settings → Deployment Protection → Deployment Protection Exceptions). Alle andre forhåndsvisninger krever fortsatt Vercel-innlogging. Fjernes samme sted, eller med `PATCH /v1/aliases/hobbystrada-test.vercel.app/protection-bypass` og `{"override":{"scope":"alias-protection-override","action":"revoke"}}`.
- **Skjult for Google:** `robots.txt` sier `Disallow: /` og sidene har `noindex`, fordi passordet er satt.
- **Forskjeller fra den ekte siden:** samme database (samme annonser) og ingen e-postnøkkel (`SMTP_PASS`) i Preview, så testadressen sender ikke e-post.
- **Vipps på testadressen (17.12.2026, eierens valg):** de sju Vipps-innstillingene i Vercel gjelder nå både Production og Preview (samme verdier, ikke kopiert eller lest). Eieren har lagt inn `https://hobbystrada-test.vercel.app/auth/vipps/callback` som returadresse i Vipps-portalen. Testsiden bygges med `NEXT_PUBLIC_SITE_URL` satt til testadressen, så betaling sender kunden tilbake dit. Innlogging der er på ekte kontoer, og annonseløft koster ekte penger (`VIPPS_TEST` er `false`). Betalingsvarslingen fra Vipps går fortsatt til den ekte siden; adminpanelet på en testadresse kan lese den, men ikke registrere eller fjerne den (`VERCEL_ENV === "preview"`). Angres ved å ta Preview bort fra de sju innstillingene i Vercel og fjerne returadressen i Vipps-portalen.
- **Meldinger på eksempelannonser, bare på testadressen (17.12.2026, eierens valg):** opplastingen til testadressen setter `NEXT_PUBLIC_EKSEMPEL_MELDINGER=1` (bryteren `EKS_MELDINGER` i `src/lib/eksempel.ts`). Da kan en annen innlogget bruker sende meldinger og bud på eksempelannonsene, og eieren kan svare og godta eller avslå bud. Kjøperen får da også Vipps-lenken til selgeren, som på en vanlig annonse; en betaling der er ekte penger for et kort som ikke er til salgs, så testadressen skal bare deles med testere eieren kjenner. Samtalene lagres i den ekte databasen og vises under «Meldinger» også på den ekte siden, men der kan de ikke besvares. Verdien skal aldri settes for Production: på den ekte siden er eksempelkortene ikke til salgs (avklart med Låvli).
- **Bruk:** designsystemet fra designeren bygges på `testside` (eller en gren som flettes inn dit) og vurderes der før noe går til `main`.
- **Skriftfilene (Suisse Intl):** skal ikke sendes til GitHub så lenge prosjektet er offentlig, og ikke legges ut på den ekte siden før lisensen står på HOBBYSTRADA ULLEBERG.

## Gjennomgang av PC og telefon (18.12.2026, bare testadressen)

Alle 31 sidene ble lastet i fire størrelser (telefon 390 og 320, PC 1440 og 1024), og meny, søk, filter, galleri, skjema og tastatur ble prøvd. Rettet på `testside`:

- **Tastatur i kortvifta (PC):** fokus på et kort utenfor bildet rullet hele toppen 642 px sidelengs. `.mag`, `.tl` og scenene har nå `overflow: clip` (kan ikke rulles).
- **Annonsekort på smale telefoner:** alderen («49 dager») ble kuttet. Stedet forkortes med … i stedet (`.card-sted`).
- **Juridiske sider på 320 px:** overskriften gikk utenfor skjermen på `/personvern`. Størrelsen følger nå bredden.
- **`/solgt`:** «12 000 kr» delte seg på to linjer i nøkkeltallene.
- **`/om-oss`:** lenken «vilkårene» manglet understrek.
- **Telefonmenyen:** lukkes med Escape, og knappene nederst står fast i bunnen (var kuttet på lave skjermer).
- **Markedet på telefon:** «Filter» sto 12 px lavere enn sorteringen.
- **Vifta på telefon** hentet 1080 px brede bilder til kort på 140 px. Nå 640.
- **Testadressen:** tekstene «+ N eksempler» i markedet og «eksempelannonser» på selgersiden skjules sammen med merket (`EKS_SKJULT`). Den ekte siden viser dem alltid.

Ikke endret, eieren eller designeren avgjør: nesten-svart (`neutral-900`) på annonseløft-merker, ikonsirkler og egne chatbobler (henger sammen med den uavklarte fargen på «Annonseløft»), ulik form på Vipps-knappene, og tabellen på `/solgt` som må rulles sidelengs på telefon.

## Testversjonen satt live (18.12.2026)

Eieren ba om at alt fra testsiden overføres til den ekte siden, og at utviklingen fortsetter på testsiden. Valgene hans:

- **Skrift:** «skriften er godkjent». Suisse Intl brukes på den ekte siden. Filene ligger aldri i GitHub. `npm run build` kjører først `scripts/hent-skrift.mjs`, som henter de tre filene fra `https://www.hobbystrada.no/fonts/suisse/`. Første gang ble de lastet opp direkte til Vercel sammen med bygget.
- **Hvis skriftfilene mangler på den ekte siden** (bygget til Production stopper med «Skrift: fant ikke …»): legg de tre `.woff2`-filene fra designerens pakke i `public/fonts/suisse/` i en arbeidskopi av `main` og last opp med Vercel CLI (`vercel deploy --prod`). Etter det virker vanlig publisering igjen.
- **Logo:** logofilene med navn (`public/brand/ny/`) ligger nå i git. Navnet er former, ikke tekst.
- **«Gullmerke og gullramme»** er byttet til «eget merke og egen ramme» i pakkebeskrivelsen, bekreftelsen og salgsvilkårene (datoen der er 18. desember 2026), og «gullmerke» til «eget merke» i fire andre tekster. Eieren gjorde dette selv uten tekst fra Låvli og bør sende ordlyden dit.
- **Bare på testadressen, ikke på den ekte siden:** skjult eksempelmerke (`NEXT_PUBLIC_SKJUL_EKSEMPELMERKE`) og meldinger på eksempelannonser (`NEXT_PUBLIC_EKSEMPEL_MELDINGER`). Begge settes bare i opplastingen til testadressen.
- **Tilbake til forrige versjon:** den gamle siden er Vercel-utrullingen `dpl_GnEhZuhfYPATaCoS3aJQsG4HmsZD` (commit `3e4c343`). Den kan settes som gjeldende igjen i Vercel («Promote»/«Rollback»).
- **Ny logo og nye farger overalt (18.12.2026):** delingsbildet (`src/app/opengraph-image.jpg`), e-posthodet og logofilene i `public/email/`, knappen i e-postene og kortillustrasjonen uten bilde (`CardArt`). En telling på 24 sider (PC og telefon) viste bare Suisse Intl, bare den nye logoen og ingen farger utenfor designerens palett. Instagram-bildet bruker den nye logoen, men skriften Inter, fordi tegneren ikke leser `.woff2`.
- **Eksempelannonser (18.12.2026):** man kan sende melding, men ikke gi bud eller betale. «Ikke til salgs – eksempelannonse» står fortsatt. Sperren mot bud og betaling er den som er avklart med Låvli.
- **Feil rettet samme dag:** tastaturrettelsen i gjennomgangen klippet scenen på PC, så venstre kort i vifta ble kuttet. `.mag-kortscene` skal ha `overflow: visible`.
- **Eksempelmerket (18.12.2026):** H-en i merket «Eksempelannonse» er det nye symbolet (`public/brand/symbol-ny-mork.svg`, tegnet som bakgrunn i `.eks-ikon`). Satt live 18.12.2026 etter eierens «Sett merket live» (commit `8b0d276` alene; slettingen av samtaler er ikke live). Merket er skjult på testadressen.
- **Slette samtale (18.12.2026, satt live samme dag etter eierens «ønsker denne søppelbøtta live også»; SQL-en er kjørt av eieren):** søppelbøtte i meldingslisten og øverst i samtalen. Samtalen fjernes bare fra brukerens egen liste (`buyer_hidden_at`/`seller_hidden_at`); motparten beholder sin kopi, og ingenting slettes fra databasen, så lagringstiden i personvernerklæringen (12 måneder) gjelder som før. Kommer det en ny melding, dukker samtalen opp igjen med bare de nye meldingene. **Krever at eieren kjører `supabase/023_slett_samtale.sql`.** Knappen vises ikke før kolonnene finnes. Ikke prøvd innlogget.

### 18.12.2026: gjennomgang av sidene bak innlogging

Min side, meldinger, salgsskjema, kvittering, annonseløft og admin er gått gjennom i en lokal kopi med oppdiktet database og oppdiktede brukere (ikke på den ekte siden, og uten ekte kontoer). Hele flyten ble prøvd: legge ut annonse i fire steg, bud, avslag, nytt bud, godta, sendingsnummer, adresse, slette samtale og at den kommer tilbake, merk som solgt, skjul, legg ut igjen, slett, lagret søk, godkjenning og rapport i admin, og utlogging. Ingen funksjonsfeil.

Rettet, og satt live 18.12.2026 etter «Sett rettelsene live»: «79 kr» delte seg på to linjer i kvitteringen, firmablokken i kvitteringen var høyrestilt på telefon, fanen «Konto» på Min side var kuttet på telefon, og tittelen på Min side ble klemt sammen på PC når annonsen hadde aktivt løft.

Annonsevelgeren på annonseløft-siden viser to kort i bredden på telefon (før tre), så merkene «Toppannonse» og «Fremhevet» får plass. Eieren valgte dette etter utkast og ba om live og test 18.12.2026. PC viser fire kort som før.

## Konkurransevilkår (24.12.2026)

- **Side:** `/konkurranse`. Teksten er Låvlis av 24.12.2026, lagt inn ordrett i `src/lib/konkurransevilkar.ts`. Bare lenker er lagt til (personvern og kontaktskjema). Overskriften ble rettet av eieren samme dag («Vinn et signert Haaland-kort med kampbrukt draktbit»); Låvli bør få beskjed. Satt live etter ønske fra eieren.
- **Konkurransen:** 24.12.2026–30.01.2027 kl. 23.59, trekning 31.01.2027. Siden er ikke lenket fra bunnfeltet; den deles på Instagram.
- **Bare annonser lagt ut i konkurranseperioden teller** (punkt 5 og 6). Deltakerlisten slettes når vinneren har tatt imot premien (punkt 8).
- **Deltakeroversikt (bare admin):** avsnittet «Konkurransen» på `/admin` viser alle som har lagt ut kort i perioden, én linje per person (`src/lib/konkurranse.ts`). Den regnes ut fra annonsene hver gang siden åpnes; ingenting lagres. Eierens egne og eksempelannonser er utelatt. Slettede annonser forsvinner fra oversikten.

## Besøksoversikt i admin (satt live 27.12.2026)

- **Hva:** seksjonen «Besøk» på `/admin` viser besøk, sidevisninger, nye brukere og nye annonser for 7 eller 30 dager, besøk per dag, kilder og sidetyper. Bare eieren ser den.
- **Kode:** `src/components/TellBesok.tsx` (i `layout.tsx`) sender én telling per side til `src/app/api/besok/route.ts`. Utregningen ligger i `src/lib/besok.ts`, visningen i `src/components/BesokOversikt.tsx`.
- **Database:** `supabase/024_besok.sql` (kjørt av eieren 27.12.2026). Tabellen `besok_dag` har bare summer per dag, sidetype, kilde og telefon/PC. Ingen IP-adresse, id eller klokkeslett. Nettleseren lagrer ingenting.
- **Telles ikke:** eieren ved innlogging, roboter, `/admin`, oppfrisking som nytt besøk, og retur fra Vipps som nytt besøk. Testadressen teller aldri (samme database): det krever `VERCEL_ENV=production`, eller `TELL_BESOK=1` lokalt.
- **Merking av lenker:** `?utm_source=instagram&utm_medium=annonse` vises som «Instagram, betalt annonse». Tilsvarende for `facebook`, `tiktok` og `google`.
- **Live, men tellingen er AV (27.12.2026).** Den ble satt live samme dag og slått av igjen (`TELLING_PA = false` i `src/lib/besok.ts`, stopper både nettleseren og serveren), fordi Låvlis tekst til personvernerklæringen punkt 2.4 forutsetter samtykke («Hvis du har sagt ja til besøkstelling»). Teksten ligger i `docs/juridisk/2026-12-27-personvern-besokstelling.md` og er **ikke** lagt inn på siden ennå.
- **Gjenstår før den slås på:** (1) resten av tekstene fra Låvli (punkt 2.4, 3 og 9 er mottatt): siden om informasjonskapsler, vinduet «Om informasjonskapsler», og spørsmålet med ja- og nei-knapp, (2) bygge samtykket: ingenting sendes før ja, nei er like lett som ja, valget kan endres, (3) nettleseren sender også om besøket er nytt, og telefon/PC leses i dag av serveren fra nettlesertypen. Koden eller teksten må stemme overens, (4) eieren sier «sett live».

## Knapper til sosiale medier i bunnen (27.12.2026)

- Instagram, TikTok og Facebook vises som runde knapper i bunnen. Adressene ligger i `src/lib/sosiale.ts`; en profil uten adresse vises ikke.
- Alle tre er live. Facebook-siden fikk brukernavnet `hobbystrada` 27.12.2026 (side-id 61597819485051).

## Konkurransen deles også på Facebook og TikTok (28.12.2026)

- Vilkårene på `/konkurranse` er endret i punkt 1, 6, 8 og 10 etter Låvlis tekst av 28.12.2026, ordrett. Reglene for å delta er uendret: man deltar bare ved å legge ut et kort på Hobbystrada.
- Vinnerens fornavn kan bare deles på Facebook og TikTok hvis vinneren har samtykket. Endringer i konkurransen skal kunngjøres på alle tre profilene og i vilkårene, med dato.
- Samme dag er et avsnitt om samtykke og en ny setning lagt til i punkt 8, og en endringslogg («Endringer 28. desember 2026») nederst. Ordrett fra Låvli.
- «Kampbrukt draktbit» er kontrollert av eieren: «Match-worn memorabilia» står på forsiden av kortet.
- Ingen betalte annonser med filmer eller bilder som viser kort av kjente personer før eieren har avklart det (Låvli 28.12.2026).

## Eieren selger egne kort som privatperson (28.12.2026)

- Nye annonser fra eierens konto er vanlige, private annonser: `owner_listing` settes alltid til `false`, og eieren krysser av for «Jeg selger som privatperson» som alle andre. Testet med oppdiktet eierkonto.
- De gamle eksempelannonsene beholder merket og er fortsatt ikke til salgs. Skal en ny eksempelannonse lages, må `owner_listing` settes i databasen.
- Eierens konto er fortsatt utenfor trekningen (`finnDeltakere` hopper over admin-kontoen). Husstanden må eieren holde utenfor selv.
- Råd fra Låvli: ikke velg egne kort til forsiden, ikke gi dem gratis annonseløft, og ta betaling på privat Vipps.

## E-post som havner i søppelpost (28.12.2026)

- Kontrollert: SPF, DKIM (`default._domainkey`) og DMARC (p=none) finnes i DNS, og serveren var ikke på de svartelistene som svarte. Trolig årsak er nytt domene med lite sending. Ikke bekreftet med «Vis original» fra en e-post som havnet i søppelpost.
- Alle automatiske e-poster har `Auto-Submitted: auto-generated`. Bare varsler om lagrede søk har avmelding (`List-Unsubscribe` med ett klikk, og lenke nederst til `/avmeld`). Avmelding sletter søket. Bare POST til `/api/avmeld` endrer noe.
- Kvitteringen etter innsendt annonse ber selgeren sjekke søppelpost. Vises ikke for kontoer uten bekreftet e-post.
