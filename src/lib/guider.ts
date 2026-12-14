/**
 * Guider for samlere (/guider).
 *
 * BRYTER: GUIDER_LIVE
 *  - false: sidene finnes på adressen, men er skjult for Google (noindex), står ikke i
 *    nettstedskartet, lenkes ikke fra bunnen av siden og viser en «Utkast»-linje øverst.
 *  - true: sidene er åpne for Google, står i nettstedskartet og lenkes fra bunnen av siden.
 *
 * Tekstene er utkast som ikke er gjennomgått av Låvli ennå. Se dokumentet
 * «Utkast: fire guider til hobbystrada.no» for punktene som skal vurderes.
 */
export const GUIDER_LIVE = false;

export type Blokk =
  | { type: "p"; tekst: string }
  | { type: "h"; tekst: string }
  | { type: "ol"; punkter: (string | [string, string])[] }
  | { type: "ul"; punkter: (string | [string, string])[] }
  | { type: "tabell"; hode: string[]; rader: string[][] };

export type Guide = {
  slug: string;
  /** Overskriften på siden og tittelen til Google. */
  tittel: string;
  /** Kort navn i lister og lenker. */
  kort: string;
  /** Beskrivelsen til Google. */
  beskrivelse: string;
  /** Første avsnitt: svaret på spørsmålet. */
  ingress: string;
  blokker: Blokk[];
  lenker: [string, string][];
};

export const GUIDER: Guide[] = [
  {
    slug: "selge-fotballkort",
    tittel: "Hvor selger man fotballkort i Norge?",
    kort: "Hvor selger man fotballkort i Norge?",
    beskrivelse: "Fem steder du kan selge fotballkort i Norge, hva som passer til hvilke kort, og hvordan du får solgt raskere og tryggere.",
    ingress:
      "Du kan selge fotballkort i Norge på markedsplasser for samlere, i Facebook-grupper, på Finn.no, på eBay og til kortbutikker. Hvor du bør selge, avhenger av hva kortet er verdt og hvem som vil ha det.",
    blokker: [
      { type: "h", tekst: "Fem steder å selge" },
      {
        type: "tabell",
        hode: ["Sted", "Passer for", "Vær oppmerksom på"],
        rader: [
          ["HOBBYSTRADA", "Enkeltkort til norske samlere. Det er gratis å legge ut.", "Du avtaler betaling og frakt selv med kjøperen."],
          ["Facebook-grupper", "Raskt salg til aktive samlere.", "Innlegget forsvinner nedover i gruppa, og det er vanskelig å søke i gamle innlegg."],
          ["Finn.no", "Hele samlinger og store partier.", "De fleste som ser annonsen, er ikke samlere."],
          ["eBay", "Dyre kort som samlere i utlandet også vil ha.", "Salgsgebyr, frakt til utlandet og toll for kjøperen."],
          ["Kortbutikker og messer", "Å selge mye på én gang.", "Butikken skal selge videre, så du får lavere pris enn fra en samler."],
        ],
      },
      { type: "h", tekst: "Slik selger du på HOBBYSTRADA" },
      {
        type: "ol",
        punkter: [
          "Logg inn med Vipps.",
          "Trykk «Legg ut kort», last opp bilder og beskriv kortet.",
          "Sett pris. Se først hva tilsvarende kort har vært lagt ut for i prisarkivet over solgte kort.",
          "Kjøpere sender deg melding eller bud i chatten.",
          "Når dere er enige, betaler kjøperen deg direkte med Vipps, og dere avtaler frakt eller henting.",
        ],
      },
      { type: "h", tekst: "Fem ting som gir raskere salg" },
      {
        type: "ul",
        punkter: [
          "Ta skarpe bilder av forside og bakside, i dagslys og uten gjenskinn.",
          "Skriv spiller, sett, årgang og kortnummer i annonsen. Det er dette kjøpere søker på.",
          "Oppgi opplaget hvis kortet er nummerert, for eksempel 12/25.",
          "Beskriv tilstanden ærlig: hjørner, kanter, riper og sentrering.",
          "Sett prisen etter hva tilsvarende kort faktisk er solgt for, ikke etter hva andre håper å få.",
        ],
      },
      { type: "h", tekst: "Trygg handel" },
      {
        type: "ul",
        punkter: [
          "Alle som legger ut kort eller sender meldinger på HOBBYSTRADA, har logget inn med Vipps. Hele navnet vises i chatten.",
          "Sjekk at navnet i Vipps er det samme som navnet i chatten.",
          "Send kortet når betalingen er kommet inn, og bruk sporing på dyre kort.",
          "HOBBYSTRADA er en annonseplass og ikke part i handelen. Kjøper og selger har ansvaret for kortet, betalingen og frakten.",
        ],
      },
    ],
    lenker: [
      ["/selg", "Legg ut kort"],
      ["/solgt", "Prisarkivet"],
      ["/guider/verdi-fotballkort", "Hva er fotballkortene mine verdt?"],
      ["/guider/sende-fotballkort", "Slik sender du fotballkort trygt i posten"],
    ],
  },
  {
    slug: "verdi-fotballkort",
    tittel: "Hva er fotballkortene mine verdt?",
    kort: "Hva er fotballkortene mine verdt?",
    beskrivelse: "Slik finner du verdien på et fotballkort i tre steg: finn ut hvilket kort du har, se hva det er solgt for, og sammenlign tilstand og opplag.",
    ingress:
      "Et fotballkort er verdt det en samler nylig har betalt for et tilsvarende kort. Fem ting bestemmer prisen: spilleren, korttypen, opplaget, tilstanden og hvor mange som vil ha kortet akkurat nå.",
    blokker: [
      { type: "h", tekst: "Finn prisen i tre steg" },
      {
        type: "ol",
        punkter: [
          [
            "Finn ut nøyaktig hvilket kort du har.",
            "Baksiden viser produsent, sett, årgang og kortnummer. Se også om kortet er en parallell, altså en utgave med annen farge eller annet mønster, og om det er nummerert.",
          ],
          [
            "Se hva kortet er solgt for.",
            "Søk opp kortet på eBay og velg filteret «Solgte artikler». I prisarkivet på HOBBYSTRADA ser du hva solgte kort var lagt ut for i Norge.",
          ],
          [
            "Sammenlign med ditt eget kort.",
            "Salget må gjelde samme parallell, samme opplag og omtrent samme tilstand. Se på flere salg, ikke bare ett.",
          ],
        ],
      },
      { type: "h", tekst: "Dette trekker prisen opp og ned" },
      {
        type: "tabell",
        hode: ["Faktor", "Høyere pris", "Lavere pris"],
        rader: [
          ["Spilleren", "Stjerner og unge talenter i god form", "Spillere få samler på"],
          ["Korttypen", "Autograf, patch og rookie", "Vanlige basekort"],
          ["Opplaget", "Lavt opplag, for eksempel 05/10 eller 1/1", "Unummererte kort som finnes i stort antall"],
          ["Tilstanden", "Skarpe hjørner, ren overflate og god sentrering", "Bøy, riper og slitte hjørner"],
          ["Gradering", "Høy karakter fra et kjent graderingsselskap", "Lav karakter, eller synlige feil på et ugradert kort"],
        ],
      },
      { type: "h", tekst: "Fire vanlige feil" },
      {
        type: "ul",
        punkter: [
          "Å se på prisen i annonser som ligger ute nå. De viser hva selgere håper å få, ikke hva kort selges for.",
          "Å sammenligne med feil utgave. En gullparallell og et basekort av samme spiller kan ha helt ulik pris.",
          "Å overse tilstanden. Et lite bøy eller et slitt hjørne kan senke prisen mye.",
          "Å tro at gamle kort alltid er verdifulle. Mange eldre kort ble trykket i store opplag.",
        ],
      },
      { type: "h", tekst: "Lønner det seg å gradere kortet?" },
      {
        type: "p",
        tekst:
          "Gradering betyr at et selskap, for eksempel PSA eller Beckett, vurderer tilstanden og forsegler kortet i en holder med en karakter. Det koster penger og tar tid, og kortet må som regel sendes til utlandet. Gradering lønner seg derfor oftest bare for dyre kort i svært god stand.",
      },
      { type: "h", tekst: "Har du mange kort?" },
      {
        type: "p",
        tekst:
          "Sorter ut stjernespillere, rookiekort, nummererte kort, autografer og patchkort, og sjekk dem ett og ett. Resten selges ofte enklest samlet som et parti.",
      },
      {
        type: "p",
        tekst: "Prisene på fotballkort endrer seg med form, overganger og mesterskap. Guiden er generell veiledning og ikke en verdivurdering av dine kort.",
      },
    ],
    lenker: [
      ["/solgt", "Prisarkivet"],
      ["/guider/korttyper", "Rookie, patch, autograf og nummererte kort"],
      ["/guider/selge-fotballkort", "Hvor selger man fotballkort i Norge?"],
    ],
  },
  {
    slug: "korttyper",
    tittel: "Rookie, patch, autograf og nummererte fotballkort forklart",
    kort: "Rookie, patch, autograf og nummererte kort",
    beskrivelse: "Hva betyr rookie, patch, autograf, parallell og 1/1 på et fotballkort? En kort ordliste for deg som er ny som samler.",
    ingress:
      "Fotballkort deles i fem hovedtyper: base, rookie, nummerert, autograf og patch. Ett kort kan være flere typer samtidig, for eksempel et nummerert rookiekort med autograf.",
    blokker: [
      { type: "h", tekst: "De fem korttypene" },
      {
        type: "tabell",
        hode: ["Type", "Hva det er", "Slik kjenner du det igjen"],
        rader: [
          ["Base", "Standardkortet i et sett. Det finnes i stort antall.", "Vanlig design, uten nummerering og uten signatur."],
          ["Rookie", "Et kort fra spillerens første sesong i settet.", "Ofte merket «RC» eller «Rookie» på forsiden."],
          ["Nummerert", "Et kort som er trykket i et bestemt antall.", "Stemplet med for eksempel 12/25: kort nummer 12 av 25."],
          [
            "Autograf",
            "Et kort spilleren har signert.",
            "Signaturen står på kortet eller på et klistremerke, og baksiden har en tekst fra produsenten om at den er ekte.",
          ],
          ["Patch", "Et kort med en bit av en drakt eller et annet plagg.", "Et utskåret vindu med stoff i kortet."],
        ],
      },
      { type: "h", tekst: "Andre ord du møter" },
      {
        type: "ul",
        punkter: [
          ["Parallell:", "samme kort som basekortet, men i en annen farge eller med et annet mønster. Paralleller er ofte nummererte."],
          ["Refractor:", "en parallell med blank, regnbuefarget overflate. Ordet brukes mest om Topps Chrome."],
          ["1/1:", "et kort som bare finnes i ett eksemplar."],
          ["Insert:", "et kort fra en egen miniserie som ligger tilfeldig i pakkene, utenom basesettet."],
          ["Short print (SP):", "et kort som er trykket i færre eksemplarer enn resten av settet, uten at det er nummerert."],
          ["Relic eller memorabilia:", "fellesnavn på kort med stoff eller annet materiale. Patch er den mest kjente varianten."],
          ["On-card og sticker:", "on-card betyr at spilleren har signert selve kortet. Sticker betyr at signaturen står på et klistremerke."],
          ["Gradert:", "et kort som et graderingsselskap har vurdert og forseglet i en holder med en karakter."],
          ["Raw:", "et kort som ikke er gradert."],
        ],
      },
      { type: "h", tekst: "Hvor står opplysningene?" },
      {
        type: "p",
        tekst:
          "Baksiden av kortet viser produsent, sett, årgang og kortnummer. Nummereringen er som regel stemplet på forsiden eller baksiden. Skriv alt dette i annonsen når du selger, for det er dette kjøpere søker på.",
      },
    ],
    lenker: [
      ["/marked?type=Autograf", "Se autografkort"],
      ["/marked?type=Patch", "Se patchkort"],
      ["/marked?type=Rookie", "Se rookiekort"],
      ["/guider/verdi-fotballkort", "Hva er fotballkortene mine verdt?"],
    ],
  },
  {
    slug: "sende-fotballkort",
    tittel: "Slik sender du fotballkort trygt i posten",
    kort: "Slik sender du fotballkort trygt i posten",
    beskrivelse: "Pakk fotballkort i plastlomme, toploader, papp og polstret konvolutt. Se steg for steg hvordan du sender kort uten at de blir skadet.",
    ingress:
      "Et fotballkort sendes trygt i en myk plastlomme og en toploader, mellom to pappbiter, i en polstret konvolutt. Dyre kort bør sendes med sporing.",
    blokker: [
      { type: "h", tekst: "Dette trenger du" },
      {
        type: "ul",
        punkter: [
          "En myk plastlomme, ofte kalt penny sleeve.",
          "En toploader, altså en hard plastholder.",
          "Malertape, som ikke etterlater lim.",
          "To pappbiter som er litt større enn toploaderen.",
          "En polstret konvolutt.",
        ],
      },
      { type: "h", tekst: "Pakk kortet i seks steg" },
      {
        type: "ol",
        punkter: [
          "Legg kortet i den myke plastlommen.",
          "Skyv plastlommen med kortet ned i toploaderen.",
          "Lukk åpningen på toploaderen med en bit malertape. Brett enden på tapen, så den er lett å ta av.",
          "Legg toploaderen mellom de to pappbitene, og tape pappen sammen rundt.",
          "Legg pakken i den polstrede konvolutten, slik at den ikke kan gli rundt.",
          "Ta bilde av kortet og av den ferdige pakken før du sender.",
        ],
      },
      { type: "h", tekst: "Velg sending etter hva kortet er verdt" },
      {
        type: "tabell",
        hode: ["Kortet", "Sending"],
        rader: [
          ["Rimelige kort", "Vanlig brev i polstret konvolutt."],
          ["Dyre kort", "Sending med sporing, så både du og kjøperen kan følge den."],
          ["Svært dyre kort", "Sporing og utlevering mot kvittering, eller overlevering ansikt til ansikt."],
        ],
      },
      { type: "p", tekst: "Priser og regler for erstatning finner du hos Posten eller den fraktleverandøren dere velger." },
      { type: "h", tekst: "Avtal dette med kjøperen før du sender" },
      {
        type: "ul",
        punkter: [
          "Hvem som betaler frakten.",
          "Hva slags sending dere bruker, og om den skal ha sporing.",
          "Hva dere gjør hvis sendingen blir borte eller kortet blir skadet.",
        ],
      },
      { type: "p", tekst: "HOBBYSTRADA er en annonseplass og ikke part i handelen. Det dere avtaler i chatten, gjelder mellom dere." },
      { type: "h", tekst: "Flere kort og graderte kort" },
      {
        type: "ul",
        punkter: [
          "Bruk én toploader per kort når kortene er verdifulle.",
          "Mange rimelige kort kan sendes samlet i en liten eske. Fyll tomrommet, så kortene ikke rister.",
          "Graderte kort pakkes i bobleplast og sendes i eske, fordi holderen kan sprekke i en konvolutt.",
        ],
      },
      { type: "h", tekst: "Tre ting å unngå" },
      {
        type: "ul",
        punkter: [
          "Vanlig tape rett på toploaderen eller plastlommen. Limet setter seg, og kortet kan bli skadet når pakken åpnes.",
          "Kort løst i en vanlig konvolutt. Sorteringsmaskinene bøyer dem.",
          "Å sende før betalingen er kommet inn.",
        ],
      },
    ],
    lenker: [
      ["/selg", "Legg ut kort"],
      ["/guider/selge-fotballkort", "Hvor selger man fotballkort i Norge?"],
      ["/sporsmal", "Spørsmål og svar"],
    ],
  },
];

export const finnGuide = (slug: string) => GUIDER.find((g) => g.slug === slug);
