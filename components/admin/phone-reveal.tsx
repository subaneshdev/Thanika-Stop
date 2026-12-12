"use client";

import { MessageCircle, Phone } from "lucide-react";
import { useState, useTransition } from "react";
import { revealPhoneAction } from "@/lib/admin/grievance-actions";

/** Mobile number stays masked until staff choose to reveal it; each reveal is audited. */
export function PhoneReveal({ grievanceId }: { grievanceId: string }) {
  const [phone, setPhone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!phone)
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="font-mono">+91 ••••• •••••</span>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await revealPhoneAction(grievanceId);
              if (r.phone) setPhone(r.phone);
              else setError(r.error ?? "No number on file.");
            })
          }
          className="rounded-full border-2 border-ink px-3 py-0.5 text-xs font-bold hover:bg-yellow-soft"
        >
          {pending ? "…" : "Reveal (logged)"}
        </button>
        {error && <span className="text-xs text-tvk-red">{error}</span>}
      </span>
    );

  const e164 = `+${phone}`;
  const pretty = phone.replace(/^91(\d{5})(\d{5})$/, "+91 $1 $2");
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="font-mono font-semibold">{pretty}</span>
      <a
        href={`tel:${e164}`}
        className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white"
      >
        <Phone aria-hidden className="size-3.5" /> Call
      </a>
      <a
        href={`https://wa.me/${phone}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-full bg-leaf-green px-3 py-1 text-xs font-bold text-white"
      >
        <MessageCircle aria-hidden className="size-3.5" /> WhatsApp
      </a>
    </span>
  );
}
