import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-admin";

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/**
 * Slår av ett søkevarsel uten innlogging. Brukes av avmeldingsknappen i e-postappen (RFC 8058) og av skjemaet på /avmeld.
 * Id-en er tilfeldig og står bare i e-posten til den som eier varselet. Bare POST endrer noe, for sikkerhetsfiltre åpner lenker med GET.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const form = await req.formData().catch(() => null);
  const fraSkjema = form?.get("skjema") === "1";
  const id = url.searchParams.get("id") ?? "";
  const db = adminClient();
  const ok = Boolean(db && UUID.test(id) && !(await db.from("saved_searches").delete().eq("id", id)).error);
  if (fraSkjema) return NextResponse.redirect(new URL(ok ? "/avmeld?ferdig=1" : `/avmeld?id=${encodeURIComponent(id)}&feil=1`, url.origin), 303);
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
}

/** Åpnes adressen i en nettleser, vises siden med knappen. */
export function GET(req: Request) {
  const url = new URL(req.url);
  return NextResponse.redirect(new URL(`/avmeld?id=${encodeURIComponent(url.searchParams.get("id") ?? "")}`, url.origin));
}
