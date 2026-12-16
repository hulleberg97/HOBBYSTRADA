"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-full bg-knapp px-4 py-2 text-sm font-semibold text-pa-knapp hover:bg-knapp-hover active:bg-knapp-trykk">
      Skriv ut eller lagre som PDF
    </button>
  );
}
