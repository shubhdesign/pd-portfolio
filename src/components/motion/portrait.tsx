"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Hero background portrait. Shows straight away (no entrance motion) under a shade so the type
 * reads first. While the pointer is over the photo itself, it switches to full colour: the
 * `colorSrc` original fades in if one is given, otherwise the photo just loses its grayscale.
 *
 * The photo sits under the hero copy and ignores pointer events, so hover is worked out from
 * the pointer position against the photo's own box rather than with :hover.
 */
export function Portrait({
  src,
  colorSrc,
  alt,
  children,
}: {
  src: string;
  colorSrc?: string;
  alt: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !hero) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      el.dataset.hover = String(inside);
    };
    const onLeave = () => (el.dataset.hover = "false");
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const sizes = "(min-width: 1024px) 50vw, 100vw";
  return (
    <div ref={ref} className="portrait pointer-events-none">
      <div className="portrait-inner">
        <Image src={src} alt={alt} fill preload sizes={sizes} className="object-cover" />
        {colorSrc && <Image src={colorSrc} alt="" aria-hidden fill sizes={sizes} className="portrait-color object-cover" />}
      </div>
      <div className="portrait-dim" aria-hidden />
      <div className="portrait-shade" aria-hidden />
      {children}
    </div>
  );
}
