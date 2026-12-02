"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

const EDGE_LAYERS = 12;

/**
 * A phone, cropped at the bottom of its stage, that floats and sways in 3D so its metal edge
 * catches the light. The screen is a flat export of the real design; only the device moves.
 *
 * The first time the stage scrolls into view, a soft light runs once around the phone's rim and
 * the body brightens as it passes ("welcome"). Everything else is a CSS loop (see "Rotating
 * phone" in globals.css), and all of it stops for people who prefer reduced motion.
 *
 * `fill` sizes the stage to its parent (for a cover slide) instead of its own aspect ratio.
 */
export function RotatingPhone({
  src,
  alt,
  width,
  height,
  fill = false,
  priority = false,
  screen,
  above,
  onEnter,
  zoomed = false,
  className = "",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  fill?: boolean;
  priority?: boolean;
  /** Layers drawn on the screen, over the image (clipped to the glass). */
  screen?: React.ReactNode;
  /** Layers floating just above the glass and free to leave it, like a hand. */
  above?: React.ReactNode;
  /** Called once, when the stage is first fully in view (same moment as the light sweep). */
  onEnter?: () => void;
  /** Ease the phone back so the whole device shows. */
  zoomed?: boolean;
  className?: string;
}) {
  // Device height in Figma units (745 wide, 30.4 bezel each side). A part-screen export still
  // gets a tall body so the stage crops it; a full-screen export shows the whole phone.
  const deviceH = Math.max(1380, Math.round(685 * (height / width) + 61));
  const ref = useRef<HTMLDivElement>(null);
  const enter = useRef(onEnter);
  useEffect(() => {
    enter.current = onEnter;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        // Start only once the stage is fully on screen (or fills the screen, if it is taller)
        const need = Math.min(0.97, (window.innerHeight * 0.97) / entry.boundingClientRect.height);
        if (!entry.isIntersecting || entry.intersectionRatio < need) return;
        el.dataset.welcome = "play";
        io.disconnect();
        enter.current?.();
      },
      { threshold: Array.from({ length: 21 }, (_, i) => 0.5 + i * 0.025) },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`phone-stage ${fill ? "phone-stage--fill" : ""} ${zoomed ? "phone-stage--zoomed" : ""} ${className}`} style={{ "--ph": deviceH } as React.CSSProperties}>
      <div className="phone-rig">
        <div className="phone-float">
          <div className="phone">
            {/* Stacked rims behind the face give the body real thickness when it turns */}
            {Array.from({ length: EDGE_LAYERS }, (_, i) => (
              <span key={i} aria-hidden className="phone-edge" style={{ "--i": i + 1 } as React.CSSProperties} />
            ))}
            <span aria-hidden className="phone-btn phone-btn--action" />
            <span aria-hidden className="phone-btn phone-btn--vol-up" />
            <span aria-hidden className="phone-btn phone-btn--vol-down" />
            <span aria-hidden className="phone-btn phone-btn--side" />
            <span aria-hidden className="phone-halo" />
            <div className="phone-face">
              <div className="phone-screen">
                <Image
                  src={src}
                  alt={alt}
                  width={width}
                  height={height}
                  preload={priority}
                  sizes="(min-width: 768px) 36vw, 70vw"
                  className="block h-auto w-full"
                />
                {screen}
                <span aria-hidden className="phone-island" />
                <span aria-hidden className="phone-glare" />
              </div>
              <span aria-hidden className="phone-rim" />
            </div>
            {above && <div className="phone-above">{above}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
