"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-tvk-red px-5 py-2 font-bold text-white print:hidden"
    >
      Save as PDF / Print
    </button>
  );
}
