/**
 * Selected work. Add a project by adding one object to `projects`.
 * - Projects show in one horizontal carousel. `featured: true` puts it first
 *   (first match wins; if a filter hides it, the first visible project leads).
 * - `status` sets the card badge: "live", "in-development" or "upcoming".
 * - Give it a case study in src/content/cases.ts, or set `external` to link out.
 * - Images live in /public/work:
 *     cover  ~2000×1000 (2:1)  top of the case page
 *     covers optional; extra images after `cover`, shown whole (any ratio, ~16:10 fits best). With any, the top of the case page becomes a scroller
 *     card   ~1200×1500 (4:5)  carousel card; keep the subject in the top half, text sits over the bottom
 *     thumb  4:3, "Next case" link at the bottom of a case page (uses the card image)
 */
export type Project = {
  slug: string;
  index: string; // "01"
  title: string;
  summary: string; // one line
  tags: string[];
  year: string;
  role: string;
  sector: string;
  cover: string;
  covers?: string[]; // extra first-fold images, shown after `cover` in a scroller
  /** Optional animated first slide: one real screen (an export of the screen alone) in a 3D phone. */
  coverPhone?: { src: string; width: number; height: number; alt: string };
  card: string;
  thumb: string;
  featured: boolean;
  /** Badge on the card: "live" (shipped and in use), "in-development" (being built) or "upcoming" (not live yet). Omit for none. */
  status?: "live" | "in-development" | "upcoming";
  external?: string; // link out instead of an internal case page
};

export const filters = ["All", "Android", "iOS"] as const;
export type Filter = (typeof filters)[number];

export const projects: Project[] = [
  {
    slug: "embedded-insurance",
    index: "01",
    title: "Embedded Insurance",
    summary: "Adding a small insurance plan to a loan offer, without putting the loan itself at risk.",
    tags: ["Fintech", "Android"],
    year: "2026",
    role: "Product Designer, design owner",
    sector: "Lending",
    cover: "/work/embedded-insurance-cover.jpg",
    covers: ["/work/embedded-insurance-cover-2.png", "/work/embedded-insurance-cover-3.png"],
    card: "/work/cards/embedded-insurance.webp",
    thumb: "/work/cards/embedded-insurance.webp",
    featured: true,
    status: "live",
  },
  {
    slug: "upi-autopay",
    index: "02",
    title: "UPI AutoPay",
    summary: "Rebuilding EMI AutoPay setup around the choice borrowers were already making.",
    tags: ["Fintech", "Android"],
    year: "2026",
    role: "Product Designer, design owner",
    sector: "Payments",
    cover: "/work/upi-autopay-cover.jpg",
    // First slide of the cover: the real first screen in a floating 3D phone
    coverPhone: {
      src: "/work/upi-flow/01-landing.png",
      width: 1080,
      height: 2400,
      alt: "The UPI AutoPay journey in a phone, from choosing Google Pay to AutoPay being active: select a UPI app, confirm the AutoPay EMI details and consent, approve in Google Pay with the UPI PIN, then see AutoPay set up and move on to getting the loan amount.",
    },
    card: "/work/cards/upi-autopay.webp",
    thumb: "/work/cards/upi-autopay.webp",
    featured: false,
    status: "live",
  },
  {
    slug: "video-kyc-ios",
    index: "03",
    title: "Video KYC on iOS",
    summary: "Making identity verification clearer and more predictable for people taking a loan on their phone.",
    tags: ["Fintech", "iOS"],
    year: "2026",
    role: "Product Designer, design owner",
    sector: "Identity",
    // Cover slides, exported from Figma at 2x and stored as lossless WebP (pixel-identical to the PNG export)
    cover: "/work/vkyc/01-hero.webp",
    covers: ["/work/vkyc/02-screens.webp", "/work/vkyc/03-flow.webp"],
    card: "/work/cards/video-kyc-ios.webp",
    thumb: "/work/cards/video-kyc-ios.webp",
    featured: false,
    status: "live",
  },
  {
    slug: "refer-earn",
    index: "04",
    title: "Refer & Earn Revamp",
    summary: "Showing people what a referral is worth before they share, so they share more than once.",
    tags: ["Fintech", "iOS"],
    year: "2026",
    role: "Product Designer, design owner",
    sector: "Growth",
    // The cover is the live prototype in a phone (RneDemo); the card doubles as the "Next case" thumbnail
    cover: "/work/cards/refer-earn-cover.webp",
    card: "/work/cards/refer-earn-cover.webp",
    thumb: "/work/cards/refer-earn-cover.webp",
    featured: false,
    status: "in-development",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
