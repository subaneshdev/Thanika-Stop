"use client";

import { useEffect, useRef, useState } from "react";
import { Bus } from "@/components/kolathur-vectors";
import { cn } from "@/lib/utils";

/** "How it works": a dotted route draws itself, the bus drives along, and 4 stops light up. */
export function RouteJourney({ stops }: { stops: { title: string; body: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setOn(true);
    const io = new IntersectionObserver(
      ([e]) => e?.isIntersecting && (setOn(true), io.disconnect()),
      {
        threshold: 0.35,
      },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("route-journey relative", on && "is-on")}>
      <div aria-hidden className="absolute top-[34px] right-[12%] left-[12%] hidden h-2 md:block">
        <div className="route-line h-2 w-full opacity-30" />
        <div className="route-fill absolute inset-y-0 left-0 rounded-full bg-tvk-red" />
        <div className="route-bus absolute -top-8 -ml-7">
          <Bus className="h-10 w-14" />
        </div>
      </div>
      <ol className="relative grid gap-8 md:grid-cols-4">
        {stops.map((s, i) => (
          <li
            key={s.title}
            className="route-stop flex gap-4 md:flex-col md:items-center md:text-center"
            style={{ ["--i" as string]: i }}
          >
            <span className="route-dot relative z-10 flex size-[68px] shrink-0 items-center justify-center rounded-full border-4 border-ink bg-white font-mono text-2xl font-bold">
              {i + 1}
            </span>
            <div>
              <h3 className="font-display text-2xl text-white">{s.title}</h3>
              <p className="mt-1 text-white/80">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <style>{`
        .route-fill{width:0;transition:width 2.2s cubic-bezier(.6,0,.2,1)}
        .route-bus{left:0;transition:left 2.2s cubic-bezier(.6,0,.2,1)}
        .is-on .route-fill{width:100%}
        .is-on .route-bus{left:100%}
        .route-dot{transition:background-color .3s ease;transition-delay:calc(var(--i)*.55s)}
        .is-on .route-dot{background:var(--tvk-yellow)}
        @media (prefers-reduced-motion: reduce){.route-fill,.route-bus,.route-dot{transition:none}}
      `}</style>
    </div>
  );
}
