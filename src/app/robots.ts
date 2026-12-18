import type { MetadataRoute } from "next";
import { hiddenFromSearch } from "@/lib/private";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.hobbystrada.no";
  // Testadresser (forhåndsvisninger hos Vercel): verktøy som henter siden skal slippe inn (eieren 18.12.2026). Sidene har fortsatt
  // «noindex», og det er den som holder dem ute av Google. En søkemotor må få hente siden for å se den.
  if (process.env.VERCEL_ENV === "preview") return { rules: { userAgent: "*", allow: "/" } };
  if (hiddenFromSearch()) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api/"] }, sitemap: `${base}/sitemap.xml` };
}
