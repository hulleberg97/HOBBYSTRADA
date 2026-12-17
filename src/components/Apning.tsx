import { LOGO_HVIT_INNHOLD, LOGO_HVIT_VIEWBOX } from "@/lib/logo-hvit";

/**
 * BRYTER: true = forsiden åpner med logoen på mørk blå bakgrunn, og to dører som glir til hver sin side.
 * false = forsiden vises med en gang, som før.
 */
export const APNING = true as boolean;

/** Så lenge varer åpningen (millisekunder). Må passe med tidene i globals.css (.apning). */
const VARER_MS = 2500;

/**
 * Åpningen på forsiden: hele logoen på mørk blå bakgrunn, så en tynn lys stripe i midten, og to dører som glir fra hverandre.
 * Vises én gang per besøk (per fane), og bare når forsiden er den første siden som lastes. Alt er skjult til det lille skriptet
 * under slår det på, så besøkende uten JavaScript og søkemotorer ser siden med en gang. Selve bevegelsen er ren CSS.
 * Med «mindre bevegelse» slått på tones åpningen bort uten at dørene beveger seg.
 */
export function Apning() {
  if (!APNING) return null;
  const logo = (
    // Symbolet tegnes fra (0, 0) i dette bildet, så utsnittet her starter på null og har bare logoens bredde og høyde
    <svg viewBox={`0 0 ${LOGO_HVIT_VIEWBOX.split(" ").slice(2).join(" ")}`} role="presentation" focusable="false">
      <use href="#apning-logo" />
    </svg>
  );
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){try{var s=sessionStorage;if(s.getItem("hs-apning"))return;s.setItem("hs-apning","1");var h=document.documentElement;h.setAttribute("data-apning","vis");setTimeout(function(){h.removeAttribute("data-apning")},${VARER_MS + 300})}catch(e){}})()`,
        }}
      />
      <div className="apning" aria-hidden="true">
        <svg width="0" height="0" className="absolute" focusable="false">
          <symbol id="apning-logo" viewBox={LOGO_HVIT_VIEWBOX} dangerouslySetInnerHTML={{ __html: LOGO_HVIT_INNHOLD }} />
        </svg>
        <div className="apning-dor apning-v">{logo}</div>
        <div className="apning-dor apning-h">{logo}</div>
        <span className="apning-som" />
      </div>
    </>
  );
}
