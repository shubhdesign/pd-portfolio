"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Extra scroll distance the cover stays pinned for, as a share of the viewport height. */
const HOLD = 0.6;

/**
 * Gives a case page's cover (the first animation or image) the reader's full attention:
 *
 *  - Focus: the first time the reader scrolls down into it, the page eases the cover fully into
 *    view, centred under the nav, so its animation starts (it waits until it is fully visible).
 *  - Hold: the cover is sticky for a while, so scrolling on keeps it in place for HOLD of a
 *    screen before the page carries on. The reader can still scroll either way at any time; a
 *    wheel or touch during the focus ease simply takes over from it.
 *
 * Nothing moves by itself for people who prefer reduced motion (the hold stays, it is just scroll).
 */
export function CoverFocus({ children, hold = true }: { children: React.ReactNode; /** false: no auto-focus and no pin, the cover scrolls like normal content */ hold?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Where the pinned cover sits: centred in the space under the nav (or just under it if it can't fit)
  useEffect(() => {
    const w = wrap.current;
    const el = pin.current;
    if (!w || !el || !hold) return;
    const place = () => {
      const nav = document.querySelector("header")?.getBoundingClientRect().height ?? 64;
      const room = window.innerHeight - nav;
      const top = Math.round(nav + Math.max(12, (room - el.offsetHeight) / 2));
      w.style.setProperty("--pin-top", `${top}px`);
      w.style.setProperty("--pin-hold", `${Math.round(window.innerHeight * HOLD)}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [hold]);

  // Focus once, on the way down
  useEffect(() => {
    if (reduced || !hold) return;
    const w = wrap.current;
    const el = pin.current;
    if (!w || !el) return;
    let lastY = window.scrollY;
    let done = false;

    const onScroll = () => {
      const y = window.scrollY;
      const down = y > lastY;
      lastY = y;
      if (done || !down) return;
      const r = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(w).getPropertyValue("--pin-top")) || 0;
      // Already in place (or past it): nothing to do
      if (r.top <= top + 2) {
        done = true;
        return;
      }
      // Once a good part of it is on screen, carry it the rest of the way
      if (r.top < window.innerHeight * 0.62) {
        done = true;
        window.scrollTo({ top: y + r.top - top, behavior: "smooth" });
      }
    };
    // (A wheel or touch during the smooth scroll interrupts it natively, so the reader stays in charge.)
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduced, hold]);

  return (
    <div ref={wrap} className="cover-focus shell">
      <div ref={pin} className={hold ? "cover-focus-pin" : undefined}>
        {children}
      </div>
      {hold && <div aria-hidden className="cover-focus-hold" />}
    </div>
  );
}
