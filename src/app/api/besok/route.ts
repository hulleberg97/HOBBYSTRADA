import { NextResponse } from "next/server";
import { getUser, isAdmin } from "@/lib/auth";
import { KILDER, SIDER, TELLING_PA } from "@/lib/besok";
import { ROBOT } from "@/lib/robot";
import { adminClient } from "@/lib/supabase-admin";

/**
 * Teller en sidevisning til besøksoversikten i admin. Lagrer bare dagens sum per sidetype, kilde og telefon/PC.
 * Ingen IP-adresse, ingen bruker, ingen id. Eierens egne besøk og roboter telles ikke.
 * Testadressen deler database med den ekte siden, så det telles bare på den ekte (eller lokalt med TELL_BESOK=1).
 */
const TELLER = TELLING_PA && (process.env.VERCEL_ENV === "production" || process.env.TELL_BESOK === "1");

export async function POST(req: Request) {
  const nei = (hvorfor: string) => NextResponse.json({ ok: false, hvorfor });
  if (!TELLER) return nei("av");
  const agent = req.headers.get("user-agent") ?? "";
  const sted = req.headers.get("sec-fetch-site");
  if (!agent || ROBOT.test(agent) || (sted && sted !== "same-origin")) return nei("robot");
  const b = await req.json().catch(() => null);
  if (!b || !Object.hasOwn(SIDER, String(b.side)) || !Object.hasOwn(KILDER, String(b.kilde))) return nei("ugyldig");
  const db = adminClient();
  if (!db) return nei("database");
  if (isAdmin(await getUser())) return nei("eier");
  const enhet = /mobi|android|iphone|ipad/i.test(agent) ? "telefon" : "pc";
  const { error } = await db.rpc("tell_besok", { p_side: b.side, p_kilde: b.kilde, p_enhet: enhet, p_nytt: b.nytt === true });
  return NextResponse.json({ ok: !error });
}
