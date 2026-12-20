"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftIcon, CheckCheckIcon, CheckIcon, CircleCheckIcon, ClockIcon, EllipsisVerticalIcon, ExternalLinkIcon, FlagIcon, ImageIcon, MapPinIcon, PackageIcon, SendIcon, TagIcon, Trash2Icon, XIcon } from "lucide-react";
import { formatPrice, initials } from "@/lib/format";
import type { ChatMessage, Conversation } from "@/lib/chat";
import { listen } from "@/lib/realtime";
import { REPORT_REASONS } from "@/lib/reports";
import { resizeImage } from "@/lib/resize";

// Nye meldinger kommer i sanntid via Supabase. Henting hvert 30. sekund er bare en reserve.
const POLL_MS = 30000;

export function ListingThumb({ image, title, size = "md" }: { image: string | null; title: string; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-12 w-9 rounded-md" : "h-16 w-12 rounded-lg";
  // Bildet kan være borte (annonsen er slettet). Da vises forbokstavene i stedet for nettleserens «ødelagt bilde»-merke.
  const [borte, setBorte] = useState(false);
  const bilde = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // Feilen kan ha skjedd før siden ble aktiv, så bildet sjekkes også når komponenten starter
    if (bilde.current?.complete && bilde.current.naturalWidth === 0) setBorte(true);
  }, [image]);
  return image && !borte ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={bilde} src={image} alt="" onError={() => setBorte(true)} className={`${box} shrink-0 bg-slate-100 object-cover`} />
  ) : (
    <span className={`${box} flex shrink-0 items-center justify-center bg-primary font-heading text-xs font-semibold text-white`}>{initials(title)}</span>
  );
}

const day = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return "I dag";
  if (d.toDateString() === yesterday.toDateString()) return "I går";
  const label = d.toLocaleDateString("nb-NO", { weekday: "long", day: "numeric", month: "long" });
  return label[0].toUpperCase() + label.slice(1);
};
const time = (iso: string) => new Date(iso).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });

/** Postens side for å sende pakke som privatperson. */
const POSTEN_SEND = "https://www.posten.no/sende";
const sporing = (nr: string) => `https://sporing.posten.no/sporing/${encodeURIComponent(nr)}`;
/** Nettadresser og sendingsnumre fra Posten (12–18 sifre, eller formatet LA123456789NO) i meldinger blir lenker. Kontonummer (11 sifre) og KID treffes ikke. */
const LINK_RE = /(https?:\/\/[^\s<]+[^\s<.,)])|\b(\d{12,18}|[A-Z]{2}\d{9}[A-Z]{2})\b/g;

function Body({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    const href = m[1] ?? sporing(m[2]);
    const label = m[1] ? m[1] : `${m[2]} (spor pakken)`;
    parts.push(
      <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-current/50 underline-offset-2 hover:decoration-current">
        {label}
      </a>,
    );
    last = i + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <p className="whitespace-pre-line break-words">{parts}</p>;
}

/**
 * Sletter samtalen fra brukerens egen meldingsliste. Motparten beholder sin kopi, og samtalen kommer tilbake
 * hvis det kommer en ny melding. «til»: siden brukeren sendes til etterpå (i listen lastes bare listen på nytt).
 */
function useSlettSamtale(id: string, otherName: string, til?: string) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!confirm(`Slette samtalen med ${otherName}? Den forsvinner fra meldingene dine. ${otherName} beholder sin kopi.`)) return;
    setBusy(true);
    const res = await fetch(`/api/chat/${id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      const j = await res?.json().catch(() => null);
      setBusy(false);
      alert(j?.error ?? "Samtalen kunne ikke slettes. Prøv igjen.");
      return;
    }
    if (til) router.push(til);
    router.refresh();
  }
  return { run, busy };
}

export function DeleteConversation({ id, otherName, til }: { id: string; otherName: string; til?: string }) {
  const { run, busy } = useSlettSamtale(id, otherName, til);
  return (
    <button
      type="button"
      onClick={run}
      disabled={busy}
      aria-label={`Slett samtalen med ${otherName}`}
      title="Slett samtalen"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 disabled:opacity-50"
    >
      <Trash2Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}

/** Menyen øverst i samtalen: se annonsen, rapporter og slett. Sletting ligger her, ikke som egen knapp. */
function ChatMeny({ c, onRapporter }: { c: Conversation; onRapporter: () => void }) {
  const [open, setOpen] = useState(false);
  const boks = useRef<HTMLDivElement>(null);
  const slett = useSlettSamtale(c.id, c.otherName, "/meldinger");
  useEffect(() => {
    if (!open) return;
    const ute = (e: PointerEvent) => {
      if (!boks.current?.contains(e.target as Node)) setOpen(false);
    };
    const tast = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", ute);
    document.addEventListener("keydown", tast);
    return () => {
      document.removeEventListener("pointerdown", ute);
      document.removeEventListener("keydown", tast);
    };
  }, [open]);
  const rad = "flex h-11 w-full items-center gap-2.5 px-4 text-left text-sm text-slate-800 transition hover:bg-slate-50";
  return (
    <div ref={boks} className="relative -mr-2">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Flere valg"
        onClick={() => setOpen(!open)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
      >
        <EllipsisVerticalIcon className="h-5 w-5" aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" aria-label="Valg for samtalen" className="absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-[0_12px_32px_-12px_rgb(19_21_27/0.25)]">
          <Link role="menuitem" href={`/annonse/${c.listingSlug}`} className={rad}>
            <ExternalLinkIcon className="h-4 w-4 text-slate-500" aria-hidden="true" />
            Se annonsen
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              onRapporter();
            }}
            className={rad}
          >
            <FlagIcon className="h-4 w-4 text-slate-500" aria-hidden="true" />
            Rapporter
          </button>
          {c.deletable && (
            <button
              role="menuitem"
              type="button"
              disabled={slett.busy}
              onClick={() => {
                setOpen(false);
                slett.run();
              }}
              className={`${rad} text-destructive disabled:opacity-50`}
            >
              <Trash2Icon className="h-4 w-4" aria-hidden="true" />
              Slett samtalen
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Rapporterer samtalen til HOBBYSTRADA. Bruker samme mottak som «Rapporter» på annonsen. */
function Rapport({ c, lukk }: { c: Conversation; lukk: () => void }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [feil, setFeil] = useState("");
  useEffect(() => {
    const tast = (e: KeyboardEvent) => {
      if (e.key === "Escape") lukk();
    };
    document.addEventListener("keydown", tast);
    return () => document.removeEventListener("keydown", tast);
  }, [lukk]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setFeil("");
    const tekst = `Rapportert fra samtalen med ${c.otherName} (samtale ${c.id}).${details.trim() ? `\n\n${details.trim()}` : ""}`;
    const res = await fetch("/api/reports", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ listing: c.listingSlug, reason, details: tekst }) }).catch(() => null);
    if (!res?.ok) {
      const j = await res?.json().catch(() => null);
      setState("idle");
      setFeil(j?.error ?? "Rapporten ble ikke sendt. Prøv igjen.");
      return;
    }
    setState("sent");
  };
  const felt = "rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="rapport-tittel" onClick={lukk} className="fixed inset-0 z-[300] flex items-end justify-center bg-[rgb(19_21_27/0.5)] sm:items-center sm:p-4">
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-t-2xl bg-white p-5 pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_24px_48px_-16px_rgb(19_21_27/0.35)] sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 id="rapport-tittel" className="font-heading text-lg font-semibold tracking-tight text-slate-950">
            Rapporter
          </h2>
          <button type="button" onClick={lukk} aria-label="Lukk" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100">
            <XIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {state === "sent" ? (
          <>
            <p role="status" className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-slate-800">
              <CircleCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              Takk. Rapporten er sendt til HOBBYSTRADA.
            </p>
            <button type="button" onClick={lukk} className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-knapp text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk">
              Lukk
            </button>
          </>
        ) : (
          <form onSubmit={send} className="mt-2 grid gap-3">
            <p className="text-sm leading-relaxed text-slate-600">
              Rapporten gjelder samtalen med {c.otherName} om «{c.listingTitle}». Den sendes til HOBBYSTRADA, ikke til {c.otherName}.
            </p>
            <label className="grid gap-1.5 text-sm font-medium text-slate-900">
              Hva er galt?
              <select required value={reason} onChange={(e) => setReason(e.target.value)} className={`${felt} h-11 w-full font-normal`}>
                <option value="" disabled>
                  Velg
                </option>
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-900">
              Beskriv hva som har skjedd (valgfritt)
              <textarea rows={4} maxLength={1500} value={details} onChange={(e) => setDetails(e.target.value)} className={`${felt} py-2.5 font-normal`} />
            </label>
            {feil && <p className="text-sm text-destructive">{feil}</p>}
            <button type="submit" disabled={state === "sending"} className="inline-flex h-11 items-center justify-center rounded-full bg-knapp text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-50">
              {state === "sending" ? "Sender …" : "Send rapport"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/** Ferdige forslag til svar. De fyller skrivefeltet, og brukeren sender selv. */
const FORSLAG = {
  buyer: ["Er kortet fortsatt til salgs?", "Kan du sende flere bilder?", "Sender du i posten?"],
  seller: ["Ja, kortet er til salgs.", "Jeg kan sende i posten.", "Jeg sender flere bilder."],
};

export function Chat({ conversation: c, initial }: { conversation: Conversation; initial: ChatMessage[] }) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
  const [offer, setOffer] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const [deciding, setDeciding] = useState<string | null>(null);
  // Frakt: kjøperen fyller inn adressen, selgeren legger inn sendingsnummeret. Begge sendes som vanlige meldinger.
  const [panel, setPanel] = useState<"adresse" | "sporing" | null>(null);
  const [adresse, setAdresse] = useState({ navn: "", gate: "", postnr: "", sted: "" });
  const [sporingNr, setSporingNr] = useState("");
  const [accepted, setAccepted] = useState<number | null>(c.acceptedOffer ?? null);
  const [payLink, setPayLink] = useState<string | null>(c.payLink ?? null);
  // Lest-status: tidspunktet motparten sist åpnet samtalen
  const [otherReadAt, setOtherReadAt] = useState<string | null>(c.otherReadAt ?? null);
  const [solgt, setSolgt] = useState(c.listingStatus === "sold");
  const [merker, setMerker] = useState(false);
  const [rapport, setRapport] = useState(false);
  const skrivefelt = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const last = messages.at(-1)?.createdAt;
  const lastOpenOffer = [...messages].reverse().find((m) => m.offer && !m.offerStatus)?.id;

  const poll = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    const res = await fetch(`/api/chat/${c.id}${last ? `?etter=${encodeURIComponent(last)}` : ""}`, { cache: "no-store" }).catch(() => null);
    const data = res?.ok ? await res.json().catch(() => null) : null;
    if (!data) return;
    const decided: { id: string; status: "accepted" | "declined" }[] = data.decided ?? [];
    setMessages((prev) => {
      const fresh = (data.messages ?? []).filter((m: ChatMessage) => !prev.some((p) => p.id === m.id));
      const all = fresh.length ? [...prev, ...fresh] : prev;
      // Bud som er besvart siden sist får merket sitt (Godtatt / Avslått) uten omlasting
      const changed = decided.some((d) => all.some((m) => m.id === d.id && m.offerStatus !== d.status));
      return changed ? all.map((m) => ({ ...m, offerStatus: decided.find((d) => d.id === m.id)?.status ?? m.offerStatus })) : all;
    });
    if (data.acceptedOffer) setAccepted(data.acceptedOffer);
    if (data.payLink) setPayLink(data.payLink);
    if (data.otherReadAt) setOtherReadAt(data.otherReadAt);
    if (data.listingStatus === "sold") setSolgt(true);
  }, [c.id, last]);

  const latest = useRef(poll);
  useEffect(() => {
    latest.current = poll;
  }, [poll]);

  useEffect(() => {
    const t = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [poll]);

  // Sanntid: når en ny melding lagres i samtalen, hentes den med en gang
  useEffect(
    () =>
      listen(`samtale-${c.id}`, (channel) =>
        channel.on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages", filter: `conversation_id=eq.${c.id}` }, () =>
          latest.current(),
        ),
      ),
    [c.id],
  );

  // Ruller helt ned i siden. Skrivefeltet ligger fast nederst, så «scrollIntoView» på siste melding la den bak feltet.
  const budApent = offer !== null;
  useEffect(() => {
    const side = document.scrollingElement ?? document.documentElement;
    window.scrollTo({ top: side.scrollHeight });
  }, [messages.length, budApent, accepted]);
  useEffect(() => {
    window.dispatchEvent(new Event("hs:unread"));
  }, [messages.length]);

  // Den som har fått budet, svarer på det (selgeren på kjøperens bud, kjøperen på selgerens motbud). Svaret legges inn som melding i samtalen.
  const decide = async (messageId: string, accept: boolean) => {
    if (deciding) return;
    const amount = messages.find((m) => m.id === messageId)?.offer ?? 0;
    const sporsmal =
      c.role === "seller"
        ? `Godta budet? Kjøperen får en lenke for å betale ${formatPrice(amount)} i Vipps. Dere er ikke bundet før kjøperen har betalt.`
        : `Godta budet? Du får en lenke for å betale ${formatPrice(amount)} i Vipps. Dere er ikke bundet før du har betalt.`;
    if (accept && !confirm(sporsmal)) return;
    setDeciding(messageId);
    setError("");
    const res = await fetch(`/api/chat/${c.id}/bud`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messageId, accept }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setDeciding(null);
    if (!res?.ok) {
      setError(data.error ?? "Kunne ikke svare på budet.");
      return;
    }
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, offerStatus: data.status } : m)));
    if (accept) setAccepted(data.amount);
    latest.current();
  };

  // Selgeren merker annonsen som solgt rett fra samtalen
  const merkSolgt = async () => {
    if (merker) return;
    if (!confirm("Merke annonsen som solgt? Den tas ut av markedet. Gjør dette når betalingen er mottatt.")) return;
    setMerker(true);
    setError("");
    const res = await fetch(`/api/chat/${c.id}/solgt`, { method: "POST" }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setMerker(false);
    if (!res?.ok) {
      setError(data.error ?? "Kunne ikke merke annonsen som solgt. Prøv igjen.");
      return;
    }
    setSolgt(true);
  };

  // Kjøperen: når budet blir godtatt, hentes Vipps-lenken fra serveren
  useEffect(() => {
    if (c.role !== "buyer" || payLink) return;
    const hasAccepted = messages.some((m) => m.offerStatus === "accepted");
    if (!hasAccepted) return;
    fetch(`/api/chat/${c.id}/samtale`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.acceptedOffer) setAccepted(d.acceptedOffer);
        if (d?.payLink) setPayLink(d.payLink);
      })
      .catch(() => {});
  }, [messages, c.id, c.role, payLink]);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Velg et bilde.");
      return;
    }
    setError("");
    if (image) URL.revokeObjectURL(image.url);
    setImage({ file, url: URL.createObjectURL(file) });
  };

  const clearImage = () => {
    if (image) URL.revokeObjectURL(image.url);
    setImage(null);
  };

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    // Et bud kan sendes uten egen tekst. Da får meldingen en kort standardtekst, siden serveren krever en melding.
    const body = text.trim() || (offer && !image ? standardBud(Number(offer)) : "");
    if ((!body && !image) || sending) return;
    setSending(true);
    setError("");
    let request: RequestInit;
    if (image) {
      // Bildet gjøres mindre i nettleseren først, så det sendes raskt også på mobil
      const form = new FormData();
      form.append("message", body);
      if (offer) form.append("offer", offer);
      form.append("image", await resizeImage(image.file));
      request = { method: "POST", body: form };
    } else {
      request = { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: body, offer: offer || undefined }) };
    }
    const res = await fetch(`/api/chat/${c.id}`, request).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setSending(false);
    if (!res?.ok) {
      setError(data.error ?? "Meldingen ble ikke sendt. Prøv igjen.");
      return;
    }
    setMessages((prev) => [...prev, data.message]);
    setText("");
    setOffer(null);
    clearImage();
  };

  // Sender en ferdig melding (adresse eller sendingsnummer) uten å gå via skrivefeltet
  const sendFixed = async (body: string) => {
    if (sending) return false;
    setSending(true);
    setError("");
    const res = await fetch(`/api/chat/${c.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: body }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setSending(false);
    if (!res?.ok) {
      setError(data.error ?? "Meldingen ble ikke sendt. Prøv igjen.");
      return false;
    }
    setMessages((prev) => [...prev, data.message]);
    return true;
  };

  const sendAdresse = async (e: React.FormEvent) => {
    e.preventDefault();
    const a = { navn: adresse.navn.trim(), gate: adresse.gate.trim(), postnr: adresse.postnr.trim(), sted: adresse.sted.trim() };
    if (!a.navn || !a.gate || !a.postnr || !a.sted) return;
    if (await sendFixed(`Send pakken til:\n${a.navn}\n${a.gate}\n${a.postnr} ${a.sted}`)) setPanel(null);
  };

  const sendSporing = async (e: React.FormEvent) => {
    e.preventDefault();
    const nr = sporingNr.replace(/\s+/g, "").toUpperCase();
    if (!nr) return;
    if (await sendFixed(`Pakken er sendt. Sendingsnummer: ${nr}`)) {
      setPanel(null);
      setSporingNr("");
    }
  };

  const field = "h-11 rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 outline-none placeholder:text-muted-foreground focus:border-brand";
  // Standardteksten et bud får når brukeren ikke skriver noe selv. Den vises ikke i budkortet.
  const standardBud = (kr: number) => (c.role === "buyer" ? `Jeg byr ${formatPrice(kr)}.` : `Jeg foreslår ${formatPrice(kr)}.`);
  const erStandardBud = (m: ChatMessage) => Boolean(m.offer) && [`Jeg byr ${formatPrice(m.offer!)}.`, `Jeg foreslår ${formatPrice(m.offer!)}.`].includes(m.body);
  const fornavn = c.otherName.split(" ")[0];
  const sisteMin = [...messages].reverse().find((m) => m.mine)?.id;
  const sisteErMin = messages.at(-1)?.mine ?? true;
  // Hvem ga budet som ble godtatt? Styrer overskriften i feltet under. Ukjent (meldingen er slettet fra listen) = slik det var før motbud.
  const godtattErMitt = messages.find((m) => m.offerStatus === "accepted")?.mine;
  const kort = "mx-auto mt-4 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-left";
  const okLinje = "flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700";
  const graKnapp = "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-slate-300 px-5 text-sm font-medium tracking-[-0.01em] text-slate-800 transition hover:bg-slate-50";
  const apneBud = () => {
    setOffer("");
  };

  return (
    <div className="chat-side mx-auto flex max-w-[880px] flex-col bg-white">
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:top-[72px]">
        <Link href="/meldinger" aria-label="Tilbake til meldinger" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100">
          <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
        </Link>
        <ListingThumb image={c.listingImage} title={c.listingTitle} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-950">{c.otherName}</p>
          <Link href={`/annonse/${c.listingSlug}`} className="block truncate text-xs text-slate-500 hover:underline">
            {c.listingTitle}
          </Link>
        </div>
        <ChatMeny c={c} onRapporter={() => setRapport(true)} />
      </div>

      <div className="flex-1 space-y-1.5 px-4 py-5 sm:px-6">
        <p className="mx-auto mb-4 max-w-md rounded-2xl bg-slate-50 px-4 py-3 text-center text-xs leading-relaxed text-slate-600">
          Dere avtaler betaling og frakt direkte. HOBBYSTRADA er ikke part i handelen. Del aldri BankID, passord eller koder.
        </p>
        {messages.map((m, i) => {
          const newDay = i === 0 || day(m.createdAt) !== day(messages[i - 1].createdAt);
          return (
            <div key={m.id}>
              {newDay && (
                <p className="py-3 text-center text-xs font-medium text-slate-500" suppressHydrationWarning>
                  {day(m.createdAt)}
                </p>
              )}
              <div data-mine={m.mine ? "true" : undefined} className="group flex flex-col items-start data-[mine=true]:items-end">
                {m.offer ? (
                  /* Et bud er et eget kort: beløpet stort, status under, og svarknappene hos den som har fått budet */
                  <div className="w-[min(320px,88%)] rounded-xl border border-slate-200 bg-white p-4 text-slate-900">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      <TagIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      {m.mine ? "Ditt bud" : `Bud fra ${fornavn}`}
                    </p>
                    <p className="pris-tall mt-1.5 font-heading text-[28px] font-semibold leading-none tracking-tight text-slate-950">{formatPrice(m.offer)}</p>
                    {m.offerStatus === "accepted" ? (
                      <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CircleCheckIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        Godtatt
                      </p>
                    ) : m.offerStatus === "declined" ? (
                      <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <XIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        Avslått
                      </p>
                    ) : !accepted && m.id === lastOpenOffer ? (
                      <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        Venter på svar
                      </p>
                    ) : (
                      <p className="mt-2.5 text-xs font-medium text-slate-600">Erstattet av nytt bud</p>
                    )}
                    {m.image && (
                      <button type="button" onClick={() => setZoom(m.image)} className="mt-3 block overflow-hidden rounded-lg" aria-label="Vis bildet større">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.image} alt="Bilde i meldingen" className="max-h-72 w-auto max-w-full object-cover" loading="lazy" />
                      </button>
                    )}
                    {m.body && !erStandardBud(m) && (
                      <div className="mt-3 border-t border-slate-100 pt-3 text-[15px] leading-relaxed">
                        <Body text={m.body} />
                      </div>
                    )}
                    {/* Bare det siste ubesvarte budet kan besvares, og bare av den som har fått det */}
                    {!m.mine && !m.offerStatus && !accepted && !c.noOffers && m.id === lastOpenOffer && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          disabled={deciding !== null}
                          onClick={() => decide(m.id, true)}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-knapp px-4 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-50"
                        >
                          <CheckIcon className="h-4 w-4" aria-hidden="true" />
                          Godta budet
                        </button>
                        <button
                          type="button"
                          disabled={deciding !== null}
                          onClick={() => decide(m.id, false)}
                          className="inline-flex h-10 items-center rounded-full border border-slate-300 px-4 text-sm font-medium tracking-[-0.01em] text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Avslå
                        </button>
                        <button
                          type="button"
                          disabled={deciding !== null}
                          onClick={apneBud}
                          className="inline-flex h-10 items-center rounded-full border border-slate-300 px-4 text-sm font-medium tracking-[-0.01em] text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Gi motbud
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-slate-100 px-4 py-2.5 text-[15px] leading-relaxed text-slate-900 group-data-[mine=true]:rounded-bl-2xl group-data-[mine=true]:rounded-br-md group-data-[mine=true]:bg-knapp group-data-[mine=true]:text-white sm:max-w-[70%]">
                    {m.image && (
                      <button
                        type="button"
                        onClick={() => setZoom(m.image)}
                        className="-mx-2 mb-1 mt-0.5 block overflow-hidden rounded-xl"
                        aria-label="Vis bildet større"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.image} alt="Bilde i meldingen" className="max-h-72 w-auto max-w-full object-cover" loading="lazy" />
                      </button>
                    )}
                    {m.body && <Body text={m.body} />}
                  </div>
                )}
                <span className="mt-0.5 flex items-center gap-1 px-1 text-[11px] text-slate-500" suppressHydrationWarning>
                  {time(m.createdAt)}
                  {/* Status står bare under den siste meldingen du har sendt */}
                  {m.id === sisteMin &&
                    (otherReadAt && new Date(otherReadAt) >= new Date(m.createdAt) ? (
                      <span className="flex items-center gap-0.5">
                        · <CheckCheckIcon className="h-3 w-3" aria-hidden="true" /> Lest
                      </span>
                    ) : (
                      <span className="flex items-center gap-0.5">
                        · <CheckIcon className="h-3 w-3" aria-hidden="true" /> Sendt
                      </span>
                    ))}
                </span>
              </div>
            </div>
          );
        })}
        {accepted && c.role === "buyer" && (
          <section aria-label="Godtatt bud" className={kort}>
            <p className={okLinje}>
              <CircleCheckIcon className="h-4 w-4" aria-hidden="true" />
              {godtattErMitt === false ? `Du har godtatt budet på ${formatPrice(accepted)}` : `Budet ditt på ${formatPrice(accepted)} er godtatt`}
            </p>
            <p className="pris-tall mt-2 font-heading text-[34px] font-semibold leading-none tracking-tight text-slate-950">{formatPrice(accepted)}</p>
            {payLink ? (
              <a
                href={payLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-knapp px-6 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk"
              >
                Åpne Vipps og betal selgeren
              </a>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-slate-800">Selgeren har ikke registrert Vipps-nummer ennå. Avtal betalingen i chatten.</p>
            )}
            <p className="mt-2.5 text-[13px] font-medium text-slate-800">Sjekk at navnet i Vipps er {c.otherName}.</p>
            <p className="mt-4 border-t border-slate-200 pt-4 text-[13px] leading-relaxed text-slate-600">
              Avtalt pris: {formatPrice(accepted)}. Spør selgeren om kortet fortsatt er ledig før du betaler. Lenken åpner Vipps med selgeren valgt – skriv inn
              beløpet selv. Dette er en privat betaling direkte til selgeren. Vipps’ kjøpsbeskyttelse gjelder ikke, og HOBBYSTRADA er ikke part i handelen.
              Avtal frakt her i chatten.
            </p>
            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="text-sm font-semibold text-slate-950">Frakt</p>
              {panel === "adresse" ? (
                <form onSubmit={sendAdresse} className="mt-2 space-y-2">
                  <input value={adresse.navn} onChange={(e) => setAdresse({ ...adresse, navn: e.target.value })} placeholder="Navn" autoComplete="name" className={`${field} w-full`} required />
                  <input value={adresse.gate} onChange={(e) => setAdresse({ ...adresse, gate: e.target.value })} placeholder="Gateadresse" autoComplete="street-address" className={`${field} w-full`} required />
                  <div className="flex gap-2">
                    <input value={adresse.postnr} onChange={(e) => setAdresse({ ...adresse, postnr: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="Postnr." inputMode="numeric" autoComplete="postal-code" className={`${field} w-28 shrink-0`} required />
                    <input value={adresse.sted} onChange={(e) => setAdresse({ ...adresse, sted: e.target.value })} placeholder="Poststed" autoComplete="address-level2" className={`${field} min-w-0 flex-1`} required />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button type="submit" disabled={sending} className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-knapp text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-50">
                      Send adressen
                    </button>
                    <button type="button" onClick={() => setPanel(null)} className={graKnapp}>
                      Avbryt
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">Adressen sendes som en melding til selgeren, og bare dere to ser den.</p>
                </form>
              ) : (
                <>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-600">Send adressen din, så selgeren vet hvor pakken skal.</p>
                  <button type="button" onClick={() => setPanel("adresse")} className={`${graKnapp} mt-3`}>
                    <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                    Send adressen min
                  </button>
                </>
              )}
            </div>
          </section>
        )}
        {accepted && c.role === "seller" && (
          <section aria-label="Godtatt bud" className={kort}>
            <p className={okLinje}>
              <CircleCheckIcon className="h-4 w-4" aria-hidden="true" />
              {godtattErMitt ? `Budet ditt på ${formatPrice(accepted)} er godtatt` : `Du har godtatt budet på ${formatPrice(accepted)}`}
            </p>
            <p className="pris-tall mt-2 font-heading text-[34px] font-semibold leading-none tracking-tight text-slate-950">{formatPrice(accepted)}</p>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
              Kjøperen betaler deg direkte med Vipps. Merk annonsen som solgt under Min side når betalingen er mottatt.
            </p>
            {solgt ? (
              <p role="status" className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
                <CheckIcon className="h-4 w-4" aria-hidden="true" />
                Annonsen er merket som solgt
              </p>
            ) : (
              c.canMarkSold && (
                <button
                  type="button"
                  onClick={merkSolgt}
                  disabled={merker}
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-knapp px-6 text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-50"
                >
                  <CheckIcon className="h-4 w-4" aria-hidden="true" />
                  Merk som solgt
                </button>
              )
            )}
            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="text-sm font-semibold text-slate-950">Frakt</p>
              {panel === "sporing" ? (
                <form onSubmit={sendSporing} className="mt-2 space-y-2">
                  <input value={sporingNr} onChange={(e) => setSporingNr(e.target.value)} placeholder="Sendingsnummer fra Posten" autoComplete="off" className={`${field} w-full`} required />
                  <div className="flex gap-2 pt-1">
                    <button type="submit" disabled={sending} className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-knapp text-sm font-medium tracking-[-0.01em] text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-50">
                      Send til kjøperen
                    </button>
                    <button type="button" onClick={() => setPanel(null)} className={graKnapp}>
                      Avbryt
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">Nummeret blir en sporingslenke i chatten, så kjøperen kan følge pakken.</p>
                </form>
              ) : (
                <>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-600">Be kjøperen sende adressen, kjøp frakt hos Posten, og legg inn sendingsnummeret her.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={POSTEN_SEND} target="_blank" rel="noopener noreferrer" className={graKnapp}>
                      <PackageIcon className="h-4 w-4" aria-hidden="true" />
                      Send pakke med Posten
                    </a>
                    <button type="button" onClick={() => setPanel("sporing")} className={graKnapp}>
                      Legg inn sendingsnummer
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        )}
        <div ref={end} />
      </div>

      <form onSubmit={send} className="sticky bottom-0 border-t border-slate-200 bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:px-6">
        {error && <p className="mb-2 text-sm text-destructive">{error}</p>}
        {/* Forslag til svar når det er din tur og feltet er tomt */}
        {!text && offer === null && !image && !accepted && !sisteErMin && (
          <div className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0" aria-label="Forslag til svar">
            {FORSLAG[c.role].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setText(f);
                  skrivefelt.current?.focus();
                }}
                className="h-9 shrink-0 rounded-full border border-slate-300 px-3.5 text-[13px] font-medium tracking-[-0.01em] text-slate-800 transition hover:bg-slate-50"
              >
                {f}
              </button>
            ))}
          </div>
        )}
        {image && (
          <div className="relative mb-2 inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt="Bildet du sender" className="h-24 w-auto rounded-xl object-cover ring-1 ring-slate-200" />
            <button
              type="button"
              onClick={clearImage}
              aria-label="Fjern bildet"
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-knapp text-pa-knapp shadow"
            >
              <XIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
        {offer !== null && (
          <div className="mb-2">
            {/* Feltet og «kr» har egen ramme, så «kr» midtstilles i feltet og ikke i feltet pluss hjelpeteksten */}
            <div className="relative">
            <input
              autoFocus
              inputMode="numeric"
              maxLength={9}
              value={offer}
              onChange={(e) => setOffer(e.target.value.replace(/\D/g, ""))}
              aria-label="Ditt bud i kroner"
              placeholder="Ditt bud"
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 pr-12 font-mono-data text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono-data text-xs text-slate-500">kr</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              {c.role === "buyer" ? "Budet er et uforpliktende prisforslag. Dere er ikke bundet før du har betalt." : "Budet er et uforpliktende prisforslag. Dere er ikke bundet før kjøperen har betalt."}
            </p>
          </div>
        )}
        <div className="flex items-end gap-2">
          {!c.noOffers && !accepted && (
            <button
              type="button"
              onClick={() => setOffer(offer === null ? "" : null)}
              aria-pressed={offer !== null}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 px-3.5 text-sm font-medium tracking-[-0.01em] text-slate-700 transition hover:bg-slate-50 aria-pressed:border-knapp aria-pressed:bg-knapp aria-pressed:text-primary-foreground"
            >
              <TagIcon className="h-4 w-4" aria-hidden="true" />
              Bud
            </button>
          )}
          <input ref={picker} type="file" accept="image/*" onChange={pick} className="hidden" />
          <button
            type="button"
            onClick={() => picker.current?.click()}
            aria-label="Legg ved bilde"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:bg-slate-50"
          >
            <ImageIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          <textarea
            ref={skrivefelt}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer: fine)").matches) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder={image ? "Melding (valgfritt)" : offer !== null ? "Melding (valgfritt)" : "Skriv en melding"}
            aria-label="Melding"
            className="max-h-40 min-h-11 flex-1 resize-none rounded-2xl border border-slate-200 px-4 py-2.5 text-[15px] outline-none [field-sizing:content] focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
          <button
            type="submit"
            disabled={sending || (!text.trim() && !image && !offer)}
            aria-label="Send"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-knapp text-pa-knapp transition hover:bg-knapp-hover active:bg-knapp-trykk disabled:opacity-40"
          >
            <SendIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {rapport && <Rapport c={c} lukk={() => setRapport(false)} />}
      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bilde"
          onClick={() => setZoom(null)}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-[rgb(19_21_27/0.9)] p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt="Bilde i meldingen" className="max-h-full max-w-full rounded-lg object-contain" />
          <button
            type="button"
            onClick={() => setZoom(null)}
            aria-label="Lukk"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
          >
            <XIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
