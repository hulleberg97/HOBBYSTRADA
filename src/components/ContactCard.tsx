"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ClockIcon, EyeIcon, FlagIcon, MapPinIcon, MessageSquareIcon, Share2Icon } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { TidSiden } from "./TidSiden";
import { FavoriteButton } from "./FavoriteButton";
import { VerifiedBadge, VippsButton } from "./VerifiedBadge";
import { useUser } from "./useUser";
import type { Listing } from "@/lib/types";
import { EKS_MELDINGER } from "@/lib/eksempel";

const input =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/15";

export function ContactCard({ listing: l }: { listing: Listing }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const [vippsNeeded, setVippsNeeded] = useState(false);
  const [shared, setShared] = useState(false);
  const [barOpen, setBarOpen] = useState(false);
  const [mode, setMode] = useState<"question" | "offer">("question");
  const meldingsfelt = useRef<HTMLTextAreaElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const user = useUser();
  const router = useRouter();
  const loginHref = `/auth/login?next=${encodeURIComponent(`/annonse/${l.slug}`)}`;
  const own = Boolean(user && l.ownerId && user.id === l.ownerId);
  // Eksempelannonser er ikke til salgs: man kan sende melding, men ikke gi bud (på testadressen kan bud være slått på)
  const kunMelding = Boolean(l.isExample) && !EKS_MELDINGER;

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarOpen(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const openForm = () => {
    if (user === null) return router.push(loginHref);
    setOpen(true);
    card.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ listing: l.slug, ...Object.fromEntries(f) }),
      });
      const data = await res.json().catch(() => ({}));
      setVippsNeeded(Boolean(data.vipps));
      if (!res.ok) throw new Error(data.error || "Meldingen ble ikke sendt. Prøv igjen om litt.");
      router.push(`/meldinger/${data.id}`);
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: l.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {}
  };

  return (
    <>
      <div
        ref={card}
        id="kontakt"
        data-featured={l.featured ? "true" : undefined}
        className="scroll-mt-24 rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgb(19_21_27/0.06)] ring-1 ring-slate-200 data-[featured=true]:ring-2 data-[featured=true]:ring-accent sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Pris</p>
            <div className="mt-0.5">
              <span className="pris-tall font-heading text-3xl font-semibold tracking-tight">{formatPrice(l.price)}</span>
            </div>
          </div>
          {l.status === "sold" && (
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true"></span>
              Solgt
            </span>
          )}
        </div>
        {/* Solgte kort vises uten selger og sted (prisarkivet) */}
        {l.status !== "sold" && (
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-base font-semibold text-primary-foreground">
            {l.seller[0]?.toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-600">Selger</p>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link href={`/selger/${l.ownerId ?? "hobbystrada"}`} className="truncate text-sm font-semibold text-slate-900 hover:underline">
                {l.seller}
              </Link>
              {l.sellerVerified && <VerifiedBadge />}
            </span>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPinIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {l.location ?? "Sted ikke oppgitt"}
              </span>
              <span className="inline-flex items-center gap-1">
                <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Lagt ut <TidSiden iso={l.createdAt} lowercase />
                </span>
              </span>
              {(l.views ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1">
                  <EyeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {l.views} {l.views === 1 ? "visning" : "visninger"}
                </span>
              )}
            </div>
            {/* Innehaverens egne annonser viser ingen selgererklæring */}
            {l.isExample ? null : (
              <p className="mt-1.5 text-xs text-slate-600">
                <strong className="font-semibold text-slate-800">Privat selger.</strong> Forbrukerkjøpsloven og angrerett gjelder ikke.{" "}
                <Link href="/vilkar#ansvar-mellom-kjoper-og-selger" className="text-brand underline underline-offset-2 hover:text-brand-hover">
                  Les mer
                </Link>
              </p>
            )}
          </div>
        </div>
        )}
        {l.status === "active" && kunMelding && (
          <div className="mt-5">
            <p
              aria-disabled="true"
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-slate-100 px-5 text-sm font-medium tracking-[-0.01em] text-slate-500 ring-1 ring-inset ring-slate-200"
            >
              Ikke til salgs – eksempelannonse
            </p>
          </div>
        )}
        {l.status === "active" && (
          <div className={kunMelding ? "mt-2.5" : "mt-5"}>
            <div className="grid gap-2.5">
              {own ? (
                <Link
                  href="/meldinger"
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-slate-100 px-5 text-sm font-medium tracking-[-0.01em] text-slate-800 transition hover:bg-slate-200"
                >
                  <MessageSquareIcon className="h-4 w-4" aria-hidden="true" />
                  Dette er din annonse – se meldinger
                </Link>
              ) : user === null ? (
                <Link
                  href={loginHref}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-knapp px-5 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk"
                >
                  <MessageSquareIcon className="h-4 w-4" aria-hidden="true" />
                  Logg inn for å kontakte selgeren
                </Link>
              ) : (
                <button
                  type="button"
                  aria-expanded={open}
                  disabled={user === undefined}
                  onClick={() => setOpen(!open)}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-knapp px-5 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-60"
                >
                  <MessageSquareIcon className="h-4 w-4" aria-hidden="true" />
                  Send melding til selger
                </button>
              )}
            </div>
            {open && user && !own && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <form className="grid gap-3" onSubmit={send}>
                  <div role="tablist" aria-label="Type melding" hidden={kunMelding} className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1 text-sm font-medium tracking-[-0.01em] [&[hidden]]:hidden">
                    {(
                      [
                        ["question", "Still et spørsmål"],
                        ["offer", "Gi bud"],
                      ] as const
                    ).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        role="tab"
                        aria-selected={mode === k}
                        onClick={() => setMode(k)}
                        className="h-9 rounded-full text-slate-600 transition aria-selected:bg-white aria-selected:text-primary aria-selected:shadow-sm"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {mode === "offer" && !kunMelding && (
                    <div className="relative">
                      <input
                        name="offer"
                        required
                        inputMode="numeric"
                        maxLength={9}
                        aria-label="Ditt bud i kroner"
                        placeholder={`Ditt bud (prisantydning ${formatPrice(l.price)})`}
                        className={`${input} h-11 pr-12 font-mono-data`}
                        onChange={(e) => (e.target.value = e.target.value.replace(/\D/g, ""))}
                      />
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono-data text-xs text-slate-500">kr</span>
                    </div>
                  )}
                  {/* Forslag til første melding. De fyller feltet, og brukeren sender selv. */}
                  {(mode === "question" || kunMelding) && (
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none]" aria-label="Forslag til melding">
                      {["Er kortet fortsatt til salgs?", "Kan du sende flere bilder?", "Sender du i posten?"].map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => {
                            if (!meldingsfelt.current) return;
                            meldingsfelt.current.value = f;
                            meldingsfelt.current.focus();
                          }}
                          className="h-9 shrink-0 rounded-full border border-slate-300 px-3.5 text-[13px] font-medium tracking-[-0.01em] text-slate-800 transition hover:bg-slate-50"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                  <textarea
                    ref={meldingsfelt}
                    name="message"
                    required
                    rows={4}
                    maxLength={2000}
                    aria-label="Melding"
                    className={`${input} py-3`}
                    key={mode}
                    defaultValue={
                      kunMelding ? `Hei! Jeg har et spørsmål om «${l.title}».` : mode === "offer" ? `Hei! Jeg vil gjerne by på «${l.title}». Gi meg beskjed om budet passer.` : `Hei! Er «${l.title}» fortsatt til salgs?`
                    }
                  />
                  <p className="text-xs text-slate-500">Meldingen sendes i chatten på HOBBYSTRADA. E-postadressen din deles ikke med selgeren.</p>
                  {state === "error" && <p className="text-sm text-destructive">{error}</p>}
                  {vippsNeeded && <VippsButton href={`/auth/vipps?next=${encodeURIComponent(`/annonse/${l.slug}`)}`} label="Bekreft med Vipps" />}
                  <button
                    type="submit"
                    disabled={state === "sending"}
                    className="flex h-11 items-center justify-center gap-2 rounded-full bg-knapp text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-60"
                  >
                    {state === "sending" ? "Sender …" : mode === "offer" ? "Send bud" : "Send melding"}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-4 text-sm">
          <FavoriteButton slug={l.slug} title={l.title} variant="detail" />
          <button
            type="button"
            onClick={share}
            className="tap-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium tracking-[-0.01em] text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Share2Icon className="h-4 w-4" aria-hidden="true" />
            {shared ? "Lenke kopiert" : "Del"}
          </button>
          <Link
            className="tap-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium tracking-[-0.01em] text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            href={`/kontakt?rapport=${l.slug}`}
          >
            <FlagIcon className="h-4 w-4" aria-hidden="true" />
            Rapporter
          </Link>
        </div>
      </div>
      {l.status === "active" && !own && !kunMelding && (
        <div
          data-open={barOpen ? "true" : undefined}
          aria-hidden={!barOpen}
          className="fixed inset-x-0 bottom-0 z-30 flex translate-y-full items-center gap-3 border-t border-slate-200 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-200 data-[open=true]:translate-y-0 lg:hidden"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-slate-500">{l.player}</p>
            <span className="pris-tall font-heading text-lg font-semibold tracking-tight">{formatPrice(l.price)}</span>
          </div>
          <button
            type="button"
            tabIndex={barOpen ? 0 : -1}
            onClick={openForm}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-knapp px-5 text-sm font-medium tracking-[-0.01em] text-pa-knapp hover:bg-knapp-hover active:bg-knapp-trykk"
          >
            <MessageSquareIcon className="h-4 w-4" aria-hidden="true" />
            {user === null ? "Logg inn for å kontakte" : "Send melding"}
          </button>
        </div>
      )}
    </>
  );
}
