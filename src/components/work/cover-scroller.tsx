"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { WipeImage } from "@/components/motion/wipe-image";

/**
 * First-fold cover for a case page. One image renders as a plain cover; several become a
 * horizontal snap scroller with arrows, a counter and a progress line (same look as the work carousel).
 * Slides are 16:10. The first image (the 2:1 cover) fills the slide; the rest are shown whole,
 * never cropped. `lead` puts a custom slide (like the animated phone) in front of the images, and
 * `boards` (wide Figma boards, shown whole and framed on the slide) come right after it.
 */
export type CoverBoard = { src: string; width: number; height: number; alt: string };

export function CoverScroller({
  images,
  title,
  lead,
  boards = [],
}: {
  images: string[];
  title: string;
  lead?: React.ReactNode;
  boards?: CoverBoard[];
}) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const before = (lead ? 1 : 0) + boards.length;
  const count = images.length + before;
  if (count < 2) {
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
    const next = Math.max(0, Math.min(count - 1, active + dir));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  const pad = (n: number) => String(n).padStart(2, "0");
  const slide = "relative aspect-[16/10] w-full shrink-0 snap-start overflow-hidden bg-surface";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={`${title} screens`}>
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
        {boards.map((b, i) => (
          <li key={b.src} className={`${slide} cover-board`} aria-roledescription="slide" aria-label={`${i + 1 + (lead ? 1 : 0)} of ${count}`}>
            <span className="cover-board-frame" style={{ aspectRatio: `${b.width} / ${b.height}` }}>
              <Image src={b.src} alt={b.alt} fill quality={92} sizes="(min-width: 1408px) 1320px, 94vw" className="object-cover" />
            </span>
          </li>
        ))}
        {images.map((src, i) => {
          const n = i + 1 + before;
          return (
            <li key={src} className={slide} aria-roledescription="slide" aria-label={`${n} of ${count}`}>
              <Image src={src} alt={`${title}: key screens, ${n} of ${count}`} fill sizes="100vw" preload={n === 1} className={i === 0 ? "object-cover" : "object-contain"} />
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
