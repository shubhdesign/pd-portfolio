"use client";
import Image from "next/image";
import { Roboto } from "next/font/google";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotatingPhone } from "@/components/work/rotating-phone";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * UPI AutoPay cover: the full success journey from the Figma file ("UPI Autopay Journey", following
 * the pink arrows), playing by itself inside the phone. Nothing is clickable; a hand does every tap.
 *
 *   landing ─ tap Google Pay ─▶ selected (phone eases back) ─ tap Continue ─▶ mandate (phone straightens
 *   and stays still) ─ details scroll, tap consent, tap Confirm ─▶ review ("enter your UPI PIN in Google Pay")
 *   ─▶ pin (UPI PIN entry in Google Pay: keypad opens, PIN typed; no payment screens, as this only sets up
 *   a mandate) ─▶ status: Setting up AutoPay turns into AutoPay is active in place ─ tap Get Loan Amount
 *   ─▶ loan ─▶ starts again
 *
 * Every screen except the UPI PIN entry is an exact 3x export of the frame that's visible in Figma. The PIN
 * screen is rebuilt in code in the standard NPCI UPI PIN layout Google Pay uses, with this flow's details. Only what moves is layered
 * on top, placed in --fu (one unit of the 360 x 800 screen) from measurements of those exports.
 */
const S = "/work/upi-flow";
// The UPI PIN screen is set in Roboto, like the real one on Android
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });
const SCREENS = ["landing", "selected", "mandate", "review", "pin", "status", "loan"] as const;
type Screen = (typeof SCREENS)[number];
export type Hand = { x: number; y: number; on: boolean; press: boolean; d?: number };

const at = (x: number, y: number, w: number, h: number, extra?: Record<string, string | number>) =>
  ({ "--x": x, "--y": y, "--w": w, "--h": h, ...extra }) as React.CSSProperties;

// Tap targets (centre of each real button in the Figma frame)
const T = {
  gpay: [70, 254],
  continue: [180, 680],
  consent: [32, 605],
  confirm: [180, 697],
  getLoan: [180, 710],
} as const;

// UPI PIN screen: keypad opens once the screen has faded in, then four keys and submit
const KEYBOARD_AT = 0.9;
const PAD_TOP = 520;
const ROW = 58;
const keyXY = (col: number, row: number): [number, number] => [60 + col * 120, PAD_TOP + ROW / 2 + row * ROW];
const KEYS = [keyXY(1, 0), keyXY(0, 1), keyXY(2, 2), keyXY(1, 3)];
const SUBMIT = keyXY(2, 3);
const SLOTS = [83, 137, 191, 245]; // left edge of each 32-wide PIN slot
const keyAt = (i: number) => 1.7 + i * 0.42;

export function UpiAutopayDemo({ alt }: { alt: string }) {
  const reduced = useReducedMotion();
  const [screen, setScreen] = useState<Screen>(reduced ? "selected" : "landing");
  const [prev, setPrev] = useState<Screen | null>(null);
  const [anim, setAnim] = useState<"none" | "fade" | "soft">("none");
  const [checked, setChecked] = useState(false);
  const [done, setDone] = useState(false); // status screen: pending → AutoPay active
  const [zoomed, setZoomed] = useState(reduced);
  const [still, setStill] = useState(reduced);
  const [hand, setHand] = useState<Hand>({ x: T.gpay[0], y: T.gpay[1], on: false, press: false });
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);
  const scroller = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef(screen);
  useEffect(() => {
    screenRef.current = screen;
  });

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const go = useCallback((next: Screen, how: "fade" | "soft" = "soft") => {
    const from = screenRef.current;
    setPrev(from);
    setAnim(how);
    setScreen(next);
    // Release the previous screen as soon as its hand-over is done, so nothing ever sits underneath
    // (unless a newer hand-over has already replaced it)
    const id = window.setTimeout(() => setPrev((p) => (p === from ? null : p)), how === "fade" ? 400 : 850);
    timers.current.push(id);
  }, []);

  /** Runs a list of [ms, fn] steps from now. */
  const play = useCallback((steps: [number, () => void][]) => {
    steps.forEach(([ms, fn]) => timers.current.push(window.setTimeout(fn, ms)));
  }, []);

  /** The hand glides to a target, presses, and calls `then` as the finger lifts. Returns when it lifts. */
  const tap = (start: number, [x, y]: readonly [number, number], then: () => void, leave = true): [number, () => void][] => [
    [start, () => setHand({ x, y, on: true, press: false })],
    [start + 650, () => setHand({ x, y, on: true, press: true })],
    [
      start + 800,
      () => {
        setHand({ x, y, on: true, press: false });
        then();
        // Leave on a timer of its own, so a screen change can't cancel it
        if (leave) timers.current.push(window.setTimeout(() => setHand((h) => ({ ...h, on: false })), 250));
      },
    ],
  ];

  const scrollDetails = (ms: number) => {
    const el = scroller.current;
    if (!el) return;
    const from = el.scrollTop;
    const to = el.scrollHeight - el.clientHeight;
    const t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      el.scrollTop = from + (to - from) * ease(t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // The journey from the first tap; `first` adds the phone easing back and settling still.
  const journey = (first: boolean) => {
    play([
      // Selecting Google Pay eases the phone back straight away; the hand taps Continue once it has settled
      ...tap(300, T.gpay, () => {
        go("selected", "fade");
        if (first) setZoomed(true);
      }, false),
      ...tap(2000, T.continue, () => {
        go("mandate");
        setStill(true);
      }),
      [3600, () => scrollDetails(1500)],
      ...tap(5300, T.consent, () => setChecked(true), false),
      ...tap(6300, T.confirm, () => go("review")),
    ]);
  };

  const intro = () => {
    if (reduced) return;
    journey(true);
  };

  // Screens that move on by themselves, and the taps that belong to a screen
  useEffect(() => {
    if (reduced) return;
    const steps: [number, () => void][] = [];
    if (screen === "review") steps.push([3200, () => go("pin")]); // ~2.5s hold once it has faded in
    if (screen === "pin") steps.push([4100, () => go("status")]);
    if (screen === "status") steps.push([3200, () => setDone(true)], ...tap(6000, T.getLoan, () => go("loan")));
    if (screen === "loan")
      steps.push([
        4000,
        () => {
          setChecked(false);
          setDone(false);
          if (scroller.current) scroller.current.scrollTop = 0;
          go("landing", "soft");
          setRun((n) => n + 1);
          journey(false);
        },
      ]);
    const ids = steps.map(([ms, fn]) => window.setTimeout(fn, ms));
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs per screen; helpers are stable in effect
  }, [screen, reduced]);

  const idx = SCREENS.indexOf(screen);
  const state = (s: Screen) => (s === screen ? "active" : s === prev ? "leaving" : "hidden");
  const near = (s: Screen) => SCREENS.indexOf(s) <= idx + 1 || s === prev || s === "landing";
  const img = (file: string, w: number, h: number, eager = false) => (
    <Image src={`${S}/${file}`} alt="" width={w} height={h} sizes="(min-width: 768px) 36vw, 70vw" preload={eager} loading="eager" />
  );
  /** A window onto part of a screen image: shows the region starting at (sx, sy) inside `at(...)`. */
  const crop = (file: string, w: number, h: number, sx: number, sy: number, iw = 360) => (
    <span className="flow-crop" style={{ "--sx": sx, "--sy": sy, "--iw": iw } as React.CSSProperties}>
      {img(file, w, h)}
    </span>
  );
  const shell = (s: Screen, children: React.ReactNode, extra?: Record<string, string>) => (
    <div className="flow-screen" data-state={state(s)} data-anim={anim} aria-hidden {...extra}>
      {near(s) && children}
    </div>
  );

  return (
    <RotatingPhone
      src={`${S}/01-landing.png`}
      width={1080}
      height={2400}
      alt={alt}
      fill
      priority
      zoomed={zoomed}
      className={`stage-upi ${still ? "phone-stage--still" : ""}`}
      onEnter={intro}
      screen={
        <>
          <span className="flow-backdrop" aria-hidden />
          {shell("landing", img("01-landing.png", 1080, 2400, true))}
          {shell("selected", img("02-selected.png", 1080, 2400))}

          {shell(
            "mandate",
            <>
              <div className="flow-scroll" ref={scroller}>
                {img("03-mandate.png", 1080, 2667)}
              </div>
              <div className="flow-fixed flow-header flow-at" style={at(0, 0, 360, 80)}>
                {img("03-mandate.png", 1080, 2667)}
              </div>
              {/* Consent sheet, sticky at the bottom. Ticking only swaps in the Active variant's checkbox
                  and button (cut from its export), so the sheet itself never changes. */}
              <div className="flow-fixed flow-at" style={at(0, 560.6, 360, 239.7)}>{img("03-sheet-off.png", 1080, 719)}</div>
              <span className="flow-at flow-consent-on" style={at(20, 593.1, 24, 24)}>{crop("03-sheet-on.png", 1131, 756, 28.5, 32.5, 377)}</span>
              <span className="flow-at flow-consent-on" style={at(20, 673.1, 320, 48)}>{crop("03-sheet-on.png", 1131, 756, 28.5, 116.5, 377)}</span>
            </>,
            { "data-checked": String(checked) },
          )}

          {shell(
            "review",
            <>
              {img("04-redirect.png", 1080, 2400)}
              {/* The animated arrow from the Figma frame, over the still frame of it in the export */}
              <span className="flow-at flow-patch" style={at(162, 263, 36, 36)}>
                <Image src={`${S}/04-review-arrow.gif`} alt="" width={150} height={150} unoptimized />
              </span>
            </>,
          )}

          {shell(
            "pin",
            <div className={`pin-screen ${roboto.className}`}>
              <span className="flow-at" style={at(0, 0, 360, 24)}>{crop("04-redirect.png", 1080, 2400, 0, 0)}</span>
              <div className="pin-head flow-at" style={at(0, 24, 360, 64)}>
                <div>
                  <p className="pin-bank">ICICI Bank</p>
                  <p className="pin-acct">XXXXXXXX0034</p>
                </div>
                <Image src={`${S}/06-upi-logo.png`} alt="UPI" width={201} height={77} className="pin-logo" />
              </div>
              <div className="pin-strip flow-at" style={at(0, 88, 360, 36)}>
                <span>AutoPay: ₹1,634</span>
                <span>To: True Credits Pvt. Ltd.</span>
              </div>
              <p className="pin-prompt flow-at" style={at(0, 300, 360, 16)}>ENTER 4-DIGIT UPI PIN</p>
              {SLOTS.map((x, i) => (
                <span key={x} className="pin-slot flow-at" style={at(x, 328, 32, 26, { "--at": `${keyAt(i)}s` })}>
                  <i />
                </span>
              ))}
              {/* Keypad: opens from behind the nav bar, like the system keyboard */}
              <span className="pin-pad-clip flow-at" style={at(0, PAD_TOP, 360, ROW * 4, { "--at": `${KEYBOARD_AT}s` })}>
                <span className="pin-pad">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0", "ok"].map((k, n) => (
                    <span key={k} className="pin-key" style={{ "--c": n % 3, "--r": Math.floor(n / 3) } as React.CSSProperties}>
                      {k === "back" ? (
                        <svg viewBox="0 0 24 24" aria-hidden className="pin-icon"><path d="M22 3H7c-.69 0-1.23.35-1.59.88L0 12l5.41 8.11c.36.53.9.89 1.59.89h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H7.07L2.4 12l4.66-7H22v14zm-11.59-2L14 13.41 17.59 17 19 15.59 15.41 12 19 8.41 17.59 7 14 10.59 10.41 7 9 8.41 12.59 12 9 15.59z" fill="currentColor" /></svg>
                      ) : k === "ok" ? (
                        <span className="pin-ok"><svg viewBox="0 0 24 24" aria-hidden className="pin-icon"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="currentColor" /></svg></span>
                      ) : (
                        k
                      )}
                    </span>
                  ))}
                </span>
              </span>
              {KEYS.map(([x, y], i) => (
                <span key={i} className="flow-tap flow-at" style={at(x - 26, y - 26, 52, 52, { "--at": `${keyAt(i) - 0.06}s` })} />
              ))}
              <span className="flow-tap flow-at" style={at(SUBMIT[0] - 26, SUBMIT[1] - 26, 52, 52, { "--at": `${keyAt(4) + 0.15}s` })} />
              <span className="flow-at" style={at(0, 752, 360, 48)}>{crop("04-redirect.png", 1080, 2400, 0, 752)}</span>
            </div>,
          )}

          {shell(
            "status",
            <>
              {img("07-pending.png", 1080, 2400)}
              <span className="flow-loader flow-at" style={at(159, 87, 42, 42)}>
                {img("07-pending.png", 1080, 2400)}
              </span>
              {/* AutoPay active: only the parts that differ fade in over the same screen */}
              <span className="flow-done flow-done-head flow-at" style={at(0, 0, 360, 252)}>{crop("08-success.png", 1080, 2400, 0, 0)}</span>
              <span className="flow-done flow-at" style={at(0, 386, 360, 18)}>{crop("08-success.png", 1080, 2400, 0, 386)}</span>
              <span className="flow-done flow-at" style={at(0, 628, 360, 94)}>{crop("08-success.png", 1080, 2400, 0, 628)}</span>
              {/* The loader becomes the green check: the circle grows over it, then the tick draws */}
              <svg className="flow-check" viewBox="0 0 360 800" aria-hidden>
                <circle className="flow-check-circle" cx="180" cy="108" r="21" fill="#1db66b" />
                <path className="flow-check-tick" d="M170.2 108.2 L177.4 114.6 L190 103.1" pathLength="1" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>,
            { "data-done": String(done) },
          )}

          {shell("loan", img("09-loan.png", 1080, 2400))}
        </>
      }
      above={<HandIcon key={run} hand={hand} />}
    />
  );
}

/** A plain pointing hand: one white silhouette, outlined and shadowed with CSS. Tip at (28.5, 3). */
export function HandIcon({ hand }: { hand: Hand }) {
  return (
    <svg
      aria-hidden
      className="flow-hand"
      data-on={hand.on}
      data-press={hand.press}
      style={{ "--hx": hand.x, "--hy": hand.y, ...(hand.d ? { "--hd": `${hand.d}ms`, "--he": "cubic-bezier(0.45, 0, 0.55, 1)" } : {}) } as React.CSSProperties}
      viewBox="0 0 64 80"
      fill="#fff"
    >
      <rect x="22" y="2" width="13" height="46" rx="6.5" />
      <rect x="33" y="26" width="12" height="28" rx="6" />
      <rect x="43" y="30" width="11" height="26" rx="5.5" />
      <rect x="52" y="35" width="9" height="22" rx="4.5" />
      <rect x="14" y="38" width="47" height="42" rx="14" />
      <rect x="6" y="36" width="12" height="28" rx="6" transform="rotate(-32 12 50)" />
    </svg>
  );
}
