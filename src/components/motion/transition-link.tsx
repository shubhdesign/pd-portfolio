"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { animate } from "motion/react";
import type { ComponentProps } from "react";
import { page } from "@/lib/motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * next/link that plays the page exit (sink + fade) before a route change.
 * Same-page hash links and modified clicks fall through to normal behaviour.
 * The enter half lives in app/template.tsx.
 */
export function TransitionLink({ href, onClick, ...props }: ComponentProps<typeof Link>) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();

  return (
    <Link
      href={href}
      {...props}
      onClick={async (e) => {
        onClick?.(e);
        const url = typeof href === "string" ? href : href.pathname ?? "";
        const target = url.split("#")[0] || pathname;
        // A section on this page: scroll to it ourselves. (The router ignores a link to the URL it is
        // already on, e.g. "/#work" while the address already ends in #work, so it would do nothing.)
        const sameHash = url.split("#")[1];
        if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && target === pathname && sameHash) {
          const el = document.getElementById(sameHash);
          if (el) {
            e.preventDefault();
            el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
            if (location.hash !== `#${sameHash}`) history.replaceState(history.state, "", `#${sameHash}`);
            return;
          }
        }
        if (
          e.defaultPrevented ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
          props.target === "_blank" ||
          !url.startsWith("/") ||
          /\.[a-z0-9]+$/i.test(target) || // files (resume.pdf) load normally
          target === pathname
        )
          return;
        e.preventDefault();
        const el = document.getElementById("page");
        const p = page(reduced);
        if (el) await animate(el, p.exit, p.exitTransition).finished;
        const hash = url.split("#")[1];
        // Start the new page at the top, before it appears, so it never sweeps up from the old scroll position
        if (!hash) window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        router.push(url, { scroll: !hash });
        // Hash targets: wait for the new page to mount, then jump to the anchor.
        if (hash) {
          const start = performance.now();
          const seek = () => {
            const target = document.getElementById(hash);
            if (target) target.scrollIntoView({ behavior: "instant" as ScrollBehavior });
            else if (performance.now() - start < 2000) requestAnimationFrame(seek);
          };
          requestAnimationFrame(seek);
        }
      }}
    />
  );
}
