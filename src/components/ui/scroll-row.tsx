"use client";
import { useEffect, useRef } from "react";

/**
 * A single row that scrolls sideways when it overflows: trackpad, touch, or click-and-drag with a
 * mouse. No arrows or scrollbar; the edges fade out only where there is more to see.
 */
export function ScrollRow({ children, className = "", label }: { children: React.ReactNode; className?: string; label?: string }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      el.dataset.start = String(el.scrollLeft > 2);
      el.dataset.end = String(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);

    // Click-and-drag for mouse users without a trackpad.
    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || el.scrollWidth <= el.clientWidth) return;
      dragging = true;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      el.setPointerCapture(e.pointerId);
      el.dataset.dragging = "true";
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) el.scrollLeft = startScroll - (e.clientX - startX);
    };
    const onUp = () => {
      dragging = false;
      el.dataset.dragging = "false";
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <ul ref={ref} aria-label={label} className={`scroll-row flex gap-2 overflow-x-auto ${className}`}>
      {children}
    </ul>
  );
}
