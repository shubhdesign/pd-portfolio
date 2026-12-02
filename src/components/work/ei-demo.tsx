"use client";
import { Roboto } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { RotatingPhone } from "@/components/work/rotating-phone";
import { HandIcon, type Hand } from "@/components/work/upi-autopay-demo";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import EiProto from "@/components/work/ei-proto/EiProto";

/**
 * Embedded Insurance cover: the real Figma Make prototype ("Embedded Insurance Proto", Option 1:
 * select consent is the primary action) running inside the cover phone, at its own 360 x 800 size and
 * scaled to the glass. Nothing is faked: a hand moves onto each real control and clicks it, and swipes
 * scroll the real sheet, so every transition is the prototype's own.
 *
 *   Get now ─▶ sheet peeks at True Care and scrolls up ─ swipe down/up, a little again ─ tap the True Care
 *   pill (jumps to the section) ─ Take this loan ─▶ stacked sheet ─ close ─ tick True Care Max (confetti,
 *   EMI 467 → 500) ─ untick ─ Take this loan ─ tick in the stacked sheet ─▶ EMI popup ─ Ok got it ─
 *   Continue with True Care Max ─▶ approval ─ Loan details ─ True care max ─▶ benefits (Added) ─ Ok, got
 *   it ─ Ok got it ─▶ starts again
 */
const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-ei-roboto",
  display: "swap",
});

const W = 360;
const H = 800;
const FOOTER_TOP = 620; // anything lower sits under the sheet's sticky pill + CTA

class Cancelled extends Error {}

export function EiDemo({ alt }: { alt: string }) {
  const reduced = useReducedMotion();
  const [zoomed, setZoomed] = useState(reduced);
  const [still, setStill] = useState(reduced);
  const [hand, setHand] = useState<Hand>({ x: 300, y: 260, on: false, press: false });
  const [run, setRun] = useState(0);
  const [fade, setFade] = useState(false);
  const [k, setK] = useState(1);
  const host = useRef<HTMLDivElement>(null);
  const token = useRef(0);
  const timers = useRef<number[]>([]);

  // The prototype is laid out at 360 px wide; scale it to whatever the glass is
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(el.offsetWidth / W || 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(
    () => () => {
      token.current++;
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const intro = () => {
    if (reduced) return;
    void director(true);
  };

  async function director(first: boolean) {
    const tok = ++token.current;
    const sleep = (ms: number) =>
      new Promise<void>((res, rej) => {
        timers.current.push(window.setTimeout(() => (tok === token.current ? res() : rej(new Cancelled())), ms));
      });
    const root = () => host.current?.querySelector<HTMLElement>(".eip-phone") ?? null;
    const q = (sel: string) => root()?.querySelector<HTMLElement>(sel) ?? null;

    /** Centre of an element in the prototype's 360 x 800 space (layout, so the phone's tilt doesn't matter). */
    const where = (el: HTMLElement): [number, number] => {
      const r = root();
      let x = el.offsetWidth / 2;
      let y = el.offsetHeight / 2;
      for (let n: HTMLElement | null = el; n && n !== r; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      for (let p = el.parentElement; p && p !== r; p = p.parentElement) {
        x -= p.scrollLeft;
        y -= p.scrollTop;
      }
      return [x, y];
    };

    const move = (x: number, y: number, press = false, d?: number) => {
      setHand({ x, y, on: true, press, d });
    };
    const leave = () => setHand((h) => ({ ...h, on: false, press: false, d: undefined }));

    /** Glide onto a control, press, and click it as the finger lifts. */
    const tap = async (sel: string, then?: () => void) => {
      const el = q(sel);
      if (!el) throw new Cancelled();
      const [x, y] = where(el);
      move(x, y);
      await sleep(650);
      move(x, y, true);
      await sleep(150);
      move(x, y);
      el.click();
      then?.();
    };

    /** Drag the finger on the sheet; the content follows it (finger up = content scrolls down). */
    const swipe = async (scroller: string, by: number, ms: number, x = 250, y0?: number) => {
      const el = q(scroller);
      if (!el) throw new Cancelled();
      const from = el.scrollTop;
      const to = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, from + by));
      const dist = to - from;
      const start = y0 ?? (dist > 0 ? 560 : 300);
      // A real swipe is a short drag; the sheet travels further than the finger
      const travel = Math.sign(dist) * Math.min(Math.abs(dist) * 0.7, 260);
      move(x, start);
      await sleep(650);
      move(x, start, true);
      await sleep(120);
      move(x, start - travel, true, ms);
      const t0 = performance.now();
      const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      await new Promise<void>((res) => {
        const step = (now: number) => {
          if (tok !== token.current) return res();
          const t = Math.min(1, (now - t0) / ms);
          el.scrollTop = from + dist * ease(t);
          if (t < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      });
      move(x, start - travel);
      await sleep(120);
    };

    /** Scroll the sheet just enough that `sel` clears the sticky footer. */
    const reveal = async (sel: string) => {
      const el = q(sel);
      if (!el) throw new Cancelled();
      const y = where(el)[1];
      if (y > FOOTER_TOP - 30) await swipe("#bsBody", y - (FOOTER_TOP - 80), 700);
    };

    try {
      await sleep(first ? 900 : 700);
      // 1–2. Get now on Cash Loan · 6 EMI
      await tap(".get-now-btn", () => {
        if (first) setZoomed(true);
      });
      await sleep(250);
      leave();
      if (first) timers.current.push(window.setTimeout(() => setStill(true), 1400));
      // The sheet opens on True Care, eases back to the top and slides the pill in (~4s)
      await sleep(4400);

      // 3. Scroll down and back up
      await swipe("#bsBody", 460, 1300);
      await sleep(500);
      await swipe("#bsBody", -460, 1200);
      await sleep(400);
      // 4. A little again
      await swipe("#bsBody", 170, 800);
      await sleep(350);
      await swipe("#bsBody", -170, 750);
      await sleep(700);

      // 5. The True Care pill takes you to the section
      await tap("#bsTooltip");
      await sleep(1100);

      // 6–7. Take this loan → stacked sheet → close
      await tap("#bsCta");
      await sleep(1700);
      await tap(".conf-close");
      await sleep(900);

      // 8–10. Add True Care Max, see it added, remove it
      await reveal("#insCheckbox");
      await sleep(300);
      await tap("#insCheckbox");
      await sleep(250);
      leave();
      await sleep(2300);
      await tap("#insCheckbox");
      await sleep(1000);

      // 11–12. Take this loan → accept in the stacked sheet → EMI popup
      await tap("#bsCta");
      await sleep(1200);
      await tap("#cInsCheckbox");
      await sleep(250);
      leave();
      await sleep(1900);

      // 13. Ok got it, then Continue with True Care Max
      await tap(".emi-popup-cta");
      await sleep(700);
      await tap(".conf-skip-btn");
      await sleep(250);
      leave();
      await sleep(1500);

      // 14–17. Loan details → True care max → benefits (Added) → Ok, got it → Ok got it
      await tap("#approvalScreen .apl-loan-link");
      await sleep(1100);
      await tap("#ldTrueCareRow .ld-lbl");
      await sleep(250);
      leave();
      await sleep(2400);
      await tap(".bnf-cta");
      await sleep(1100);
      await tap(".ld-proceed-btn");
      await sleep(250);
      leave();
      await sleep(2600);

      // Again, from the offer list
      setFade(true);
      await sleep(350);
      setRun((n) => n + 1);
      await sleep(50);
      setFade(false);
      void director(false);
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }

  return (
    <RotatingPhone
      src="/work/ei-proto/blank.png"
      width={9}
      height={20}
      alt={alt}
      fill
      priority
      zoomed={zoomed}
      className={`stage-ei ${still ? "phone-stage--still" : ""}`}
      onEnter={intro}
      screen={
        <div ref={host} className={`ei-host ${roboto.variable}`} data-fade={fade} aria-hidden inert>
          <div className="ei-scale" style={{ transform: `scale(${k})`, width: W, height: H }}>
            <EiProto key={run} />
          </div>
        </div>
      }
      above={<HandIcon hand={hand} />}
    />
  );
}
