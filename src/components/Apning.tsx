import { LOGO_HVIT_INNHOLD, LOGO_HVIT_VIEWBOX } from "@/lib/logo-hvit";
import { LOGO_NY, LOGO_NY_STAENDE_HVIT } from "@/lib/logo-ny";

/**
 * BRYTER: true = forsiden åpner med logoen på mørk blå bakgrunn, og to dører som glir til hver sin side.
 * false = forsiden vises med en gang, som før.
 */
export const APNING = true as boolean;

/**
 * BRYTER: false = dørene åpner seg likt hos alle, også når maskinen har «mindre bevegelse» slått på (eierens valg 17.12.2026,
 * samme valg som for kortvifta 14.12.2026). true = med «mindre bevegelse» tones åpningen bare bort, uten at dørene beveger seg.
 */
const ROLIG_VED_MINDRE_BEVEGELSE = false as boolean;

/** Så lenge varer åpningen (millisekunder). Må passe med tidene i globals.css (.apning). */
const VARER_MS = 2500;

/**
 * Åpningen på forsiden: hele logoen på mørk blå bakgrunn, og så to dører som glir fra hverandre.
 * Vises hver gang forsiden lastes helt (første besøk og hver oppfriskning), likt på telefon og PC. Den vises ikke når man
 * blar tilbake til forsiden inne på nettsiden. Alt er skjult til det lille skriptet under slår det på, så besøkende uten
 * JavaScript og søkemotorer ser siden med en gang. Selve bevegelsen er ren CSS. Testskript slår den av med
 * sessionStorage "hs-apning-av".
 * Bryteren ROLIG_VED_MINDRE_BEVEGELSE over styrer hva som skjer når maskinen har «mindre bevegelse» slått på.
 */
export function Apning() {
  if (!APNING) return null;
  const logo = LOGO_NY ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={LOGO_NY_STAENDE_HVIT} alt="" width={855} height={582} fetchPriority="high" />
  ) : (
    // Symbolet tegnes fra (0, 0) i dette bildet, så utsnittet her starter på null og har bare logoens bredde og høyde
    <svg viewBox={`0 0 ${LOGO_HVIT_VIEWBOX.split(" ").slice(2).join(" ")}`} role="presentation" focusable="false">
      <use href="#apning-logo" />
    </svg>
  );
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){try{if(sessionStorage.getItem("hs-apning-av"))return}catch(e){}try{var h=document.documentElement;h.setAttribute("data-apning",${ROLIG_VED_MINDRE_BEVEGELSE}&&matchMedia("(prefers-reduced-motion: reduce)").matches?"ton":"vis");setTimeout(function(){h.removeAttribute("data-apning")},${VARER_MS + 300})}catch(e){}})()`,
        }}
      />
      {LOGO_NY && <link rel="preload" as="image" href={LOGO_NY_STAENDE_HVIT} fetchPriority="high" />}
      <div className="apning" aria-hidden="true">
        <svg width="0" height="0" className="absolute" focusable="false">
          <symbol id="apning-logo" viewBox={LOGO_HVIT_VIEWBOX} dangerouslySetInnerHTML={{ __html: LOGO_HVIT_INNHOLD }} />
        </svg>
        <div className="apning-dor apning-v">{logo}</div>
        <div className="apning-dor apning-h">{logo}</div>
      </div>
    </>
  );
}
