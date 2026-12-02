"use client";
import { AnimatePresence, m } from "motion/react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Reveal, RevealItem } from "@/components/motion/reveal";
import { Magnetic } from "@/components/motion/magnetic";
import { TransitionLink } from "@/components/motion/transition-link";
import { person } from "@/content/site";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { t } from "@/lib/motion";

/**
 * Book a 20-minute call. The visitor picks a weekday and a time (offered in IST, shown in their own
 * time zone too), says what it's about and who they are, then sends it as a Google Calendar invite
 * with Shubham as the guest (saving the event sends him the invite). Email is the fallback.
 * No backend: the two links carry everything.
 */

const IST_OFFSET = 330; // minutes ahead of UTC (no daylight saving)
const SLOTS = [
  [11, 0],
  [12, 30],
  [15, 0],
  [16, 30],
  [18, 0],
] as const;
const DAYS = 10; // weekdays offered, starting tomorrow
const LENGTH = 20; // minutes
const TOPICS = ["Hiring for a role", "A product or project", "Just a chat"];

type Day = { y: number; m: number; d: number };

/** The current date in IST as "y-m-d", or null while rendering on the server. */
const todayIst = () => {
  const n = new Date(Date.now() + IST_OFFSET * 60000);
  return `${n.getUTCFullYear()}-${n.getUTCMonth()}-${n.getUTCDate()}`;
};
const noop = () => () => {};

/** A slot's start as a real instant. */
const at = (day: Day, [h, min]: readonly [number, number]) => new Date(Date.UTC(day.y, day.m, day.d, h, min) - IST_OFFSET * 60000);

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const istFmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o });
const localFmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, o);

const field =
  "w-full rounded-[4px] border border-line bg-transparent px-4 py-3 text-sm text-text outline-none transition-colors placeholder:text-muted/70 hover:border-muted focus:border-text";

export function Booking() {
  const reduced = useReducedMotion();
  const today = useSyncExternalStore(noop, todayIst, () => null);
  const localTz = useSyncExternalStore(noop, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "Asia/Kolkata");
  const showLocal = localTz !== "Asia/Kolkata" && localTz !== "Asia/Calcutta";

  const days = useMemo<Day[]>(() => {
    if (!today) return [];
    const [y, mo, d] = today.split("-").map(Number);
    const out: Day[] = [];
    for (let k = 1; out.length < DAYS; k++) {
      const n = new Date(Date.UTC(y, mo, d + k));
      const wd = n.getUTCDay();
      if (wd !== 0 && wd !== 6) out.push({ y: n.getUTCFullYear(), m: n.getUTCMonth(), d: n.getUTCDate() });
    }
    return out;
  }, [today]);

  const [day, setDay] = useState<number | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const chosen = day !== null && slot !== null && days[day] ? at(days[day], SLOTS[slot]) : null;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const ready = !!chosen && name.trim().length > 1 && emailOk;
  const missing = !chosen ? "Pick a day and a time" : name.trim().length < 2 ? "Add your name" : !emailOk ? "Add a valid email" : "";

  const whenIst = chosen ? `${istFmt({ weekday: "long", day: "numeric", month: "long" }).format(chosen)}, ${istFmt({ hour: "numeric", minute: "2-digit" }).format(chosen)} IST` : "";
  const whenLocal = chosen && showLocal ? `${localFmt({ weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(chosen)}` : "";

  const links = useMemo(() => {
    if (!chosen) return null;
    const end = new Date(chosen.getTime() + LENGTH * 60000);
    const details = [`${name.trim()} (${email.trim()})`, `About: ${topic}`, note.trim() && `\n${note.trim()}`].filter(Boolean).join("\n");
    const title = `${person.shortName} <> ${name.trim() || "Intro"}: 20-min call`;
    const cal = new URL("https://calendar.google.com/calendar/render");
    cal.searchParams.set("action", "TEMPLATE");
    cal.searchParams.set("text", title);
    cal.searchParams.set("dates", `${stamp(chosen)}/${stamp(end)}`);
    cal.searchParams.set("details", `${details}\n\nShubham will reply with a Google Meet link.`);
    cal.searchParams.set("add", person.email);
    cal.searchParams.set("ctz", "Asia/Kolkata");
    const mail = `mailto:${person.email}?subject=${encodeURIComponent(`20-min call: ${whenIst}`)}&body=${encodeURIComponent(`Hi Shubham,\n\nCould we talk on ${whenIst}${whenLocal ? ` (${whenLocal} for me)` : ""}?\n\n${details}\n`)}`;
    return { cal: cal.toString(), mail };
  }, [chosen, name, email, topic, note, whenIst, whenLocal]);

  const swap = { initial: { opacity: 0, y: reduced ? 0 : 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: reduced ? 0 : -8 }, transition: reduced ? { duration: 0 } : t("fast") };

  return (
    <section className="shell pb-[var(--section-y)] pt-36 md:pt-44">
      <Reveal>
        <RevealItem>
          <TransitionLink href="/#contact" className="group t-label inline-flex items-center gap-2 hover:text-text">
            <span className="transition-transform duration-500 group-hover:-translate-x-1">←</span> Back
          </TransitionLink>
        </RevealItem>
        <RevealItem as="p" className="t-label mt-14">
          <span className="text-accent">№ 08</span> · Book a call
        </RevealItem>
        <RevealItem>
          <h1 className="t-display mt-6 [text-wrap:balance]">
            Twenty minutes, <em>no slides.</em>
          </h1>
        </RevealItem>
        <RevealItem as="p" className="t-h3 mt-6 max-w-[44ch] font-normal text-muted">
          A role you&rsquo;re hiring for, a product that needs a designer, or a question about my work. Pick a time that suits you.
        </RevealItem>
      </Reveal>

      <Reveal as="dl" className="mt-14 grid grid-cols-2 gap-6 border-t border-line pt-6 md:grid-cols-4">
        {[
          { k: "Length", v: "20 minutes" },
          { k: "Where", v: "Google Meet" },
          { k: "Hours", v: "Mon to Fri, IST" },
          { k: "Reply", v: "Within a day" },
        ].map((x) => (
          <RevealItem key={x.k}>
            <dt className="t-label mb-2">{x.k}</dt>
            <dd className="text-sm">{x.v}</dd>
          </RevealItem>
        ))}
      </Reveal>

      {/* The quicker route: just call */}
      <Reveal className="mt-12 md:mt-16">
        <RevealItem className="flex flex-col gap-6 rounded-[4px] border border-line bg-surface/60 p-6 md:flex-row md:items-center md:justify-between md:gap-10 md:p-8">
          <div className="min-w-0">
            <p className="t-label"><span className="text-accent">●</span> Prefer to just call?</p>
            <p className="t-body mt-3 max-w-[62ch] text-muted">
              If you&rsquo;d prefer to connect directly, call me anytime at <a href={person.phoneHref} className="whitespace-nowrap text-text underline decoration-line underline-offset-4 transition-colors hover:decoration-accent">{person.phone}</a>. You can skip the booking and I&rsquo;ll happily walk you through my work over a quick call.
            </p>
          </div>
          <Magnetic>
            <a href={person.phoneHref} className="btn-ghost group shrink-0 whitespace-nowrap">
              Call {person.phone} <span className="btn-arrow" aria-hidden>→</span>
            </a>
          </Magnetic>
        </RevealItem>
      </Reveal>

      <p className="t-label mt-16 md:mt-24">Or book a slot</p>
      <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <Reveal className="min-w-0">
          {/* 01 Day */}
          <RevealItem className="border-t border-line pt-6">
            <Step n="01" title="Pick a day" />
            <div className="book-days -mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2" role="radiogroup" aria-label="Day">
              {days.length === 0 && <span className="h-[4.5rem]" />}
              {days.map((x, k) => {
                const date = new Date(Date.UTC(x.y, x.m, x.d, 6));
                const on = day === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setDay(k)}
                    className={`flex w-[4.25rem] shrink-0 flex-col items-center gap-1 rounded-[4px] border py-3 transition-colors active:scale-[0.97] ${on ? "border-text bg-text text-bg" : "border-line hover:border-muted"}`}
                  >
                    <span className={`text-[0.6875rem] uppercase tracking-[0.08em] ${on ? "text-bg/70" : "text-muted"}`}>{istFmt({ weekday: "short" }).format(date)}</span>
                    <span className="font-display text-xl leading-none">{x.d}</span>
                    <span className={`text-[0.6875rem] ${on ? "text-bg/70" : "text-muted"}`}>{istFmt({ month: "short" }).format(date)}</span>
                  </button>
                );
              })}
            </div>
          </RevealItem>

          {/* 02 Time */}
          <RevealItem className="mt-12 border-t border-line pt-6">
            <Step n="02" title="Pick a time" hint={showLocal ? "Shown in IST, with your time below" : "India Standard Time"} />
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5" role="radiogroup" aria-label="Time">
              {SLOTS.map((s, k) => {
                const on = slot === k;
                const disabled = day === null;
                const d = days[day ?? 0] ? at(days[day ?? 0], s) : null;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => setSlot(k)}
                    className={`rounded-[4px] border px-3 py-3 text-left transition-colors active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 ${on ? "border-text bg-text text-bg" : "border-line hover:border-muted"}`}
                  >
                    <span className="block text-sm">{d ? istFmt({ hour: "numeric", minute: "2-digit" }).format(d) : `${s[0]}:${String(s[1]).padStart(2, "0")}`}</span>
                    {showLocal && d && <span className={`mt-0.5 block text-[0.6875rem] ${on ? "text-bg/70" : "text-muted"}`}>{localFmt({ hour: "numeric", minute: "2-digit" }).format(d)} yours</span>}
                  </button>
                );
              })}
            </div>
            {day === null && <p className="t-caption mt-3">Choose a day first.</p>}
          </RevealItem>

          {/* 03 Topic */}
          <RevealItem className="mt-12 border-t border-line pt-6">
            <Step n="03" title="What's it about?" />
            <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Topic">
              {TOPICS.map((x) => {
                const on = topic === x;
                return (
                  <button
                    key={x}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setTopic(x)}
                    className={`rounded-full border px-4 py-2 text-sm transition-colors active:scale-[0.97] ${on ? "border-text bg-text text-bg" : "border-line hover:border-muted"}`}
                  >
                    {x}
                  </button>
                );
              })}
            </div>
          </RevealItem>

          {/* 04 Details */}
          <RevealItem className="mt-12 border-t border-line pt-6">
            <Step n="04" title="Your details" />
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="t-label mb-2 block">Name</span>
                <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" />
              </label>
              <label className="block">
                <span className="t-label mb-2 block">Email</span>
                <input className={field} value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" />
              </label>
              <label className="block sm:col-span-2">
                <span className="t-label mb-2 block">Anything I should know? (optional)</span>
                <textarea className={`${field} min-h-28 resize-y`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="The role, the product, or a link to look at before we talk" />
              </label>
            </div>
          </RevealItem>
        </Reveal>

        {/* Summary */}
        <div className="lg:relative">
          <div className="rounded-[4px] border border-line bg-surface/60 p-6 lg:sticky lg:top-28 md:p-7">
            <AnimatePresence mode="wait" initial={false}>
              {!sent ? (
                <m.div key="summary" {...swap}>
                  <p className="t-label">Your call</p>
                  <p className="t-h3 mt-4 min-h-[2.6em]">{chosen ? whenIst : <span className="text-muted">No time picked yet</span>}</p>
                  {whenLocal && <p className="t-caption mt-1">{whenLocal} where you are</p>}
                  <dl className="mt-6 grid gap-3 border-t border-line pt-5 text-sm">
                    <div className="flex justify-between gap-4"><dt className="text-muted">Length</dt><dd>20 min</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">About</dt><dd className="text-right">{topic}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">With</dt><dd>{person.name}</dd></div>
                  </dl>
                  <div className="mt-7">
                    <Magnetic>
                      <a
                        href={ready && links ? links.cal : undefined}
                        target="_blank"
                        rel="noopener"
                        aria-disabled={!ready}
                        onClick={(e) => (ready ? setSent(true) : e.preventDefault())}
                        className={`btn-primary group w-full justify-center ${ready ? "" : "pointer-events-auto cursor-not-allowed opacity-40"}`}
                      >
                        <span className="live-dot !bg-bg after:!bg-bg" aria-hidden />
                        Send calendar invite
                        <span className="btn-arrow" aria-hidden>→</span>
                      </a>
                    </Magnetic>
                    <p className="t-caption mt-3 min-h-[1.5em] text-center" aria-live="polite">{missing}</p>
                    <a
                      href={ready && links ? links.mail : `mailto:${person.email}`}
                      className="mt-2 block text-center text-sm text-muted underline decoration-line underline-offset-4 transition-colors hover:text-text"
                    >
                      Or send it by email
                    </a>
                  </div>
                </m.div>
              ) : (
                <m.div key="sent" {...swap}>
                  <p className="t-label"><span className="text-accent">●</span> Almost there</p>
                  <p className="t-h3 mt-4">Save the event in the Google Calendar tab that just opened.</p>
                  <p className="t-body mt-3 text-muted">Saving it sends me the invite for {whenIst}. I&rsquo;ll confirm and add a Meet link within a day.</p>
                  <div className="mt-7 grid gap-2">
                    {links && (
                      <a href={links.cal} target="_blank" rel="noopener" className="btn-ghost group justify-center">
                        Open the invite again <span className="btn-arrow" aria-hidden>↗</span>
                      </a>
                    )}
                    <button type="button" onClick={() => setSent(false)} className="py-2 text-sm text-muted transition-colors hover:text-text">
                      Change the time
                    </button>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Step({ n, title, hint }: { n: string; title: string; hint?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 className="flex items-baseline gap-4">
        <span className="t-label text-accent">{n}</span>
        <span className="t-h3">{title}</span>
      </h2>
      {hint && <span className="t-caption">{hint}</span>}
    </div>
  );
}
