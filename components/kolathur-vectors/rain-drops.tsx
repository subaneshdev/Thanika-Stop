import { cn } from "@/lib/utils";

/** Animated monsoon rain overlay (CSS only, off under reduced motion). */
export function RainDrops({ className, density = 24 }: { className?: string; density?: number }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {Array.from({ length: density }, (_, i) => (
        <span
          key={i}
          className="absolute block h-4 w-[2px] rounded-full bg-lake-blue/60 motion-safe:animate-rain"
          style={{
            left: `${(i * 37) % 100}%`,
            top: `${(i * 53) % 90}%`,
            animationDelay: `${(i % 7) * 0.13}s`,
            animationDuration: `${0.7 + (i % 5) * 0.12}s`,
          }}
        />
      ))}
    </div>
  );
}
