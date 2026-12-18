/**
 * Merket «Eksempelannonse». Samme tekst og forklaring overalt; størrelsen følger stedet det står:
 * «kort» på annonsekort, «plate» på kortene i forsideraden, «side» på annonsesiden. Utseendet ligger i globals.css (.eks-merke).
 */
export function ExampleBadge({ size = "kort" }: { size?: "kort" | "plate" | "side" }) {
  // Bare testadressen bygges med NEXT_PUBLIC_SKJUL_EKSEMPELMERKE=1 (eierens ønske 16.12.2026). Den ekte nettsiden viser alltid merket.
  if (process.env.NEXT_PUBLIC_SKJUL_EKSEMPELMERKE === "1") return null;
  return (
    <span title="Lagt ut av HOBBYSTRADA for å vise hvordan siden fungerer. Ikke til salgs." data-size={size} className="eks-merke">
      {/* Det nye H-symbolet (samme fil som i toppmenyen), tegnet som bakgrunn i globals.css */}
      <span className="eks-ikon" aria-hidden="true" />
      <span>Eksempelannonse</span>
    </span>
  );
}
