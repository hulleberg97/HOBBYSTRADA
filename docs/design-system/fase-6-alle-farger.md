# Alle gamle farger byttet, Midnight på forsiden (16.12.2026)

Eieren ba om at alle gamle farger og skrifttyper byttes til designsystemet før lenken sendes til designeren.

## Byttet
- Marine, gull, krem og varmgrå er erstattet med tokens fra `tokens.css` (nøytrale, blå og statusfarger) i `globals.css` og i komponentene.
- «Annonseløft» er mørk (neutral-900) med krone (valg 1), også «Aktivt løft» på Min side. Gull er fjernet.
- «Eksempelannonse» er lys grå.
- Kortholderen er nøytral. E-post, Instagram-bilde og PDF bruker samme farger. E-posten bruker Suisse-stakken (e-postprogrammer viser Helvetica eller Arial). Instagram-bildet bruker Inter og PDF-en Helvetica, fordi Suisse ikke kan bygges inn der uten nytt skriftformat eller ny avhengighet (åpent spørsmål).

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

## Knappene (16.12.2026)
- Eieren valgte designerens mørkere blå **blue-900 (#101754)** for hovedknapper og bunnmenyen, etter utkast med blue-500, 700, 800 og 900.
- Nye tokens i `globals.css` (`:root`): `--knapp-primar` (blue-900), `--knapp-primar-hover` (blue-800), `--knapp-primar-trykk` (blue-950), `--knapp-pa-primar` (hvit). Tailwind-klasser: `bg-knapp`, `text-pa-knapp`, `hover:bg-knapp-hover`, `active:bg-knapp-trykk`.
- Sett `--knapp-primar: var(--blue-500)` for designerens standard (#263CFF). Lenker, fokus og valgt tilstand bruker fortsatt `--action-primary` (#263CFF).
- Hovedknapper: «Legg ut kort» i toppmenyen, «Se alle annonser», «Send melding», «Logg inn for å kontakte», lagre/publiser/betal, «Gå til markedet» m.fl. Bunnmenyen: «Selg» og punktet du står på.
- På den mørke forsiden har «Se alle annonser» en tydelig hvit kant, og «Legg ut kort» en svakere hvit kontur.
- Beholdt: Vipps-knappene, logoen, valgte filterknapper (mørke), slettknapper (røde), sekundærknapper (lys grå), ikonknapper og lenker.
- Rettet underveis: lagret favoritt-hjerte og «vis passord» ble svarte runder på grunn av en global regel; kanten på formatknappen i bildebeskjæringen var for svak.
- Kartlagt og kontrollert av uavhengige agenter i nettleser (PC og telefon, 14 sider) og i kode.

## Åpent til designeren
- Blue-900 ligger nær den mørke nøytralfargen (#13151B) som brukes på valgte filterknapper, så de to skilles mest på fargetone.
- På den mørke forsiden skilles hovedknappen fra konturknappen bare ved kantens styrke.
- Aktivt punkt i bunnmenyen vises bare med farge (slik det også var før).

## Full gjennomgang av tekst, farger og komponenter (16.12.2026)
Tre uavhengige kontroller gikk over 26 sider på PC og telefon (7 430 tekstelementer, 32 946 fargeprøver, om lag 2 900 komponenter) og i koden for innloggede sider. Hvert funn ble etterprøvd før retting, og rettelsene ble kontrollert på nytt.
- Tekst: knappetekst Medium 500 med -0,01em (var 600), overskrifter uten `.font-heading` 500, skjemaetiketter 500, små etiketter («eyebrow») 500 uten sperring, navigasjon 500, `.font-mono-data` 500 uten sperring (feltinnhold 400), plassholdertekst i text-secondary, korttitler og tekstlenker 500. Priser og forsideoverskriften er 600.
- Farger: ingen rester av gull, marine eller krem. Ikon i «Trygg handel» nøytral (var suksessgrønn), admin-bryter blå når den er på (var grønn).
- Komponenter: fokusring i bunnteksten blue-300, fokusringen beholder elementets egne hjørner, søkefeltene har kontrollkant, kort 12 px, menypanel 16 px, merker 4 px, deaktivert hovedknapp uten hover, felt uten løfteskygge, passordsiden med vanlig felt og knapp, «Løft annonsen» som hovedknapp.
- E-post: vekt 700 → 600, knappen i blue-900 med 8 px hjørner.

Ikke rettet (trenger beslutning): Instagram-bildet (Inter, vekt 800) og PDF-en (Helvetica Bold) kan ikke bruke Suisse uten nytt skriftformat eller ny avhengighet; «ANNONSELØFT»-pillen på kortholderen er hvit og rund; sekundærknapper har ingen egen trykket tilstand; gamle Fraunces-filer og døde serif-regler ligger igjen (ingen synlig effekt).

## Eierens siste valg (16.12.2026, kveld)
- Forsidetoppen, kortvifta og bunnfeltet: jevn blue-950 (`--flate-midnight`), ikke overgang. Bunnfeltet var nøytral mørk (#13151B). De små overskriftene og bunnlinjen i bunnfeltet er hvit 55 % og 60 % (var 45 % og 50 %) så kontrasten holder AA på blått.
- Alle fylte knapper og valgte tilstander: blue-950 (`--knapp-primar`), hover blue-900, trykk blue-800. Regelen `html .bg-primary` gir også runde tallmerker og initialer samme farge; tekstfargen `text-primary` er uendret.
- Navneplaten på PC: fire regler under `.mag .fs[data-pc] .fan-slab` gir samme forhold som på telefon. Ingen navn eller sett kuttes i vinduer fra 1024 × 700 til 2560 × 1440.
- Kontrollert: 387 bilder og 10 398 målte elementer mot før-bildene (ingen sidehøyde endret mer enn 3 %, ingen vannrett rulling, ingen nye kutt), axe lik før og etter på 13 sider × 2 enheter, telefontesten og PC-testen (15 vindusstørrelser) bestått.
- Måleskriptene finner ikke lenger «loftKnapp» og de solgte kortene hos selger, fordi velgerne peker på gamle klassenavn (`bg-primary`, `opacity-80`). Elementene finnes; velgerne bør oppdateres før neste sammenligning.
- Senere samme kveld: forsidetoppen byttet til designerens lyseste grå (neutral-100) med mørk tekst, klassen `.forside-lysgra`. Bunnfeltet og knappene er fortsatt blue-950. På lys topp er «Se alle annonser» en fylt knapp og «Legg ut kort» en konturknapp, så de to skilles tydelig. Telefontesten og PC-testen (15 vindusstørrelser) er bestått.
- Kortvifta på telefon: sidekortene ble klippet av kanten på scenen. Nå står de nesten helt bak midtkortet (`OPPSETT.telefonTett`, `tett="telefon"` i `MobilForside.tsx`) og stikker ut rundt 18 px på hver side, i full høyde og innenfor scenen på bredder fra 320 til 430. Sidekortene er `inert` på telefon (stripa er for smal som trykkflate); et trykk på stripa fanges av raden og henter kortet frem. Sveip og piler virker som før.
- Kortholderne i vifta har fått tett bakgrunn (`html[data-glans] .fs .fan-slab`, neutral-100) så kortet bak ikke skinner gjennom rammen. Gjelder også PC.
- Flyten i vifta på telefon: fordi sidekortene står bak midtkortet, hoppet det ene kortet plutselig foran det andre midt i bevegelsen. En overtoning ble prøvd og forkastet av eieren («den må gå naturlig»). Nå byttes kortene slik man blar i en bunke for hånd (`plassTelefon` i `KortScene.tsx`): neste kort trekkes ut til høyre fra bak bunken (`SVING_UT`, 72 % av kortbredden) og legges oppå, mens kortet som lå øverst glir litt til venstre og blir liggende bak. Bakover går det motsatt vei. Kortene bytter plass i bunken mens det ene er trukket ut, og ingenting tones. Det er bare plass til høyre for vifta, siden teksten står til venstre. Fjæra er 26 % slakkere på telefon (`ROLIGERE_TELEFON`), og et drag på 84 % av kortbredden blar ett kort. PC er uendret.

## Eierens valg 17.12.2026 (telefon, bare på testadressen)
Disse endrer oppsett og navigasjon, som manualen sier skal bevares. De er eierens egne valg, og designeren bes vurdere dem.
- Bunnmenyen på telefon er slått av (`BUNNMENY = false` i `src/lib/telefon-oppsett.ts`). Søk står i toppmenyen. Legg ut kort, Logg inn / Min side og Favoritter ligger i menyen (☰). Reglene i `globals.css` som flyttet søk og meldinger til bunnmenyen, gjelder bare når menyen finnes, så de trer ut av seg selv.
- Toppmenyen på telefon viser Meldinger, Varsler og Favoritter først når man er logget inn (`kun-pc` på lenkene i `Header.tsx`). Favoritter lagres i nettleseren og virker også uten innlogging; uinnlogget nås de fra menyen. PC er uendret.
- Innlogget på telefon er det fem ikoner. De er da 36 px brede med 2 px mellomrom, logoen er 19 px høy under 375 px, og hjertet skjules under 350 px. Dette er kontrollert ved å legge ikonene inn i siden i nettleseren, ikke med en ekte innlogging.
- Telefonforsiden: overskrift (én linje), undertekst og knapper står over vifta (`TL_OPPSETT = "over"`, klassen `.tl-over`). Vifta har tre hele kort i bredden (`OPPSETT.telefonTre`, `tett="tre"`) og går som på PC. Pilene er 40 px og infolinjen 46 px høy. Oppsettet med vifta til høyre (`"side"`) ligger bak bryteren.
- Overskriftene «Ingen mellomledd», «Handle trygt» og «Selg raskere» er 32 px på telefon og 44 px på PC (var 24 og 32). Ingressen under er 16 og 18 px (var 14 og 15).
- «Logg inn» står i toppmenyen på telefon når man ikke er logget inn (`hode-logg-vis` i `Header.tsx`): en grå knapp med ikon og tekst, 36 px høy. Under 360 px vises bare ikonet. Innlogget er det ikke plass ved siden av de fem ikonene, og «Min side» ligger da i menyen (☰).
- Toppen på telefonforsiden fyller hele skjermhøyden (`min-height: calc(100svh - 73px)` på `.tl-over`). Overskriften og knappene står øverst, og vifta står midt i plassen som er igjen. Fanene med annonser kommer rett under første skjermbilde.
- Telefontoppen i to deler (17.12.2026, ønske om bedre luft): tekstdelen (`.tl-tekst`) er 40 % av toppens høyde, med overskrift, undertekst og knapper midtstilt loddrett. Vifta (`.tl-scene`) fyller resten og står nederst. Toppen og toppmenyen (73 px) fyller til sammen hele skjermhøyden. På lave skjermer (rundt 550 px) er innholdet høyere enn skjermen, og da vokser delene med innholdet. Dette erstatter «vifta midt i plassen som er igjen» i punktet over.
- Åpning på forsiden (`src/components/Apning.tsx`, bryteren `APNING`): hele logoen på blue-950 i full skjerm, og to dører som glir fra hverandre. Den tynne lyse stripen i midten før dørene åpner er fjernet (eierens ønske 17.12.2026), og den svake lyse kanten på dørene vises først når de beveger seg. Varer 2,5 sekunder, på telefon og PC. Vises hver gang forsiden lastes helt, altså ved første besøk og ved hver oppfriskning (eierens ønske 17.12.2026; før var det én gang per fane). Den vises ikke når man blar tilbake til forsiden inne på nettsiden. Logoen er 80 % av vindusbredden på både telefon og PC. Skyggen fra dørene kommer først når de beveger seg. Testskript kan slå åpningen av med sessionStorage `hs-apning-av`. Alt er skjult til et lite skript slår det på, så søkemotorer og besøkende uten JavaScript ser siden med en gang. Dørene åpner seg likt hos alle, også når maskinen har «mindre bevegelse» slått på (eierens valg 17.12.2026: PC-en hans har innstillingen på, og han så bare toningen). Den rolige utgaven, der åpningen bare tones bort, ligger bak bryteren `ROLIG_VED_MINDRE_BEVEGELSE` i `Apning.tsx`. Dette går mot innstillingen for redusert bevegelse, og designeren bes vurdere det. Logoen er lagt inn som tekst i `src/lib/logo-hvit.ts` (laget fra `public/brand/logo-hvit.svg`). Manualen sier at animasjoner skal bevares og at ingen nye komponenter skal lages; dette er eierens ønske, og designeren bes vurdere det.

## Prøve 17.12.2026: International Blue i stedet for blue-950

Eieren ba om å prøve International Blue (blue-500, #263CFF) overalt der blue-950 ble brukt, også i logoen og i åpningen.

- Ett token styrer fargen: `--hobbystrada-bla` i `src/app/globals.css`. Det gir farge til knappene (`--knapp-primar`), valgte filterknapper, sidetall og tallmerker, bunnfeltet og navneplaten på kortene (`--flate-midnight`) og dørene i åpningen.
- Musepeker over og trykk bruker designerens egne trinn: blue-600 og blue-700.
- Logoen i toppmenyen: ny fil `public/brand/logo-bla.svg`, der den mørke fargen er byttet til #263CFF. Den gule streken er beholdt. Bryteren `LOGO_BLA` i `Header.tsx` velger filen. `logo.svg` er urørt.
- Kontrast: dempet hvit tekst i bunnfeltet og settnavnet på navneplaten er gjort lysere, og fokusringen i bunnfeltet er hvit. Hvit på #263CFF har 6,6:1.
- Ikke endret: app-ikonet og faviconet (PNG-filer), delingsbildet, «Annonseløft»-merket (nøytral mørk), Vipps-fargene og kortbildene.
- Kontrollert lokalt: 119 fylte knapper på 18 sider har #263CFF, ingen rester av #0B1035 på ti sider, og axe har 0 brudd på ti sider på PC og telefon.
- Tilbake til forrige: sett `--hobbystrada-bla` til `var(--blue-950)`, hover og trykk til blue-900 og blue-800, og `LOGO_BLA` til `false`.
- Andre runde samme dag: eieren ville ha en mørkere blå fra skalaen. `--hobbystrada-bla` er nå blue-700 (#1423B8), med blue-800 og blue-900 for musepeker over og trykk, og `logo-bla.svg` har samme farge. Lenker og fokus beholder blue-500. Kontrollert lokalt: 119 knapper har #1423B8, axe har 0 brudd på ti sider på PC og telefon.
- Eieren valgte blue-700 (17.12.2026). App-ikonet (`public/brand/app-ikon.svg`, `src/app/icon.png`, `src/app/apple-icon.png`) og faviconet (`src/app/favicon.ico`) er tegnet på nytt med #1423B8 som bakgrunn, i samme størrelser som før. Symbolet og den gule streken er uendret. Delingsbildet (`src/app/opengraph-image.jpg`) er ikke endret. De opprinnelige filene ligger på `main`.

## Ny logo på testadressen (17.12.2026)

Eieren sendte et bilde av en logo (blå flis med to kort som danner en H, gullinje og gullbånd, navnet under eller ved siden av) og ba om den «identisk med 700-blå og Suisse», i vektorkvalitet, og så lagt på testsiden.

- Logoen er tegnet opp som vektor og tilpasset bildet (98–99 % samsvar i formene). Blått er blue-700, gull og krem er beholdt. Navnet er satt i Suisse Intl Semibold og gjort om til former.
- Bryter: `LOGO_NY` i `src/lib/logo-ny.ts`. Brukes i toppmenyen (liggende), bunnfeltet (liggende, hvitt navn) og åpningen (stående, hvitt navn). `false` gir den gamle logoen tilbake.
- Logofilene ligger i `public/brand/ny/` og er **ikke i git**: navnet er tegnet med bokstavformene fra den lisensierte Suisse Intl, og prosjektet er offentlig. De legges inn ved opplasting til testadressen, slik skriftfilene.
- App-ikon, Apple-ikon og favicon (`src/app/icon.png`, `apple-icon.png`, `favicon.ico`) er tegnet på nytt fra det nye app-ikonet. De har ingen bokstaver og ligger i git. Originalene ligger på `main`.
- På de minste telefonene (under 360 px) er logoen 26 px høy, samme bredde som den gamle.
- Til designeren: på blå flater (åpningen og bunnfeltet) forsvinner den blå flisen i symbolet mot bakgrunnen, så bare kortene, gullinjen og båndet synes. Navnet er tynnere enn i eierens bilde, fordi Semibold er den kraftigste vekten i pakken. Suisse-lisensen må dekke bruk i logo.

### Tilbake til blue-950 (17.12.2026)

Eieren ville tilbake til den mørkeste blå. `--hobbystrada-bla` er nå blue-950 (#0B1035), med blue-900 og blue-800 for musepeker over og trykk. Logofilene i `public/brand/ny/`, app-ikon, Apple-ikon og favicon er tegnet på nytt i samme farge.
Navneplaten på kortene i vifta har fått den nye logoens symbol (`public/brand/symbol-ny.svg`, uten bokstaver) i stedet for den gamle H-en, bak samme bryter (`LOGO_NY`). Symbolet tegnes som bakgrunn fordi reglene for kortbildene ellers strekker et `<img>` over hele holderen.

### Skarpere logo (17.12.2026)

Eieren syntes logoen var uskarp, særlig på telefon. Rettet slik:
- De myke skyggene under kortene og båndet er fjernet fra logofilene og symbolet. Nettlesere, særlig Safari på iPhone, tegner slike skygger i lav oppløsning, så hele symbolet så uklart ut.
- Logoen i åpningen toner bare inn. Den skaleres ikke lenger, fordi en skalert logo kan bli tegnet i lav oppløsning.
- Den liggende logoen er beskåret helt inn til formene, så navnet blir så stort som mulig. Toppmenyen: 29 px høy under 390 px bredde, 32 px på telefon, 40 px på nettbrett og 48 px på PC (26 px under 360 px).
- Alle adressene til de nye logofilene har et versjonsnummer (`?v=3`, i `src/lib/logo-ny.ts`, `HeroFan.tsx` og `globals.css`). Eierens iPhone viste fortsatt den gamle filen med skygger. Øk tallet hver gang filene endres.

### Jevnere kortvifte (17.12.2026)

Eieren: vifta «hakker litt i overgangene» på telefon og PC. Målt bilde for bilde: midt i hvert bytte hoppet kortet som kom inn foran kortet i midten i ett bilde, mens de lå over hverandre.
- Banen mellom midten og nabokortets plass er nå en jevn kurve (`bane()` i `KortScene.tsx`): kortet glir raskere ut fra midten og roligere inn mot sideplassen. Midtveis står de to kortene ved siden av hverandre (16 px luft på telefon, 82 px på PC), og det er da de bytter rekkefølge. Hvileplassene er uendret.
- Rekkefølgen (z-index) bytter bare midtveis mellom to plasser, ikke fire ganger per bytte.
- Trykkbarhet, merker og tastaturrekkefølge på kortene oppdateres først når vifta står stille, og infolinjen oppdateres med lav prioritet, så nettleseren tegner kortene først.
- Andre runde samme dag (eieren: «hakker fortsatt», og åpningen skal gå jevnt «uten speedboost»):
  - Kortvifta: hvert bytte regnes nå ut på forhånd (samme fjær som før) og gis til nettleseren som animasjoner (Web Animations, bare flytting og gjennomsiktighet). Da kjører grafikkbrikken bevegelsen, og den stopper ikke opp om siden har annet å gjøre. Lag og infolinje byttes med tidtakere. Et nytt klikk eller en finger midt i et bytte tar over der kortene er, uten hopp (målt: 0 px).
  - Åpningen: dørene glir med en jevn myk kurve (ease-in-out, 1,1 s) i stedet for den bratte kurven som ga et rykk i farten midt i. Skyggen på dørene, som ble tegnet på nytt i hvert bilde, er fjernet.

### Telefontoppen, variant A (17.12.2026)

Eieren syntes overskriften ikke sto bra og at noe føltes «off». Tre skisser ble vist, eieren valgte A.
- Bryter: `TL_SAMLET` i `MobilForside.tsx` (klassen `tl-samlet`). `false` gir forrige oppsett (tekst venstrestilt i de øverste 40 %, vifta nederst).
- Overskriften står midtstilt på to linjer («Finn ditt / neste kort»), så stor som bredden og høyden tillater: `min(50px, 12.8vw, 6.6svh)`, altså 37 px på de minste telefonene og 50 px på store.
- Underteksten er midtstilt. Knappene er like brede og fyller bredden.
- Tekst, knapper og vifte står samlet midt på skjermen, med 29–44 px mellom knappene og kortene. Resten av høyden fordeles likt over og under. Dette erstatter 40/60-delingen eieren ba om tidligere.
- På svært lave skjermer (rundt 560 px) er innholdet fortsatt høyere enn skjermen, og infolinjen ligger rett under kanten.

## Ny logo: «Bredere hakk» med navnet i små bokstaver (eieren 17.12.2026)

Eieren ba om en bedre logo og valgte retning gjennom flere runder med skisser: en H som blokk («Blokka»), med skrå hakk,
delt av en tynn skrå spalte, og til slutt versjonen «Bredere hakk». Eieren valgte blue-950 som farge og ba om at logoen
legges på hele testsiden.

- **Merket:** en rett, avrundet blokk med to brede, skrå hakk (oppe og nede) og en tynn skrå spalte gjennom midten. Sammen
  leses formen som en H, og de to halvdelene minner om to kort ved siden av hverandre. Ingen gradient, skygge eller glød.
- **Navnet:** «hobbystrada» med små bokstaver i Suisse Intl Semibold 600, sporing −0,04 em (som designerens overskrifter).
- **Farger:** blue-950 (#0B1035) på lyse flater, hvit på mørke. Designerens International Blue er ikke brukt i logoen;
  det er eierens valg, på linje med knappene og bunnfeltet på testsiden.
- **Mål:** avstand merke til navn 0,3 × merkehøyden, navnets skriftstørrelse 0,66 × merkehøyden, navnet midtstilt loddrett.
  Stående versjon: avstand 0,24 × og skriftstørrelse 0,42 × merkehøyden. Luft rundt logoen: minst en halv merkehøyde.
- **Hvor:** toppmenyen (26–36 px høy, 22 px på telefoner under 360 px), bunnfeltet (32 px, hvit), åpningen (stående, hvit),
  navneplaten i kortvifta (merket alene, hvitt), app-ikonet, iPhone-ikonet og merket i nettleserfanen (blue-950 flis med
  hvitt merke), og Instagram-bildene fra admin (hvit liggende logo når filen finnes).
- **Filer:** logoene med navn ligger i `public/brand/ny/` og er ikke i git, fordi navnet er tegnet med bokstavformene fra
  Suisse Intl. Merket alene (`public/brand/symbol-ny.svg`, `symbol-ny-mork.svg`, `app-ikon.svg`) og ikonene har ingen
  bokstaver og ligger i git. Filadressene har `?v=4`, så nettlesere henter de nye filene.
- **Ikke endret:** delingsbildet (`opengraph-image.jpg`) og de gamle logofilene, som fortsatt ligger bak bryteren
  `LOGO_NY` i `src/lib/logo-ny.ts`.
- **Designeren bes vurdere:** selve logoen, at den står i blue-950 og ikke i International Blue, og om lisensen for
  Suisse Intl dekker bruk i logo.
