import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BesokRad } from "./besok";

/** Alle rader fra og med en dag, eller null når tabellen ikke finnes ennå. Supabase gir høyst 1000 rader om gangen. */
export async function hentBesok(db: SupabaseClient, fra: string): Promise<BesokRad[] | null> {
  const alle: BesokRad[] = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await db.from("besok_dag").select("dag, side, kilde, enhet, besok, visninger").gte("dag", fra).order("dag").order("side").order("kilde").order("enhet").range(i, i + 999);
    if (error) return null;
    alle.push(...(data as BesokRad[]));
    if (data.length < 1000) return alle;
  }
}
