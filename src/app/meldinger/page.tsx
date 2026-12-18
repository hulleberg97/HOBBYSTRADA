import { Eyebrow } from "@/components/ui";
import { AccountTabs } from "@/components/AccountTabs";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageSquareIcon } from "lucide-react";
import { getUser } from "@/lib/auth";
import { listConversations } from "@/lib/chat";
import { timeAgo } from "@/lib/format";
import { DeleteConversation, ListingThumb } from "@/components/Chat";

export const metadata: Metadata = { title: "Meldinger", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await getUser();
  if (!user) redirect("/auth/login?next=/meldinger");
  const conversations = await listConversations(user.id);

  return (
    <div>
      <section className="border-b border-slate-300/60">
        <div className="meld-topp mx-auto max-w-[880px] px-4 py-10 sm:px-6 sm:py-14">
          {/* På telefon åpnes Meldinger fra bunnmenyen og står for seg selv: «Min side» og fanene vises bare på PC */}
          <div className="kun-pc">
            <Eyebrow>Min side</Eyebrow>
          </div>
          <h1 className="mt-3 font-heading text-[2rem] font-bold leading-[1.05] tracking-[-0.03em] text-slate-950 sm:text-[44px]">Meldinger</h1>
        </div>
      </section>
      <div className="kun-pc">
        <AccountTabs active="meldinger" />
      </div>
      <div className="mx-auto max-w-[880px] px-4 pb-24 pt-8 sm:px-6">
        {conversations.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-inset ring-slate-300/70">
            <MessageSquareIcon className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
            <p className="mt-3 font-semibold text-slate-950">Ingen meldinger ennå</p>
            <p className="mt-1 text-sm text-slate-600">Når du sender eller får en melding om et kort, finner du samtalen her.</p>
            <Link href="/marked" className="mt-5 inline-flex h-11 items-center rounded-full bg-knapp px-5 text-sm font-medium tracking-[-0.01em] text-pa-knapp hover:bg-knapp-hover active:bg-knapp-trykk">
              Se kortene i markedet
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-3xl ring-1 ring-slate-200">
            {conversations.map((c) => (
              <li key={c.id} data-unread={c.unread ? "true" : undefined} className="flex items-center data-[unread=true]:bg-brand-subtle/60">
                <Link
                  href={`/meldinger/${c.id}`}
                  data-unread={c.unread ? "true" : undefined}
                  className="group flex min-w-0 flex-1 items-center gap-4 py-4 pl-4 pr-1 transition hover:bg-slate-50 sm:py-5 sm:pl-5"
                >
                  <ListingThumb image={c.listingImage} title={c.listingTitle} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate font-semibold text-slate-950">{c.otherName}</p>
                      <span className="shrink-0 text-xs text-slate-500" suppressHydrationWarning>
                        {timeAgo(c.lastMessageAt)}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500">
                      {c.role === "seller" ? "Kjøper" : "Selger"} · {c.listingTitle}
                    </p>
                    <p className="mt-1 truncate text-sm text-slate-700 group-data-[unread=true]:font-semibold group-data-[unread=true]:text-slate-950">
                      {c.lastMessage}
                    </p>
                  </div>
                  {c.unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" aria-label="Ulest" />}
                </Link>
                {c.deletable && (
                  <div className="pr-2 sm:pr-3">
                    <DeleteConversation id={c.id} otherName={c.otherName} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
