"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { WipeImage } from "@/components/motion/wipe-image";
import { PanImage } from "./pan-image";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** How long a still slide stays up before autoplay moves on. */
const DWELL = 4200;

/**
 * First-fold cover for a case page. One image renders as a plain cover; several become a
 * horizontal snap scroller with arrows, a counter and a progress line (same look as the work carousel).
 * Slides are 16:10. The first image (the 2:1 cover) fills the slide; the rest are shown whole,
 * never cropped. `lead` puts a custom slide (like the animated phone) in front of the images, and
 * `extra` slides (like the animated flow board) come right after it.
 */

export function CoverScroller({
  images,
  title,
  lead,
  extra = [],
  whole = false,
  autoplay = false,
  pan,
}: {
  images: string[];
  title: string;
  lead?: React.ReactNode;
  extra?: React.ReactNode[];
  /** Show every image whole (none cropped) at high quality, for finished compositions */
  whole?: boolean;
  /** Move through the slides by itself while the carousel is on screen (loops; pauses on hover) */
  autoplay?: boolean;
  /** A very wide image in `images` to show at full height, panning across it, instead of shrunk to fit */
  pan?: { src: string; width: number; height: number; srcSet?: string };
}) {
  const track = useRef<HTMLUListElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [hover, setHover] = useState(false);
  const reduced = useReducedMotion();
  const before = (lead ? 1 : 0) + extra.length;
  const count = images.length + before;
  const panIndex = pan ? images.indexOf(pan.src) + before : -1;
  const play = autoplay && !reduced && inView;

  useEffect(() => {
    const el = root.current;
    if (!autoplay || !el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay]);

  const show = (n: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: n * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };

  // Still slides advance on a timer; the panning slide advances when its pan ends.
  useEffect(() => {
    if (!play || hover || active === panIndex) return;
    const id = window.setTimeout(() => show((active + 1) % count), DWELL);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, hover, active, panIndex, count]);
  if (count < 2) {
    // A lone custom slide (like a prototype in a phone) gets the same 16:10 frame as a scroller slide
    if (lead && images.length === 0) {
      return <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-surface">{lead}</div>;
    }
    return <WipeImage src={images[0]} alt={`${title}: key screens`} preload className="aspect-[16/10] md:aspect-[16/8]" sizes="100vw" />;
  }

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  const go = (dir: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    show(Math.max(0, Math.min(count - 1, active + dir)));
  };

  const pad = (n: number) => String(n).padStart(2, "0");
  const slide = "relative aspect-[16/10] w-full shrink-0 snap-start overflow-hidden bg-surface";

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} screens`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <ul
        ref={track}
        onScroll={onScroll}
        className="cover-track flex overflow-x-auto rounded-[4px]"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
          if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
        }}
      >
        {lead && (
          <li className={slide} aria-roledescription="slide" aria-label={`1 of ${count}`}>
            {lead}
          </li>
        )}
        {extra.map((node, i) => (
          <li key={i} className={slide} aria-roledescription="slide" aria-label={`${i + 1 + (lead ? 1 : 0)} of ${count}`}>
            {node}
          </li>
        ))}
        {images.map((src, i) => {
          const n = i + 1 + before;
          return (
            <li key={src} className={slide} aria-roledescription="slide" aria-label={`${n} of ${count}`}>
              {pan?.src === src ? (
                <PanImage
                  src={src}
                  alt={`${title}: key screens, ${n} of ${count}`}
                  width={pan.width}
                  height={pan.height}
                  active={play && active === n - 1}
                  reduced={reduced}
                  srcSet={pan.srcSet}
                  onDone={() => show((n) % count)}
                />
              ) : (
                <Image src={src} alt={`${title}: key screens, ${n} of ${count}`} fill sizes="100vw" preload={n === 1} quality={whole ? 92 : undefined} className={i === 0 && !whole ? "object-cover" : "object-contain"} />
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex items-center gap-4">
        <div aria-hidden className="relative h-px flex-1 bg-line">
          <span
            className="absolute inset-y-0 left-0 bg-text transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
            style={{ width: `${((active + 1) / count) * 100}%` }}
          />
        </div>
        <span className="t-label tabular-nums" aria-live="polite">
          <span className="text-text">{pad(active + 1)}</span> / {pad(count)}
        </span>
        <div className="flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => go(dir)}
              disabled={dir < 0 ? active === 0 : active === count - 1}
              aria-label={dir < 0 ? "Previous image" : "Next image"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-muted hover:text-text active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            >
              <span aria-hidden>{dir < 0 ? "←" : "→"}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
