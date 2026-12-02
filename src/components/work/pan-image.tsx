"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * A very wide image (like a full flow of screens) shown at a readable size: it fills the slide's
 * height, zoomed in slightly to trim empty margins, and slowly pans from the first screen to the
 * last while its slide is active. Hovering pauses the pan. `onDone` fires when the pan ends.
 *
 * For people who prefer reduced motion it is simply shown whole.
 */
export function PanImage({
  src,
  alt,
  width,
  height,
  active,
  reduced,
  zoom = 1.2,
  srcSet,
  onDone,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  active: boolean;
  reduced: boolean;
  zoom?: number;
  /** Pre-sized files ("a.webp 4000w, b.webp 9000w"). The pan needs more pixels than the image optimiser
   *  makes (it stops at 3,840 px wide), so very wide images bring their own sizes and load directly. */
  srcSet?: string;
  onDone?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const b = box.current;
    const s = strip.current;
    if (!b || !s || reduced) return;
    if (!active) {
      s.getAnimations().forEach((a) => a.cancel());
      return;
    }
    const h = b.clientHeight * zoom;
    const w = (h * width) / height;
    const travel = Math.max(0, w - b.clientWidth);
    // About 110px a second, so every screen gets a moment, within 9 to 20 seconds
    const duration = Math.min(20000, Math.max(9000, (travel / 110) * 1000));
    const anim = s.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${-travel}px)` }],
      { duration, delay: 900, endDelay: 1400, easing: "cubic-bezier(.45,0,.25,1)", fill: "forwards" },
    );
    anim.onfinish = () => done.current?.();
    const pause = () => anim.pause();
    const play = () => anim.playState === "paused" && anim.play();
    b.addEventListener("pointerenter", pause);
    b.addEventListener("pointerleave", play);
    return () => {
      b.removeEventListener("pointerenter", pause);
      b.removeEventListener("pointerleave", play);
      anim.cancel();
    };
  }, [active, reduced, zoom, width, height]);

  if (reduced) {
    return <Image src={src} alt={alt} fill sizes="100vw" quality={92} className="object-contain" />;
  }

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      <div ref={strip} className="absolute left-0 top-1/2 h-full will-change-transform">
        {srcSet ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            srcSet={srcSet}
            // Shown at ~1.2 x the slide height across the full flow: about 2.4 x the viewport width
            sizes="240vw"
            alt={alt}
            width={width}
            height={height}
            decoding="async"
            className="block w-auto max-w-none"
            style={{ height: `${zoom * 100}%`, transform: "translateY(-50%)" }}
          />
        ) : (
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="300vw"
            quality={92}
            className="block w-auto max-w-none"
            style={{ height: `${zoom * 100}%`, transform: "translateY(-50%)" }}
          />
        )}
      </div>
    </div>
  );
}
