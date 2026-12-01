/**
 * Selected work. Add a project by adding one object to `projects`.
 * - Projects show in one horizontal carousel. `featured: true` puts it first with a badge
 *   (first match wins; if a filter hides it, the first visible project leads).
 * - Give it a case study in src/content/cases.ts, or set `external` to link out.
 * - Images live in /public/work:
 *     cover  ~2000×1000 (2:1)  top of the case page
 *     covers optional; extra images after `cover`, shown whole (any ratio, ~16:10 fits best). With any, the top of the case page becomes a scroller
 *     card   ~1200×1500 (4:5)  carousel card; keep the subject in the top half, text sits over the bottom
 *     thumb  ~960×720  (4:3)   "Next case" link at the bottom of a case page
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
  /** Wide Figma boards shown whole, framed, right after the first slide (exact exports, never cropped). */
  coverBoards?: { src: string; width: number; height: number; alt: string }[];
  card: string;
  thumb: string;
  featured: boolean;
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
    card: "/work/embedded-insurance-card.jpg",
    thumb: "/work/embedded-insurance-thumb.jpg",
    featured: true,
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
    coverBoards: [
      {
        src: "/work/upi-autopay-flow-board.png",
        width: 4020,
        height: 1700,
        alt: "The UPI AutoPay journey on seven phones: Loan Approval, UPI App Selection with Google Pay chosen, Mandate Review, UPI App Redirection, AutoPay Setup Pending, AutoPay Setup Failure and AutoPay Setup Success, with a marker showing the flow starts from Proceed on the loan approval screen.",
      },
    ],
    covers: ["/work/upi-autopay-cover-2.jpg"],
    card: "/work/upi-autopay-card.jpg",
    thumb: "/work/upi-autopay-thumb.jpg",
    featured: false,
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
    cover: "/work/video-kyc-ios-cover.jpg",
    covers: ["/work/video-kyc-ios-cover-2.jpg", "/work/video-kyc-ios-cover-3.jpg"],
    card: "/work/video-kyc-ios-card.jpg",
    thumb: "/work/video-kyc-ios-thumb.jpg",
    featured: false,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
