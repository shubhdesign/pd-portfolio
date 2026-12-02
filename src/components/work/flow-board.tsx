"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * UPI AutoPay screens as an arc carousel (presentation modelled on a Dribbble reference): one phone
 * upright and large in the centre, its neighbours tilted and half out of frame on either side, all
 * riding a big wheel whose hub sits below the slide. Each step the wheel turns one phone to the left,
 * so screens arrive from the right and leave to the left, then hold.
 *
 * - Plays by itself as soon as it's on screen. Moving the pointer over it pauses it at once; it carries
 *   on the moment the pointer leaves. A resting cursor that phones glide under doesn't count.
 * - Each phone's tilt and size come from one value gliding along the wheel (see "arc carousel" in
 *   globals.css), so arriving phones grow and departing ones shrink in perfect step; side phones keep
 *   one size, half cropped either side. Arriving in the centre adds a small overshoot and settle.
 * - As a phone travels to the centre it grows to full size; as it leaves, it shrinks (inner .arc-body
 *   scales about the phone's own centre while the outer element rides the wheel).
 * - Drag, swipe, horizontal scroll, the arrow keys or a click on a side phone move it by hand.
 * - Clicking the phone in the centre opens it full size from the original export (pixel for pixel).
 *
 * - No labels or instructions. Hovering pauses it and the background warms; the centre phone lifts a
 *   touch (it opens full size) and a side phone leans towards the centre (a click brings it in).
 *
 * The phones are the board's own exports from Figma (with their drop shadows), placed by their box.
 */
/**
 * Every screen sits in the same device: the frame from the "UPI App Redirection" phone on the Figma
 * board (frame.png: its body, bezel, buttons and Dynamic Island, with the display cut out), and each
 * screen is that phone's own Screen layer exported on its own (994 x 2208). Units below are Figma
 * units of the 360.6 x 765.44 device box.
 */
const BOX = { w: 360.6, h: 765.44 };
const FRAME = { src: "/work/upi-board/frame-v2.png", w: 1409, h: 2619, render: [-55.2, -29.5, 471] as const };
const SCREEN = { x: 14.72, y: 14.72, w: 331.2 }; // display area inside the device
/** A screen in the device: its path, name and pixel size (any 9:20 export fits the display). */
export type Shot = { screen: string; name: string; w?: number; h?: number };
const UPI_SHOTS: Shot[] = [
  { screen: "/work/upi-board/s1.png", name: "Loan approved" },
  { screen: "/work/upi-board/s2.png", name: "Choose a UPI app" },
  { screen: "/work/upi-board/s3.png", name: "Confirm AutoPay details" },
  { screen: "/work/upi-board/s4.png", name: "Redirect to Google Pay" },
  { screen: "/work/upi-board/s5.png", name: "Setting up AutoPay" },
  { screen: "/work/upi-board/s6.png", name: "Setup unsuccessful" },
  { screen: "/work/upi-board/s7.png", name: "AutoPay active" },
];
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** One screen in the shared device. Fills its (box-proportioned) parent. */
function Device({ shot, sizes, raw = false, alt = "" }: { shot: Shot; sizes: string; raw?: boolean; alt?: string }) {
  const tuck = 0.5; // the screen runs a hair under the bezel so no seam can show
  return (
    <>
      <Image
        src={shot.screen}
        alt={alt}
        width={shot.w ?? 994}
        height={shot.h ?? 2208}
        quality={raw ? undefined : 92}
        unoptimized={raw}
        sizes={sizes}
        draggable={false}
        className="device-screen"
        style={{ left: pct(SCREEN.x - tuck, BOX.w), top: pct(SCREEN.y - tuck, BOX.h), width: pct(SCREEN.w + tuck * 2, BOX.w) }}
      />
      <Image
        src={FRAME.src}
        alt=""
        width={FRAME.w}
        height={FRAME.h}
        quality={raw ? undefined : 92}
        unoptimized={raw}
        sizes={sizes}
        draggable={false}
        className="device-frame"
        style={{ left: pct(FRAME.render[0], BOX.w), top: pct(FRAME.render[1], BOX.h), width: pct(FRAME.render[2], BOX.w) }}
      />
    </>
  );
}
const HOLD_MS = 2300; // time each screen rests in the centre before the wheel turns again
const RESUME_MS = 5000; // after the pointer leaves, wait this long before playing again
const pad = (n: number) => String(n).padStart(2, "0");
/** Offset of phone i from the centre, wrapped to ±N/2 so the wheel loops seamlessly. */
const offset = (i: number, active: number, N: number) => {
  let d = (((i - active) % N) + N) % N;
  if (d > N / 2) d -= N;
  return d;
};

export function FlowBoard({ shots = UPI_SHOTS, label = "UPI AutoPay" }: { shots?: Shot[]; label?: string } = {}) {
  const SHOTS = shots;
  const N = SHOTS.length;
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // Current and previous centre phone (the previous one tells which phones wrapped around)
  const [view, setView] = useState({ cur: 0, prev: 0 });
  const active = view.cur;
  const setActive = useCallback((fn: (a: number) => number) => setView((v) => ({ cur: fn(v.cur), prev: v.cur })), []);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const [resumeAt, setResumeAt] = useState(0); // paused until this time (0 = playing)
  const [zoom, setZoom] = useState<number | null>(null);
  const [kick, setKick] = useState(0); // bumps when the pointer leaves, so the next turn comes quickly
  // Which phone the pointer is over: 0 = centre, ±1 = a neighbour, null = background / outside
  const [over, setOver] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Watch the whole cover area, not just this slide: the wheel is already turning by the time
    // someone moves over to it, so it never shows a still frame first
    const target = el.closest(".cover-track") ?? el;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(target);
    return () => io.disconnect();
  }, []);

  const paused = hover || zoom !== null || resumeAt > 0;

  // Autoplay: turn the wheel one step after each hold (straight after the pointer leaves)
  const kicked = useRef(0);
  useEffect(() => {
    if (!visible || reduced || paused) return;
    const fast = kick !== kicked.current;
    kicked.current = kick;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % N), fast ? 250 : HOLD_MS);
    return () => clearTimeout(id);
  }, [visible, reduced, paused, active, setActive, kick, N]);

  // Resume 5s after the pointer has left (or after a hand move, once it's still)
  useEffect(() => {
    if (!resumeAt || hover || zoom !== null) return;
    // 5s after the pointer leaves, the wheel turns straight away and then carries on as usual
    const id = window.setTimeout(() => {
      setResumeAt(0);
      setActive((a) => (a + 1) % N);
    }, Math.max(0, resumeAt - Date.now()));
    return () => clearTimeout(id);
  }, [resumeAt, hover, zoom, setActive, N]);

  const hold = useCallback(() => setResumeAt(Date.now() + RESUME_MS), []);
  const step = useCallback(
    (dir: number) => {
      setActive((a) => (a + dir + N) % N);
      setResumeAt(Date.now() + RESUME_MS);
    },
    [setActive, N],
  );

  // Manual scrolling: drag / swipe, horizontal wheel, arrow keys
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const wheel = useRef(0);
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; // leave vertical scrolling to the page
    wheel.current += e.deltaX;
    if (Math.abs(wheel.current) > 60) {
      step(Math.sign(wheel.current));
      wheel.current = 0;
    }
  };

  // Phones that wrap from one side to the other jump without animating through the centre
  const ds = SHOTS.map((_, i) => offset(i, active, N));
  const jumped = ds.map((d, i) => Math.abs(d - offset(i, view.prev, N)) > 1);

  return (
    <div
      ref={ref}
      className="arc"
      data-on={visible}
      data-paused={paused}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} screens. Showing ${SHOTS[active].name}, ${active + 1} of ${N}.`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onWheel={onWheel}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, moved: false };
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" && (e.movementX || e.movementY)) {
          const el = (e.target as HTMLElement).closest<HTMLElement>(".arc-phone:not([data-far='true'])");
          const d = el ? Number(el.dataset.d) : null;
          if (d !== over) setOver(d);
        }
        // Only a pointer that is really moving can pause it
        if (e.pointerType === "mouse" && (e.movementX || e.movementY) && !hover) setHover(true);
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 50) {
          step(dx < 0 ? 1 : -1); // drag left brings in the next screen from the right
          drag.current = { x: e.clientX, moved: true };
        }
      }}
      onPointerUp={() => {
        if (drag.current?.moved) window.setTimeout(() => (drag.current = null), 0);
        else drag.current = null;
      }}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => {
        // Carry on straight away: drop any hand-move hold and turn the wheel right after leaving
        drag.current = null;
        setOver(null);
        setHover(false);
        setResumeAt(0);
        setKick((k) => k + 1);
      }}
    >
      {/* Soft colour that drifts behind the phones while it's paused */}
      <span className="arc-mesh" aria-hidden />
      {SHOTS.map((s, i) => {
        const d = ds[i];
        return (
          <button
            key={s.screen}
            type="button"
            className="arc-phone"
            data-center={d === 0}
            data-d={d}
            data-over={over === d && d !== null}
            data-jump={jumped[i]}
            data-far={Math.abs(d) > 1}
            style={{ "--d": d } as React.CSSProperties}
            tabIndex={-1}
            aria-hidden={d !== 0}
            aria-label={d === 0 ? `Zoom in on ${s.name}` : `Show ${s.name}`}
            onClick={() => {
              if (drag.current?.moved) return;
              if (d === 0) setZoom(i);
              else setActive((a) => (a + d + N) % N);
              setHover(true);
            }}
          >
            <span className="arc-body">
              <Device shot={s} sizes="(min-width: 1408px) 480px, 40vw" alt={d === 0 ? `${s.name} screen` : ""} />
            </span>
          </button>
        );
      })}

      {zoom !== null && (
        <Zoom
          shots={SHOTS}
          index={zoom}
          onClose={() => {
            setActive(() => zoom);
            setZoom(null);
            hold();
          }}
          onMove={setZoom}
        />
      )}
    </div>
  );
}

/** Full-screen view of one screen from its original export; click for actual size, arrows/keys to move. */
function Zoom({ shots, index, onClose, onMove }: { shots: Shot[]; index: number; onClose: () => void; onMove: (i: number) => void }) {
  const N = shots.length;
  const s = shots[index];
  const close = useRef<HTMLButtonElement>(null);
  const [full, setFull] = useState(false);
  const [shown, setShown] = useState(index);
  if (shown !== index) {
    setShown(index);
    setFull(false);
  }
  const go = useCallback((dir: -1 | 1) => onMove((index + dir + N) % N), [index, N, onMove]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      e.stopPropagation();
    };
    window.addEventListener("keydown", key, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    close.current?.focus();
    return () => {
      window.removeEventListener("keydown", key, true);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  return createPortal(
    <div className="zoom" data-full={full} role="dialog" aria-modal="true" aria-label={`${s.name}, screen ${index + 1} of ${N}`} onClick={onClose}>
      <div className="zoom-stage" onClick={(e) => e.stopPropagation()}>
        <p className="zoom-label">
          <span>{pad(index + 1)} / {pad(N)}</span> {s.name}
        </p>
        {/* The original exports, unoptimised, in the same device */}
        <span
          key={s.screen}
          className="zoom-device"
          style={full ? { width: `${(((s.w ?? 994) / (typeof window === "undefined" ? 2 : window.devicePixelRatio || 1)) * BOX.w) / SCREEN.w}px` } : undefined}
          onClick={() => setFull((f) => !f)}
        >
          <Device shot={s} sizes="100vw" raw alt={`${s.name} screen`} />
        </span>
      </div>
      <button type="button" className="zoom-btn zoom-prev" aria-label="Previous screen" onClick={(e) => { e.stopPropagation(); go(-1); }}>
        ←
      </button>
      <button type="button" className="zoom-btn zoom-next" aria-label="Next screen" onClick={(e) => { e.stopPropagation(); go(1); }}>
        →
      </button>
      <button ref={close} type="button" className="zoom-btn zoom-close" aria-label="Close" onClick={onClose}>
        ✕
      </button>
    </div>,
    document.body,
  );
}
