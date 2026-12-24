"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-bold text-white print:hidden">
      🖨️ Print / PDF save karo
    </button>
  );
}
