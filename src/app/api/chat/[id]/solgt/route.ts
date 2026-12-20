import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { markSoldFromChat } from "@/lib/chat";

type Ctx = { params: Promise<{ id: string }> };

/** Selgeren merker annonsen som solgt fra samtalen, etter at et bud er godtatt. */
export async function POST(_req: Request, { params }: Ctx) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Logg inn." }, { status: 401 });
  const r = await markSoldFromChat((await params).id, user.id);
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: 400 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
