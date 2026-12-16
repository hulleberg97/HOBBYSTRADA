"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-[8px] bg-knapp px-4 py-2 text-sm font-medium tracking-[-0.01em] text-pa-knapp hover:bg-knapp-hover active:bg-knapp-trykk">
      Skriv ut eller lagre som PDF
    </button>
  );
}
