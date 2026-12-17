import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

const W = 1080, H = 1350;
const pub = (f: string) => path.join(process.cwd(), "public", f);

/** Henter annonsebildet og gjør det om til en data-URI, så rendereren slipper å hente det selv. */
export async function imageDataUri(url: string | null) {
  if (!url) return null;
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const type = r.headers.get("content-type") ?? "image/jpeg";
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

type FontWeight = 500 | 600 | 800;
type Font = { name: string; data: Buffer; weight: FontWeight; style: "normal" };

/** Rendereren (satori) leser TTF, OTF og WOFF, men ikke WOFF2. Sjekker filens signatur før den tas i bruk. */
const readable = (b: Buffer) => ["\0\x01\0\0", "true", "OTTO", "wOFF"].includes(b.subarray(0, 4).toString("latin1"));

/**
 * Suisse Intl (lisensierte filer, ligger ikke i repoet, se public/fonts/suisse/). Brukes bare hvis filene finnes
 * i et format rendereren kan lese. Ellers null, og bildet bruker Inter som reserveskrift.
 */
async function suisse(): Promise<Font[] | null> {
  const load = async (file: string, weight: FontWeight) => {
    for (const ext of ["woff", "otf", "ttf", "woff2"]) {
      try {
        const data = await readFile(pub(`fonts/suisse/${file}.${ext}`));
        if (readable(data)) return { name: "Suisse Intl", data, weight, style: "normal" } as Font;
      } catch {
        // Filen finnes ikke i dette formatet; prøv neste.
      }
    }
    return null;
  };
  const fonts = await Promise.all([load("SuisseIntl-Medium", 500), load("SuisseIntl-Semibold", 600)]);
  return fonts.every(Boolean) ? (fonts as Font[]) : null;
}

/** Instagram-bilde (4:5) av en annonse, i samme stil som nettsiden. Brukes fra admin. image er en data-URI. */
export async function igImage({ player, set, price, image }: { player: string; set: string; price: string; image: string | null }) {
  const [suisseFonts, inter500, inter800, logo] = await Promise.all([
    suisse(),
    readFile(pub("fonts/Inter-500.otf")),
    readFile(pub("fonts/Inter-800.otf")),
    readFile(pub("brand/ny/logo-liggende-hvit-tekst.svg"), "utf8").catch(() => readFile(pub("brand/logo-hvit.svg"), "utf8")),
  ]);
  // All tekst i Suisse Intl. Mangler filene, brukes Inter for all tekst (ingen serif).
  const family = suisseFonts ? "Suisse Intl" : "Inter";
  const fonts: Font[] = suisseFonts ?? [
    { name: "Inter", data: inter500, weight: 500, style: "normal" },
    { name: "Inter", data: inter800, weight: 800, style: "normal" },
  ];
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", flexDirection: "column", alignItems: "center", background: "#13151B", color: "#FFFFFF", fontFamily: family, position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="" style={{ height: 40, marginTop: 64 }} />
        <div style={{ display: "flex", marginTop: 86, width: 600, height: 840, borderRadius: 26, overflow: "hidden", border: "2px solid rgba(159,165,186,0.5)", boxShadow: "0 60px 120px -40px rgba(19,21,27,0.9)", background: "#2D313F" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image && <img src={image} alt="" width={600} height={840} style={{ width: 600, height: 840, objectFit: "cover" }} />}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 44, padding: "0 80px", textAlign: "center" }}>
          <div style={{ fontFamily: family, fontSize: 54, lineHeight: 1.05, letterSpacing: -1 }}>{player}</div>
          <div style={{ marginTop: 14, fontSize: 26, color: "rgba(255,255,255,0.72)", fontWeight: 500 }}>{set}</div>
          <div style={{ marginTop: 22, padding: "14px 30px", borderRadius: 999, background: "#FFFFFF", color: "#13151B", fontWeight: 800, fontSize: 30 }}>{price}</div>
        </div>
        <div style={{ position: "absolute", bottom: 40, fontSize: 22, letterSpacing: 3, color: "rgba(255,255,255,0.6)", fontWeight: 600 }}>HOBBYSTRADA.NO</div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts,
    },
  );
}
