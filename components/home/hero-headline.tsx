"use client";

import { useMemo } from "react";

/** Headline split by grapheme clusters (never by code point) for the mask reveal. */
export function HeroHeadline({ id, text }: { id: string; text: string }) {
  // Words stay unbroken; each word is split into grapheme clusters for the reveal.
  const words = useMemo(() => {
    const split = (w: string) => {
      try {
        const seg = new Intl.Segmenter("ta", { granularity: "grapheme" });
        return Array.from(seg.segment(w), (s) => s.segment);
      } catch {
        return [w];
      }
    };
    return text.split(/\s+/).filter(Boolean).map(split);
  }, [text]);
  return (
    <h1
      id={id}
      aria-label={text}
      className="mt-2 text-[clamp(52px,11vw,190px)] leading-[1.05] font-extrabold"
      style={{ fontFamily: "var(--font-display-ta)", fontWeight: 800, textTransform: "none" }}
    >
      {words.map((graphemes, w) => {
        const offset = words.slice(0, w).reduce((n, x) => n + x.length, 0);
        return (
          <span
            key={w}
            aria-hidden
            className="mr-[0.25em] inline-block whitespace-nowrap last:mr-0"
          >
            {graphemes.map((g, i) => (
              <span
                key={i}
                className="hero-grapheme inline-block"
                style={{ ["--i" as string]: offset + i }}
              >
                {g}
              </span>
            ))}
          </span>
        );
      })}
    </h1>
  );
}
