"use client";

import { useEffect } from "react";

/**
 * Scroll motion for the hero, loaded after first paint so it never blocks LCP:
 * the hero pins for ~120vh, layers parallax at different depths and the sun-disc
 * sinks and widens into the red band of the next section. Off under reduced motion.
 */
export function HeroMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Phones keep native scrolling with no pin: cheaper, and it keeps the first paint stable.
    if (!matchMedia("(min-width: 768px)").matches) return;
    let cleanup = () => {};
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "+=120%",
            scrub: 0.6,
            pin: true,
            pinSpacer: "#hero-pin",
          },
        });
        gsap.utils.toArray<HTMLElement>("#hero [data-depth]").forEach((el) => {
          const d = Number(el.dataset.depth ?? 0);
          tl.to(el, { yPercent: -d * 40, ease: "none" }, 0);
        });
        tl.to("#hero .hero-sun", { top: "120%", scale: 3.2, ease: "none" }, 0);
        tl.to("#hero .hero-content", { opacity: 0, y: -60, ease: "none" }, 0);
      });
      cleanup = () => ctx.revert();
    };
    // Wait for the once-per-session intro to finish before wiring scroll effects.
    const delay = document.documentElement.dataset.intro ? 3300 : 0;
    const id = window.setTimeout(
      () => ("requestIdleCallback" in window ? requestIdleCallback(() => void start()) : start()),
      delay,
    );

    // Lenis smooth scroll on desktop only (native scroll on touch devices)
    let lenisStop = () => {};
    if (matchMedia("(pointer: fine)").matches) {
      import("lenis").then(({ default: Lenis }) => {
        const lenis = new Lenis({ lerp: 0.12 });
        let raf = 0;
        const loop = (t: number) => {
          lenis.raf(t);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        lenisStop = () => {
          cancelAnimationFrame(raf);
          lenis.destroy();
        };
      });
    }
    return () => {
      clearTimeout(id);
      cleanup();
      lenisStop();
    };
  }, []);
  return null;
}
