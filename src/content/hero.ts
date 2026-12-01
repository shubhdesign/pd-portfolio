import { person } from "./site";

export type HeadlineSegment =
  | { text: string; italic?: boolean; muted?: boolean; mark?: boolean }
  | { break: true };

export const hero = {
  eyebrow: person.status,
  // TODO: H1 option A. Swap for B or C by editing these segments.
  //   B: "An AI-first product designer." / "Figma for the thinking, AI for the velocity."
  //   C: "I design products with AI in the loop, end to end."
  headline: [
    { text: "Design built at" },
    { text: "AI speed.", italic: true },
    { break: true },
    { text: "Without losing the", muted: true },
    { text: "craft.", italic: true, mark: true },
  ] satisfies HeadlineSegment[] as HeadlineSegment[],
  // TODO: tighten copy
  intro:
    "Product design manager, 8+ years across fintech, edtech and commerce. AI runs through my whole loop, from research synthesis to working prototypes, but the screens are still designed, not generated.",
  proof: [
    "Problem framing",
    "Interaction design",
    "Experiment design & A/B testing",
    "Usability testing",
    "Motion & micro-interactions",
    "Claude-driven workflows",
    "Design QA & developer handoff",
  ],
  portrait: {
    src: "/shubham-soni.png",
    // Colour original shown on hover. Must be the same shot and crop as `src`. TODO: add the file
    colorSrc: undefined as string | undefined,
    alt: "Shubham Soni, smiling, with a beard and a dark button-up shirt, photographed in black and white against a black background",
  },
  // "AI at work" card on the portrait. Steps alternate tools; edit freely. TODO: tune copy
  workflow: [
    { tool: "claude", label: "Claude", action: "Turning research into user stories" },
    { tool: "figma", label: "Figma", action: "Shaping the end-to-end journey" },
    { tool: "claude", label: "Claude", action: "Exploring user scenarios and edge cases" },
    { tool: "make", label: "Make", action: "AI-assisted prototyping with micro-interactions" },
    { tool: "claude", label: "Claude", action: "Drafting specs for every screen state" },
    { tool: "figma", label: "Figma", action: "Refining interaction states and motion" },
  ] as { tool: "figma" | "claude" | "make"; label: string; action: string }[],
  ctaPrimary: { label: "See selected work", href: "/#work" },
  ctaSecondary: { label: "Let's talk", href: "/#contact" },
};
