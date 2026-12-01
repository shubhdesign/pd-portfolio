"use client";
import { animate, useInView } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Counts the numeric part of a stat ("128.3%", "₹25 Cr+") up from `from` (default 0) once it
 * scrolls into view, then stops on the real value.
 */
export function CountUp({
  value,
  from = 0,
  duration = 1.6,
  steady = false,
  className = "",
}: {
  value: string;
  from?: number;
  duration?: number;
  /** A gentler curve so every step of a short count (1 → 8) is visible, instead of racing to the end. */
  steady?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduced = useReducedMotion();
  const match = useMemo(() => value.match(/^(\D*)([\d.,]+)(.*)$/), [value]);

  // Once JS runs, park counts that start above zero on their first value until they come into
  // view, so "8" doesn't show first and then drop back to "1".
  useEffect(() => {
    if (inView || reduced || !from || !match || !ref.current) return;
    ref.current.textContent = `${match[1]}${from}${match[3]}`;
  }, [inView, reduced, from, match]);

  useEffect(() => {
    if (!inView || reduced || !match || !ref.current) return;
    const [, pre, num, post] = match;
    const target = parseFloat(num.replace(/,/g, ""));
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const grouped = num.includes(","); // keep "1,300" from turning into "1300" while it counts
    const fmt = (v: number) =>
      grouped ? v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v.toFixed(decimals);
    const el = ref.current;
    const controls = animate(from, target, {
      duration,
      ease: steady ? "easeOut" : [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = `${pre}${fmt(v)}${post}`),
    });
    return () => controls.stop();
  }, [inView, reduced, match, from, duration, steady]);

  // Server + no-JS render the final value; the count only replaces it once visible.
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {value}
    </span>
  );
}
