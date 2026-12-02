"use client";
import dynamic from "next/dynamic";
import { Roboto } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { RotatingPhone } from "@/components/work/rotating-phone";
import { HandIcon, type Hand } from "@/components/work/upi-autopay-demo";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const RneProto = dynamic(() => import("@/components/work/rne-proto/RneProto"), { ssr: false });

/**
 * Refer & Earn Revamp cover: the real Figma Make prototype ("Refer & Earn 2.0 Proto") running inside the
 * cover phone at its own 360 x 800 size, scaled to the glass. A hand taps the real controls and drags the
 * real reward ruler, so every transition is the prototype's own. It plays each entry point in turn:
 *
 *   1. Earn 5% on loan amount ─ home ─ Refer & Earn ─ ruler to ~₹25k, ~₹50k ─ How it works ─ FAQs ─
 *      Invite on WhatsApp ─ pick a contact ─ send ─ close ─ back
 *   2. Refer number of friends ─ ruler to 10 friends ─ Level Up Loan ─ Cash Loan ─ 25 friends ─ back
 *   3. Existing user, once referred ─ ruler ─ My cashback earnings ─ Disbursed ─ a referral ─ Done ─
 *      See all ─ a referral ─ Done ─ back ─ back
 *   4. Existing users, number of friends ─ Level Up Loan ─ ruler ─ My cashback earnings ─ Disbursed ─
 *      a referral ─ Done ─ back ─ back
 *   5. Total amount popup ─ Okay, thanks ─ My cashback earnings ─ back ─ back ─▶ starts again
 */
const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-rne-roboto",
  display: "swap",
});

const W = 360;
const H = 800;

class Cancelled extends Error {}

export function RneDemo({ alt }: { alt: string }) {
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
    const screen = () => host.current?.querySelector<HTMLElement>(".rnp-screen") ?? null;
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    /** The control to use: a CSS selector, or a button/tab whose text contains `text`. Waits for it to mount. */
    const find = async (sel: string, text?: string, last = false, nth = 0): Promise<HTMLElement> => {
      for (let i = 0; i < 40; i++) {
        const all = Array.from(screen()?.querySelectorAll<HTMLElement>(sel) ?? []).filter(
          (el) => visible(el) && (!text || (el.textContent ?? "").replace(/\s+/g, " ").includes(text)),
        );
        const el = last ? all[all.length - 1] : all[nth];
        if (el) return el;
        await sleep(100);
      }
      throw new Cancelled();
    };

    /** Centre of an element in the prototype's 360 x 800 space. */
    const where = (el: HTMLElement): [number, number] => {
      const s = screen()!.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const u = s.width / W;
      return [(r.left + r.width / 2 - s.left) / u, (r.top + r.height / 2 - s.top) / u];
    };

    const move = (x: number, y: number, press = false, d?: number) => setHand({ x, y, on: true, press, d });
    const leave = () => setHand((h) => ({ ...h, on: false, press: false, d: undefined }));

    /** Glide onto a control, press, and click it as the finger lifts. */
    const tap = async (sel: string, text?: string, last = false, nth = 0) => {
      const el = await find(sel, text, last, nth);
      const [x, y] = where(el);
      move(x, Math.min(y, H - 24));
      await sleep(650);
      move(x, Math.min(y, H - 24), true);
      await sleep(150);
      move(x, Math.min(y, H - 24));
      el.click();
    };

    /** Drag the finger on the page; the page follows it. */
    const swipe = async (by: number, ms: number, x = 250) => {
      const el = await find(".app-viewport");
      const from = el.scrollTop;
      const to = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, from + by));
      const dist = to - from;
      const start = dist > 0 ? 600 : 260;
      const travel = Math.sign(dist) * Math.min(Math.abs(dist) * 0.7, 300);
      move(x, start);
      await sleep(600);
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
    /** Scroll an element into the middle of the page (or as close as the page allows). */
    const bring = async (sel: string, text?: string, ms = 900) => {
      const el = await find(sel, text);
      const y = where(el)[1];
      if (Math.abs(y - 400) > 120) await swipe(y - 400, ms);
    };

    /** Drag the reward ruler by `px` (negative = to the left, which raises the value), as a real finger would. */
    const drag = async (px: number, ms: number) => {
      const el = await find('[role="slider"]');
      const [x, y] = where(el);
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const u = screen()!.getBoundingClientRect().width / W;
      const fire = (type: string, dx: number) =>
        el.dispatchEvent(
          new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: cx + dx * u, clientY: cy }),
        );
      const x0 = x - px / 2;
      move(x0, y);
      await sleep(650);
      move(x0, y, true);
      fire("pointerdown", 0);
      await sleep(120);
      move(x0 + px, y, true, ms);
      const t0 = performance.now();
      const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      await new Promise<void>((res) => {
        const step = (now: number) => {
          if (tok !== token.current) return res();
          const t = Math.min(1, (now - t0) / ms);
          fire("pointermove", px * ease(t));
          if (t < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      });
      fire("pointerup", px);
      move(x0 + px, y);
      await sleep(150);
    };
    // Ruler scale: 1,200 px covers ₹1,000 to ₹2,00,000, or 1 to 100 friends
    const rupees = (amount: number) => -(amount * 1200) / 199_000;
    const friends = (n: number) => -(n * 1200) / 99;

    const back = () => tap('[aria-label="Go back"]');
    /** Into the calculator: the entry point, then the Refer & Earn card on the home screen. */
    const open = async (entry: string) => {
      await tap("button", entry);
      await sleep(250);
      leave();
      await sleep(1300);
      await tap('[aria-label="Open Refer and Earn"]');
      await sleep(250);
      leave();
    };
    const openSheetAndClose = async (scope = "") => {
      const row = `${scope} [aria-label^="View referral details"]`.trim();
      if (!scope) await bring(row, undefined, 700);
      await tap(row);
      await sleep(250);
      leave();
      await sleep(2400);
      await tap("button", "Done", true);
      await sleep(900);
    };

    try {
      await sleep(first ? 900 : 700);

      // 1. Earn 5% on loan amount
      await tap("button", "Earn 5% on Loan amount");
      if (first) {
        setZoomed(true);
        timers.current.push(window.setTimeout(() => setStill(true), 1400));
      }
      await sleep(250);
      leave();
      await sleep(1400);
      await tap('[aria-label="Open Refer and Earn"]');
      await sleep(250);
      leave();
      // The hero lands and the ruler shows itself off (about 4s), then it's the reader's turn
      await sleep(4400);
      await drag(rupees(24_000), 1100);
      leave();
      await sleep(1500);
      await drag(rupees(25_000), 1000);
      leave();
      await sleep(1600);
      await bring("section", "How it works?", 1200);
      await sleep(1600);
      await bring("button", "Have questions?", 1000);
      await sleep(300);
      await tap("button", "Have questions?");
      await sleep(1100);
      await tap("[aria-controls]", "When do I actually get the money?");
      await sleep(250);
      leave();
      await sleep(1800);
      await swipe(-4000, 1300);
      await sleep(600);
      await tap("button", "Invite on WhatsApp");
      await sleep(250);
      leave();
      await sleep(1300);
      await tap('[aria-label="WhatsApp share"] button', "", false, 1);
      await sleep(1300);
      await tap('[aria-label^="Send invite to"]');
      await sleep(250);
      leave();
      // Once the invite is sent, the prototype returns to the page by itself
      for (let i = 0; i < 80 && screen()?.querySelector('[aria-label="WhatsApp share"]'); i++) await sleep(100);
      await sleep(900);
      await back();
      await sleep(250);
      leave();
      await sleep(1100);

      // 2. Refer number of friends
      await open("Refer number of friends");
      await sleep(4400);
      await drag(friends(9), 1000);
      leave();
      await sleep(1500);
      await tap('[aria-label="Choose loan type"] button', "Level Up");
      await sleep(250);
      leave();
      await sleep(1700);
      await tap('[aria-label="Choose loan type"] button', "Cash Loan");
      await sleep(1300);
      await drag(friends(15), 1000);
      leave();
      await sleep(1700);
      await back();
      await sleep(250);
      leave();
      await sleep(1100);

      // 3. Existing user, once referred
      await open("Existing user once reffered");
      await sleep(4400);
      await drag(rupees(19_000), 1000);
      leave();
      await sleep(1400);
      await tap("button", "My cashback earnings");
      await sleep(250);
      leave();
      await sleep(2600);
      await bring('[role="tab"]', "Earned", 900);
      await sleep(300);
      await tap('[role="tab"]', "Earned");
      await sleep(1200);
      await openSheetAndClose();
      await bring("button", "See all", 700);
      await sleep(300);
      await tap("button", "See all");
      await sleep(250);
      leave();
      await sleep(1600);
      await tap('[aria-label="All referrals"] [role="tab"]', "Earned");
      await sleep(1100);
      await openSheetAndClose('[aria-label="All referrals"]');
      await tap('[aria-label="Back to My earnings"]');
      await sleep(1000);
      await tap('[aria-label="Back to referral earnings"]');
      await sleep(1000);
      await back();
      await sleep(250);
      leave();
      await sleep(1100);

      // 4. Existing users, number of friends
      await open("Existing Users – Number of Friends");
      await sleep(4400);
      await tap('[aria-label="Choose loan type"] button', "Level Up");
      await sleep(1500);
      await drag(friends(11), 1000);
      leave();
      await sleep(1500);
      await tap("button", "My cashback earnings");
      await sleep(250);
      leave();
      await sleep(2800);
      await bring('[role="tab"]', "Earned", 900);
      await sleep(300);
      await tap('[role="tab"]', "Earned");
      await sleep(1200);
      await openSheetAndClose();
      await tap('[aria-label="Back to referral earnings"]');
      await sleep(1000);
      await back();
      await sleep(250);
      leave();
      await sleep(1100);

      // 5. Total amount popup
      await open("Total amount Popup");
      await sleep(3600);
      await tap("button", "Okay, thanks");
      await sleep(1200);
      await tap("button", "My cashback earnings");
      await sleep(250);
      leave();
      await sleep(2800);
      await tap('[aria-label="Back to referral earnings"]');
      await sleep(1000);
      await back();
      await sleep(250);
      leave();
      await sleep(1800);

      // Again, from the entry points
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
      className={`stage-rne ${still ? "phone-stage--still" : ""}`}
      onEnter={intro}
      screen={
        <div ref={host} className={`ei-host rne-host ${roboto.variable}`} data-fade={fade} aria-hidden inert>
          <div className="ei-scale rne" style={{ transform: `scale(${k})`, width: W, height: H }}>
            <RneProto key={run} />
          </div>
        </div>
      }
      above={<HandIcon hand={hand} />}
    />
  );
}
