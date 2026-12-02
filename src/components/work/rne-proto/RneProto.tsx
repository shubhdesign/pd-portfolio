"use client";
/* eslint-disable @typescript-eslint/no-unused-vars, @next/next/no-img-element, react-hooks/exhaustive-deps, react-hooks/refs, react-hooks/set-state-in-effect --
   The Refer & Earn 2.0 prototype exactly as built in Figma Make ("Refer & Earn 2.0 Proto"), ported with as
   few changes as possible so every screen and interaction matches the original:
   - routes live in component state instead of the URL hash, so the demo never touches the page address,
   - phone-* classes are rnp-* (the portfolio has its own .phone-screen) and the CSS is scoped to .rne,
   - viewport units are converted to the prototype's 360 x 800 screen,
   - the "Loading states" entry is left out, the share sheet never opens, and the body is never scroll-locked,
   - pointer capture is optional, so the portfolio's demo hand can drag the ruler.
   Everything else (screens, copy, timings, easings, confetti, sheets) is unchanged. */
import "./rne-proto.css";
import {
  createContext,
  useEffect,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { createPortal } from "react-dom";

const assetPathPrefix = "/work/rne-proto";
const assets = {
  back: `${assetPathPrefix}/b27bd.svg`,
  cashbackFlourish: `${assetPathPrefix}/referral-cashback-flourish.png`,
  referralPageBack: `${assetPathPrefix}/referral-page-back.svg`,
  referralPageCashbackLeft: `${assetPathPrefix}/referral-page-cashback-left.png`,
  referralPageCashbackRight: `${assetPathPrefix}/referral-page-cashback-right.png`,
  referralPageStepDividerFirst: `${assetPathPrefix}/referral-page-step-divider-first.svg`,
  referralPageStepDividerSecond: `${assetPathPrefix}/referral-page-step-divider-second.svg`,
  referralPageStepLoan: `${assetPathPrefix}/referral-page-step-loan.png`,
  referralPageStepRefer: `${assetPathPrefix}/referral-page-step-refer.png`,
  referralPageStepReward: `${assetPathPrefix}/referral-page-step-reward.png`,
  referralPageStepShadow: `${assetPathPrefix}/referral-page-step-shadow.svg`,
  referralPageTaglineStar: `${assetPathPrefix}/referral-page-tagline-star.svg`,
  referralSoftkeyButtons: `${assetPathPrefix}/referral-softkey-buttons.svg`,
  referralShareArtwork: `${assetPathPrefix}/referral-hero-new.webp`,
  headline: `${assetPathPrefix}/referral-hero-invite-cash.png`,
  dashboardHeadline: `${assetPathPrefix}/referral-hero-gift.png`,
  refer: `${assetPathPrefix}/b535e.webp`,
  loan: `${assetPathPrefix}/bc5f8.webp`,
  reward: `${assetPathPrefix}/9ab98.webp`,
  shadow: `${assetPathPrefix}/d679c.svg`,
  divider: `${assetPathPrefix}/fe66f.svg`,
  referralStepDividerFirst: `${assetPathPrefix}/referral-step-divider-first.svg`,
  referralStepDividerSecond: `${assetPathPrefix}/referral-step-divider-second.svg`,
  taglineStar: `${assetPathPrefix}/3c5c9.svg`,
  referralHelp: `${assetPathPrefix}/referral-help.svg`,
  referralChevron: `${assetPathPrefix}/referral-chevron.svg`,
  referralSupportDivider: `${assetPathPrefix}/referral-support-divider.svg`,
  homeLogo: `${assetPathPrefix}/home-brand-logo.svg`,
  homeAlert: `${assetPathPrefix}/home-alert.svg`,
  homeAlertBadge: `${assetPathPrefix}/home-alert-badge.svg`,
  homeMoney: `${assetPathPrefix}/home-money-single.webp`,
  homePremiumLoan: `${assetPathPrefix}/home-premium-loan.webp`,
  homePartnerPref: `${assetPathPrefix}/home-partner-pref.svg`,
  homePartnerUpswing: `${assetPathPrefix}/home-partner-upswing.webp`,
  homePartnerIncred: `${assetPathPrefix}/home-partner-incred.svg`,
  homePartnerMuthoot: `${assetPathPrefix}/home-partner-muthoot.svg`,
  homePartnerRing: `${assetPathPrefix}/home-partner-ring.svg`,
  homeInsurance: `${assetPathPrefix}/home-insurance.webp`,
  homeReferEarn: `${assetPathPrefix}/home-refer-earn.webp`,
  homeInsuranceShadow: `${assetPathPrefix}/home-insurance-shadow.svg`,
  homeReferShadow: `${assetPathPrefix}/home-refer-shadow.svg`,
  homeInsuranceAccent: `${assetPathPrefix}/home-insurance-accent.svg`,
  homeReferAccent: `${assetPathPrefix}/home-refer-accent.svg`,
  homeSafeBase: `${assetPathPrefix}/home-safe-base.svg`,
  homeSafeOverlay: `${assetPathPrefix}/home-safe-overlay.svg`,
  homeChevron: `${assetPathPrefix}/home-chevron.svg`,
  homeNavHome: `${assetPathPrefix}/home-nav-home.svg`,
  homeNavPay: `${assetPathPrefix}/home-nav-pay.svg`,
  homeNavEarn: `${assetPathPrefix}/home-nav-earn.svg`,
  homeNavMenu: `${assetPathPrefix}/home-nav-menu.svg`,
  homeDot: `${assetPathPrefix}/home-dot.svg`,
  loanFlowEarningsStar: `${assetPathPrefix}/loan-flow-earnings-star.svg`,
  loanFlowEarningsUnderline: `${assetPathPrefix}/loan-flow-earnings-underline.svg`,
  loanFlowHeroAccent: `${assetPathPrefix}/loan-flow-hero-accent.png`,
  loanFlowHeroAccentShadow: `${assetPathPrefix}/loan-flow-hero-accent-shadow.svg`,
  referralHeroTitle: `${assetPathPrefix}/referral-hero-title.png`,
  unfold: `${assetPathPrefix}/1ef53.svg`,
  entryCoin: `${assetPathPrefix}/441af.webp`,
  entryArrow: `${assetPathPrefix}/909b8.svg`,
  coinConfettiAngled: `${assetPathPrefix}/coin-confetti-angled.webp`,
  coinConfettiFront: `${assetPathPrefix}/coin-confetti-front.webp`,
  dashboardCoins: `${assetPathPrefix}/c3e46.webp`,
  dashboardShadow: `${assetPathPrefix}/c5c10.svg`,
  dashboardStar: `${assetPathPrefix}/566cd.svg`,
  dashboardDivider: `${assetPathPrefix}/ec48c.svg`,
  dashboardEarnedChevron: `${assetPathPrefix}/dashboard-earned-chevron.svg`,
  faqCollapse: `${assetPathPrefix}/faq-collapse.svg`,
  faqDivider: `${assetPathPrefix}/faq-divider.svg`,
  faqExpand: `${assetPathPrefix}/faq-expand.svg`,
  totalEarningsCheck: `${assetPathPrefix}/84b12.svg`,
  totalEarningsClose: `${assetPathPrefix}/03b1a.svg`,
  totalEarningsCoins: `${assetPathPrefix}/c3e46.png`,
};

const MIN_LOAN = 1_000;
const MAX_LOAN = 200_000;
const LOAN_STEP = 500;
const RULER_TICKS = 121;
const RULER_WIDTH = 1_200;
const AppShellOverlayContext = createContext<HTMLDivElement | null>(null);

type Particle = {
  delay: number;
  id: number;
  image: string;
  size: number;
  x: number;
  y: number;
  rotation: number;
};

function calculateEarnings(loan: number) {
  return loan * 0.05;
}

function formatLoan(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function MoneyConfetti({ trigger }: { trigger: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    if (!trigger) return;

    const celebrationWidth = Math.min(window.innerWidth, 640);
    setParticles(
      Array.from({ length: 12 }, (_, index) => {
        return {
          delay: Math.random() * 90,
          id: nextId.current++,
          image:
            index % 2
              ? assets.coinConfettiAngled
              : assets.coinConfettiFront,
          size: 18 + Math.random() * 10,
          x:
            (index / 11 - 0.5) * (celebrationWidth - 48) +
            (Math.random() - 0.5) * 14,
          y: -70 + Math.random() * 145,
          rotation: (Math.random() - 0.5) * 240,
        };
      }),
    );

    const timeout = window.setTimeout(() => setParticles([]), 1_500);
    return () => window.clearTimeout(timeout);
  }, [trigger]);

  return (
    <div
      className="pointer-events-none fixed left-1/2 top-[44%] z-[45] h-[240px] w-full max-w-[640px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
      aria-hidden="true"
    >
      {particles.map((particle) => (
        <img
          alt=""
          className="coin-particle"
          key={particle.id}
          src={particle.image}
          style={
            {
              width: particle.size,
              height: particle.size,
              "--particle-x": `${particle.x}px`,
              "--particle-y": `${particle.y}px`,
              "--particle-rotation": `${particle.rotation}deg`,
              animationDelay: `${particle.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

type StepProps = {
  image: string;
  imageWidth: number;
  imageHeight: number;
  title: string;
  description: string;
  divider?: boolean;
  dividerImage?: string;
};

function ReferralStep({
  image,
  imageWidth,
  imageHeight,
  title,
  description,
  divider = false,
  dividerImage = assets.divider,
}: StepProps) {
  return (
    <div className="w-full">
      <div className="flex items-center gap-4 pl-4">
        <div className="flex w-[50px] shrink-0 flex-col items-center justify-end">
          <img
            alt=""
            decoding="async"
            height={imageHeight}
            loading="lazy"
            src={image}
            style={{ width: imageWidth, height: imageHeight }}
            width={imageWidth}
          />
          <div className="relative h-1 w-[50px]">
            <img
              alt=""
              className="absolute left-[-6px] top-[-6px]"
              height="16"
              src={assets.referralPageStepShadow}
              width="62"
            />
          </div>
        </div>
        <div className="min-w-0 max-w-[197px] flex-1">
          <p
            className="text-[14px] leading-5 text-[#131e29]"
            style={{
              fontFamily: "'Roboto:SemiBold'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 600,
            }}
          >
            {title}
          </p>
          <p
            className="text-[12px] leading-4 text-[#414a52]"
            style={{
              fontFamily: "'Roboto:Regular'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 400,
            }}
          >
            {description}
          </p>
        </div>
      </div>
      {divider && (
        <div className="mt-4 h-px w-full overflow-hidden">
          <img alt="" height="1" src={dividerImage} width="320" />
        </div>
      )}
    </div>
  );
}

function ReferralSupportRow({
  divider = false,
  label,
}: {
  divider?: boolean;
  label: string;
}) {
  return (
    <div className="flex w-full flex-col">
      <div className="flex h-14 w-full items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center">
            <img alt="" src={assets.referralHelp} />
          </span>
          <p
            className="min-w-0 flex-1 truncate text-[16px] leading-6 text-[#131e29]"
            style={{
              fontFamily: "'Roboto:SemiBold'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 600,
            }}
          >
            {label}
          </p>
        </div>
        <span className="flex size-6 shrink-0 items-center justify-center">
          <img
            alt=""
            height="24"
            src={assets.referralChevron}
            width="24"
          />
        </span>
      </div>
      {divider && (
        <div className="h-px w-full overflow-hidden">
          <img
            alt=""
            className="block max-w-full"
            height="1"
            src={assets.referralSupportDivider}
            width="296"
          />
        </div>
      )}
    </div>
  );
}

type ExistingReferral = {
  creditedOn?: string;
  disbursedOn?: string;
  initial: string;
  joinedOn?: string;
  name: string;
  loan?: "Cash" | "Level-up";
  reward?: number;
};

const joinedReferrals: ExistingReferral[] = [
  { initial: "S", joinedOn: "20 Sep 2026", name: "Shubham" },
  { initial: "N", joinedOn: "05 Oct 2026", name: "Nishant" },
  { initial: "J", joinedOn: "22 Aug 2026", name: "Judy" },
  { initial: "A", joinedOn: "11 Jul 2026", name: "Aditi" },
  { initial: "R", joinedOn: "06 Jul 2026", name: "Rahul" },
  { initial: "X", joinedOn: "08 Jun 2026", name: "XXXXXX1234" },
  { initial: "V", joinedOn: "01 Jun 2026", name: "Vikram" },
  { initial: "S", joinedOn: "15 May 2026", name: "Sneha" },
  { initial: "X", joinedOn: "23 May 2026", name: "XXXXXX1234" },
  { initial: "K", joinedOn: "30 Apr 2026", name: "Kiran" },
  { initial: "J", joinedOn: "20 Apr 2026", name: "Jaya" },
  { initial: "X", joinedOn: "05 Mar 2026", name: "XXXXXX1234" },
  { initial: "N", joinedOn: "12 Feb 2026", name: "Nisha" },
  { initial: "R", joinedOn: "18 Jan 2026", name: "Ravi" },
  { initial: "P", joinedOn: "27 Dec 2025", name: "Pooja" },
];

const disbursedReferrals: ExistingReferral[] = [
  {
    creditedOn: "20 Sep 2026",
    disbursedOn: "20 Sep 2026",
    initial: "S",
    joinedOn: "18 Sep 2026",
    loan: "Cash",
    name: "Shubham",
    reward: 600,
  },
  {
    creditedOn: "10 Sep 2026",
    disbursedOn: "10 Sep 2026",
    initial: "N",
    joinedOn: "07 Sep 2026",
    loan: "Level-up",
    name: "Nishant",
    reward: 300,
  },
  {
    creditedOn: "30 Aug 2026",
    disbursedOn: "30 Aug 2026",
    initial: "J",
    joinedOn: "26 Aug 2026",
    loan: "Level-up",
    name: "Judy",
    reward: 300,
  },
  {
    creditedOn: "14 Aug 2026",
    disbursedOn: "14 Aug 2026",
    initial: "S",
    joinedOn: "10 Aug 2026",
    loan: "Level-up",
    name: "Surbhi",
    reward: 300,
  },
  {
    creditedOn: "12 Aug 2026",
    disbursedOn: "12 Aug 2026",
    initial: "J",
    joinedOn: "08 Aug 2026",
    loan: "Level-up",
    name: "Jay",
    reward: 300,
  },
  {
    creditedOn: "25 Jul 2026",
    disbursedOn: "25 Jul 2026",
    initial: "A",
    joinedOn: "21 Jul 2026",
    loan: "Cash",
    name: "Aditi",
    reward: 600,
  },
  {
    creditedOn: "20 Jul 2026",
    disbursedOn: "20 Jul 2026",
    initial: "R",
    joinedOn: "16 Jul 2026",
    loan: "Level-up",
    name: "Rahul",
    reward: 300,
  },
  {
    creditedOn: "05 Jul 2026",
    disbursedOn: "05 Jul 2026",
    initial: "M",
    joinedOn: "01 Jul 2026",
    loan: "Cash",
    name: "Meera",
    reward: 600,
  },
  {
    creditedOn: "01 Jul 2026",
    disbursedOn: "01 Jul 2026",
    initial: "V",
    joinedOn: "27 Jun 2026",
    loan: "Level-up",
    name: "Vikram",
    reward: 300,
  },
];

const joinedReferralCount = 20;
const earnedReferralCount = Math.min(
  disbursedReferrals.length,
  joinedReferralCount,
);
const onceReferredRewardAmounts = [435, 324, 228, 120];

function applyOnceReferredRewards(referrals: ExistingReferral[]) {
  return referrals.map((referral, index) => ({
    ...referral,
    reward:
      onceReferredRewardAmounts[index % onceReferredRewardAmounts.length],
  }));
}

function applyNumberOfFriendsRewards(referrals: ExistingReferral[]) {
  return referrals.map((referral) => ({
    ...referral,
    reward: referral.loan === "Cash" ? 1_000 : 200,
  }));
}

function DisbursedReferralSheet({
  animateLoadedContent = false,
  isLoading = false,
  onClose,
  referral,
  showLoanType = true,
}: {
  animateLoadedContent?: boolean;
  isLoading?: boolean;
  onClose: () => void;
  referral: ExistingReferral;
  showLoanType?: boolean;
}) {
  const appShellOverlay = useContext(AppShellOverlayContext);
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const entranceFrameRef = useRef<number | null>(null);
  const reduceMotionRef = useRef(false);
  const loanName =
    referral.loan === "Level-up" ? "Level-up loan" : "Cash loan";
  const timeline = [
    `Referral joined on ${referral.joinedOn}`,
    `Loan disbursed on ${referral.disbursedOn}`,
    `Cash back credited on ${referral.creditedOn}`,
  ];

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotionRef.current) {
      setIsVisible(true);
    } else {
      entranceFrameRef.current = window.requestAnimationFrame(() => {
        entranceFrameRef.current = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    }

    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      closeSheet();
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      if (entranceFrameRef.current !== null) {
        window.cancelAnimationFrame(entranceFrameRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function closeSheet() {
    if (isClosing || closeTimerRef.current !== null) return;

    if (reduceMotionRef.current) {
      onClose();
      return;
    }

    setIsClosing(true);
    setIsVisible(false);
    closeTimerRef.current = window.setTimeout(onClose, 300);
  }

  const sheet = (
    <div
      aria-labelledby="referral-reward-title"
      aria-modal="true"
      className={`${appShellOverlay ? "absolute" : "fixed"} pointer-events-auto inset-0 z-50 flex items-end justify-center ${
        isClosing ? "pointer-events-none" : ""
      }`}
      role="dialog"
    >
      <button
        aria-label="Close referral details"
        className="absolute inset-0 bg-[#131e29]/45 backdrop-blur-[2px]"
        onClick={closeSheet}
        style={{
          opacity: isVisible ? 1 : 0,
          transition: reduceMotionRef.current
            ? "none"
            : `opacity ${isClosing ? 260 : 340}ms ease`,
          willChange: "opacity",
        }}
        type="button"
      />
      <section
        aria-busy={isLoading}
        className="relative z-10 max-h-[88%] w-full max-w-[640px] overflow-y-auto rounded-t-[20px] border border-[#dcdddf] bg-white shadow-[0_0_8px_rgba(0,0,0,0.12)]"
        style={{
          opacity: isVisible ? 1 : 0.98,
          transform: isVisible
            ? "translate3d(0, 0, 0)"
            : "translate3d(0, 100%, 0)",
          transition: reduceMotionRef.current
            ? "none"
            : isClosing
              ? "transform 300ms cubic-bezier(0.4, 0, 1, 1), opacity 220ms ease-in"
              : "transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease-out",
          willChange: "transform, opacity",
        }}
      >
        <div aria-hidden="true" className="h-10" />

        {isLoading && (
          <div
            aria-label="Referral details loading"
            className="absolute inset-0 z-20 flex flex-col bg-white px-5 pt-10"
            role="status"
          >
            <div className="flex flex-col items-center gap-3">
              <LoadingBlock className="size-10 rounded-full" />
              <LoadingBlock className="h-9 w-24" />
              <LoadingBlock className="h-3.5 w-36" />
              <LoadingBlock className="mt-2 h-7 w-40 rounded-2xl" />
            </div>
            <div className="my-5 h-px w-full bg-[#f5f5f5]" />
            <div className="flex flex-col gap-5">
              {[0, 1, 2].map((item) => (
                <div className="flex items-center gap-3" key={item}>
                  <LoadingBlock className="size-6 shrink-0 rounded-full" />
                  <LoadingBlock
                    className={`h-3.5 ${item === 1 ? "w-44" : "w-36"}`}
                  />
                </div>
              ))}
            </div>
            <LoadingBlock className="mt-6 h-12 w-full rounded-md" />
          </div>
        )}

        <div
          className={`flex flex-col gap-4 px-5 ${
            animateLoadedContent && !isLoading ? "loaded-content-enter" : ""
          }`}
        >
          <div className="flex flex-col items-center gap-2">
            <span
              className="reward-success-tick relative block size-10 shrink-0"
              aria-hidden="true"
            >
              <img
                alt=""
                className="absolute inset-0 block size-10"
                height="40"
                src="/work/rne-proto/referral-sheet-24702.svg"
                width="40"
              />
              <img
                alt=""
                className="absolute inset-0 block size-10"
                height="40"
                src="/work/rne-proto/referral-sheet-91ec7.svg"
                width="40"
              />
            </span>

            <div className="flex w-full flex-col items-center gap-1 pb-1">
              <h2
                className="w-full text-center text-[36px] leading-[44px] text-[#131e29]"
                id="referral-reward-title"
                style={{
                  fontFamily: "'Roboto:Bold'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 700,
                }}
              >
                +₹{referral.reward}
              </h2>
              <p
                className="w-full text-center text-[14px] leading-[18px] text-[#11a25b]"
                style={{
                  fontFamily: "'Roboto:Regular'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 400,
                }}
              >
                Credited to your wallet
              </p>
            </div>
          </div>

          <div className="flex w-full justify-center">
            <div className="flex items-center gap-1 rounded-2xl border border-[#dcdddf] bg-[#f5f5f5] px-3 py-1">
              <span
                className="text-[14px] leading-[18px] text-[#131e29]"
                style={{
                  fontFamily: "'Roboto:Regular'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 400,
                }}
              >
                {referral.name}
              </span>
              {showLoanType && (
                <>
                  <img
                    alt=""
                    className="block size-1"
                    height="4"
                    src="/work/rne-proto/referral-sheet-1343e.svg"
                    width="4"
                  />
                  <span
                    className="text-[14px] leading-[18px] text-[#131e29]"
                    style={{
                      fontFamily: "'Roboto:Regular'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 400,
                    }}
                  >
                    {loanName}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="h-px w-full bg-[#f5f5f5]" />

          <div className="flex w-full flex-col gap-4">
            {timeline.map((item, index) => (
              <div className="relative flex items-center gap-2" key={item}>
                <span
                  aria-hidden="true"
                  className="relative block size-6 shrink-0"
                >
                  <img
                    alt=""
                    className="absolute inset-0 block size-6"
                    height="24"
                    src="/work/rne-proto/referral-sheet-17ce2.svg"
                    width="24"
                  />
                  <img
                    alt=""
                    className="absolute inset-0 block size-6"
                    height="24"
                    src="/work/rne-proto/referral-sheet-5a9b0.svg"
                    width="24"
                  />
                </span>
                {index < timeline.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-3 top-6 flex h-[22px] w-0 items-center justify-center"
                  >
                    <span className="block shrink-0 rotate-90">
                      <img
                        alt=""
                        className="block h-px w-[22px]"
                        height="1"
                        src="/work/rne-proto/referral-sheet-5f783.svg"
                        width="22"
                      />
                    </span>
                  </span>
                )}
                <p
                  className="min-w-0 text-[14px] leading-[18px] text-[#131e29]"
                  style={{
                    fontFamily: "'Roboto:Regular'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 400,
                  }}
                >
                  {item}
                </p>
              </div>
            ))}
            <div aria-hidden="true" className="h-px" />
          </div>
        </div>

        <div
          className={`flex w-full px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] ${
            animateLoadedContent && !isLoading ? "loaded-content-enter" : ""
          }`}
        >
          <button
            className="flex h-12 w-full items-center justify-center rounded-[6px] bg-[#fa823b] px-5 text-[16px] leading-5 text-white transition-colors hover:bg-[#ee7430] active:bg-[#df6725] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b]"
            onClick={closeSheet}
            style={{
              fontFamily: "'Roboto:SemiBold'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 600,
            }}
            type="button"
          >
            Done
          </button>
        </div>
      </section>
    </div>
  );

  return appShellOverlay ? createPortal(sheet, appShellOverlay) : sheet;
}

const whatsappContacts = [
  {
    color: "#7b61c9",
    initial: "A",
    name: "Ananya",
    number: "+91 98765 43210",
  },
  {
    color: "#d66a45",
    initial: "R",
    name: "Rahul",
    number: "+91 98204 71835",
  },
  {
    color: "#368a77",
    initial: "P",
    name: "Priya",
    number: "+91 99672 40158",
  },
  {
    color: "#3976b9",
    initial: "K",
    name: "Karan",
    number: "+91 98190 63524",
  },
];

function WhatsAppShareFlow({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  const appShellOverlay = useContext(AppShellOverlayContext);
  const [selectedContact, setSelectedContact] = useState<
    (typeof whatsappContacts)[number] | null
  >(null);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    if (!isSent) return;
    const returnTimer = window.setTimeout(onClose, 850);
    return () => window.clearTimeout(returnTimer);
  }, [isSent, onClose]);

  const screen = (
    <section
      aria-label="WhatsApp share"
      className={`${appShellOverlay ? "absolute" : "fixed"} whatsapp-share-screen pointer-events-auto inset-0 z-[90] flex flex-col overflow-hidden bg-white text-[#111b21]`}
    >
      {!selectedContact ? (
        <>
          <header className="shrink-0 bg-[#075e54] text-white shadow-sm">
            <div className="flex h-14 items-center gap-2 px-2">
              <button
                aria-label="Close WhatsApp"
                className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                onClick={onClose}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="24"
                  viewBox="0 0 24 24"
                  width="24"
                >
                  <path
                    d="m15 18-6-6 6-6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </button>
              <div className="min-w-0 flex-1">
                <h2 className="text-[18px] font-medium leading-6">Send to…</h2>
                <p className="text-[12px] leading-4 text-white/80">
                  Select a contact
                </p>
              </div>
              <svg
                aria-hidden="true"
                fill="none"
                height="22"
                viewBox="0 0 24 24"
                width="22"
              >
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
                <path d="m16 16 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
              </svg>
              <svg
                aria-hidden="true"
                fill="currentColor"
                height="22"
                viewBox="0 0 24 24"
                width="22"
              >
                <circle cx="12" cy="5" r="1.6" />
                <circle cx="12" cy="12" r="1.6" />
                <circle cx="12" cy="19" r="1.6" />
              </svg>
            </div>
          </header>

          <div className="mobile-app-scrollbar flex-1 overflow-y-auto">
            <p className="px-5 pb-2 pt-5 text-[13px] font-medium uppercase tracking-[0.7px] text-[#008069]">
              Frequently contacted
            </p>
            {whatsappContacts.map((contact) => (
              <button
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#f5f6f6] focus-visible:bg-[#f5f6f6] focus-visible:outline-none"
                key={contact.number}
                onClick={() => setSelectedContact(contact)}
                type="button"
              >
                <span
                  className="flex size-12 shrink-0 items-center justify-center rounded-full text-[19px] font-medium text-white"
                  style={{ backgroundColor: contact.color }}
                >
                  {contact.initial}
                </span>
                <span className="min-w-0 flex-1 border-b border-[#eef0f1] py-1.5">
                  <span className="block text-[16px] leading-6">
                    {contact.name}
                  </span>
                  <span className="block text-[13px] leading-5 text-[#667781]">
                    {contact.number}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="shrink-0 border-t border-[#e9edef] bg-[#f7f8f8] px-5 py-3 text-center text-[12px] leading-4 text-[#667781]">
            Your contacts are end-to-end encrypted
          </div>
        </>
      ) : (
        <>
          <header className="shrink-0 bg-[#075e54] text-white shadow-sm">
            <div className="flex h-14 items-center gap-1 px-1">
              <button
                aria-label="Back to contacts"
                className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                onClick={() => {
                  setIsSent(false);
                  setSelectedContact(null);
                }}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="24"
                  viewBox="0 0 24 24"
                  width="24"
                >
                  <path
                    d="m15 18-6-6 6-6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </button>
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-[15px] font-medium text-white"
                style={{ backgroundColor: selectedContact.color }}
              >
                {selectedContact.initial}
              </span>
              <span className="ml-1 min-w-0 flex-1">
                <span className="block truncate text-[16px] font-medium leading-5">
                  {selectedContact.name}
                </span>
                <span className="block truncate text-[11px] leading-4 text-white/80">
                  {selectedContact.number}
                </span>
              </span>
              <svg
                aria-hidden="true"
                fill="none"
                height="22"
                viewBox="0 0 24 24"
                width="22"
              >
                <path
                  d="M15.5 7.5 20 5v14l-4.5-2.5M4 7.5h11v9H4z"
                  stroke="currentColor"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <svg
                aria-hidden="true"
                className="mx-2"
                fill="currentColor"
                height="22"
                viewBox="0 0 24 24"
                width="22"
              >
                <circle cx="12" cy="5" r="1.6" />
                <circle cx="12" cy="12" r="1.6" />
                <circle cx="12" cy="19" r="1.6" />
              </svg>
            </div>
          </header>

          <div className="whatsapp-chat-bg relative flex flex-1 flex-col justify-end overflow-hidden px-3 py-3">
            <div className="mb-auto self-center rounded-md bg-[#fff4c6] px-3 py-1.5 text-center text-[11px] leading-4 text-[#54656f] shadow-sm">
              Messages are end-to-end encrypted.
            </div>

            <div
              className={`max-w-[88%] self-end overflow-hidden rounded-lg bg-[#d9fdd3] shadow-[0_1px_1px_rgba(11,20,26,0.18)] transition-all duration-300 ${
                isSent
                  ? "translate-y-0 opacity-100"
                  : "translate-y-2 opacity-0"
              }`}
            >
              <img
                alt="Invite a friend and earn real cash"
                className="h-[132px] w-full bg-[#fff8f2] object-contain"
                src={assets.referralShareArtwork}
              />
              <p className="whitespace-pre-line px-2.5 pb-1 pt-2 text-[13px] leading-[18px]">
                {message}
              </p>
              <p className="px-2.5 pb-1 text-right text-[10px] leading-4 text-[#667781]">
                14:35{" "}
                <span className="font-bold text-[#53bdeb]" aria-label="Sent">
                  ✓✓
                </span>
              </p>
            </div>

            {!isSent && (
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1 overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(11,20,26,0.14)]">
                  <img
                    alt="Invite a friend and earn real cash"
                    className="h-[118px] w-full bg-[#fff8f2] object-contain"
                    src={assets.referralShareArtwork}
                  />
                  <p className="whitespace-pre-line px-3 py-2 text-[13px] leading-[18px]">
                    {message}
                  </p>
                </div>
                <button
                  aria-label={`Send invite to ${selectedContact.name}`}
                  className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white shadow-sm transition-transform hover:bg-[#008f70] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  onClick={() => setIsSent(true)}
                  type="button"
                >
                  <svg
                    aria-hidden="true"
                    fill="currentColor"
                    height="23"
                    viewBox="0 0 24 24"
                    width="23"
                  >
                    <path d="M3.3 20.1 21.4 12 3.3 3.9l-.1 6.3 11.9 1.8-11.9 1.8.1 6.3Z" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );

  return appShellOverlay ? createPortal(screen, appShellOverlay) : screen;
}

function ShareCta({
  className = "",
  horizontal = false,
  onShareAnother,
  onShareWhatsApp,
}: {
  className?: string;
  horizontal?: boolean;
  onShareAnother: () => void;
  onShareWhatsApp: () => void;
}) {
  const appShellOverlay = useContext(AppShellOverlayContext);

  if (horizontal) {
    const dock = (
      <div
        className={`${appShellOverlay ? "absolute" : "fixed"} ${className} pointer-events-auto inset-x-0 bottom-0 z-50 flex flex-col`}
        data-node-id="139:3050"
      >
        <div className="bg-gradient-to-t from-white from-[83.654%] to-transparent px-5 py-4">
          <div className="mx-auto flex h-12 w-full max-w-[600px] items-stretch gap-3 overflow-hidden">
            <button
              className="flex w-[120px] shrink-0 items-center justify-center rounded-[6px] bg-[#fef2eb] px-5 text-center text-[16px] leading-5 text-[#fa823b] transition-colors hover:bg-[#fee6d8] active:bg-[#fdd9c3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b]"
              onClick={onShareAnother}
              style={{
                fontFamily: "'Roboto:SemiBold'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 600,
              }}
              type="button"
            >
              Send Invite
            </button>
            <button
              className="whatsapp-cta-shimmer relative flex h-12 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-[6px] bg-[#11a25b] px-5 text-center text-[16px] leading-5 text-white transition-colors hover:bg-[#0e8f50] active:bg-[#0c7e47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7541]"
              onClick={onShareWhatsApp}
              style={{
                fontFamily: "'Roboto:SemiBold'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 600,
              }}
              type="button"
            >
              Invite on WhatsApp
            </button>
          </div>
        </div>
        <div className="flex h-12 w-full shrink-0 items-center justify-center bg-white">
          <img
            alt=""
            height="16"
            src={assets.referralSoftkeyButtons}
            width="189"
          />
        </div>
      </div>
    );

    return appShellOverlay ? createPortal(dock, appShellOverlay) : dock;
  }

  const dock = (
    <div
      className={`${appShellOverlay ? "absolute" : "fixed"} pointer-events-auto inset-x-0 bottom-0 z-30 bg-white px-5 py-4`}
      data-node-id="38:449"
    >
      <div className="mx-auto flex w-full max-w-[600px] flex-col items-center gap-2">
        <button
          className="whatsapp-cta-shimmer relative flex h-12 w-full items-center justify-center overflow-hidden rounded-[6px] bg-[#11a25b] px-5 text-center text-[16px] leading-5 text-white transition-colors hover:bg-[#0e8f50] active:bg-[#0c7e47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7541]"
          onClick={onShareWhatsApp}
          style={{
            fontFamily: "'Roboto:SemiBold'",
            fontVariationSettings: '"wdth" 100',
            fontWeight: 600,
          }}
          type="button"
        >
          Share via WhatsApp
        </button>
        <button
          className="flex h-12 w-full items-center justify-center px-5 text-center text-[16px] leading-5 text-[#7e868d] underline decoration-solid underline-offset-auto transition-colors hover:text-[#5f676e] active:text-[#414a52] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7e868d]"
          onClick={onShareAnother}
          style={{
            fontFamily: "'Roboto:Medium'",
            fontVariationSettings: '"wdth" 100',
            fontWeight: 500,
            textDecorationSkipInk: "none",
            textUnderlinePosition: "from-font",
          }}
          type="button"
        >
          Share via another method
        </button>
      </div>
    </div>
  );

  return appShellOverlay ? createPortal(dock, appShellOverlay) : dock;
}

const faqs = [
  {
    answer:
      "Yes. There’s no limit. You can share your link with as many friends as you like, and you earn separately for each one who takes a loan.",
    question: "Can I refer more than one friend?",
  },
  {
    answer:
      "No. You earn either way. The choice only affects how much cashback you receive.",
    question: "Does it matter if my friend chooses Cash or Level Up?",
  },
  {
    answer:
      "You get paid on the same day your friend’s loan is disbursed.",
    question: "When do I actually get the money?",
  },
  {
    answer:
      "It’s added directly to your account, the same place where you see your cashback earnings.",
    question: "Where does the money go once I’ve earned it?",
  },
  {
    answer:
      "No. They just need to open the link you share and complete their loan application.",
    question: "Does my friend need anything special to use my link?",
  },
];

function FaqScreen({
  onBack,
  onShareAnother,
  onShareWhatsApp,
}: {
  onBack: () => void;
  onShareAnother: () => void;
  onShareWhatsApp: () => void;
}) {
  const appShellOverlay = useContext(AppShellOverlayContext);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const entranceFrameRef = useRef<number | null>(null);
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotionRef.current) {
      setIsVisible(true);
    } else {
      entranceFrameRef.current = window.requestAnimationFrame(() => {
        entranceFrameRef.current = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    }

    return () => {
      if (entranceFrameRef.current !== null) {
        window.cancelAnimationFrame(entranceFrameRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function closeFaq() {
    if (closeTimerRef.current !== null) return;
    if (reduceMotionRef.current) {
      onBack();
      return;
    }

    setIsVisible(false);
    closeTimerRef.current = window.setTimeout(onBack, 300);
  }

  const screen = (
    <section
      aria-label="Frequently asked questions"
      className="pointer-events-auto absolute inset-x-0 bottom-0 top-[28px] z-40 overflow-y-auto bg-white text-[#131e29] max-[499px]:top-0"
      style={{
        transform: isVisible ? "translate3d(0, 0, 0)" : "translate3d(100%, 0, 0)",
        transition: reduceMotionRef.current
          ? "none"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      }}
    >
      <main className="mx-auto min-h-full w-full max-w-[640px] pb-[128px]">
        <header className="sticky top-0 z-10 flex h-14 items-center bg-white px-2">
          <button
            aria-label="Back to previous page"
            className="flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b]"
            onClick={closeFaq}
            type="button"
          >
            <img
              alt=""
              height="24"
              src={assets.referralPageBack}
              width="24"
            />
          </button>
          <h1
            className="ml-2 text-[18px] leading-[22px]"
            style={{
              fontFamily: "'Roboto:Bold'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 700,
            }}
          >
            FAQs
          </h1>
        </header>

        <div>
          {faqs.map((faq, index) => {
            const expanded = expandedFaq === index;
            const answerId = `faq-answer-${index}`;

            return (
              <button
                aria-controls={answerId}
                aria-expanded={expanded}
                className="relative flex w-full items-start px-5 py-4 text-left transition-colors hover:bg-[#fff9f5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#fa823b]"
                key={faq.question}
                onClick={() => setExpandedFaq(expanded ? null : index)}
                type="button"
              >
                <span className="min-w-0 flex-1">
                  <span
                    className="block text-[16px] leading-6"
                    style={{
                      fontFamily: "'Roboto:SemiBold'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 600,
                    }}
                  >
                    {faq.question}
                  </span>
                  <span
                    className={`mt-1 block text-[12px] leading-4 text-[#7e868d] ${
                      expanded ? "" : "truncate"
                    }`}
                    id={answerId}
                    style={{
                      fontFamily: "'Roboto:Regular'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 400,
                    }}
                  >
                    {faq.answer}
                  </span>
                </span>
                <span className="flex size-6 shrink-0 items-center justify-center pl-2">
                  <img
                    alt=""
                    height="24"
                    src={expanded ? assets.faqCollapse : assets.faqExpand}
                    width="24"
                  />
                </span>
                <img
                  alt=""
                  className="absolute bottom-0 left-5 block max-w-none"
                  height="1"
                  src={assets.faqDivider}
                  width="320"
                />
              </button>
            );
          })}
        </div>
      </main>

      <ShareCta
        horizontal
        onShareAnother={onShareAnother}
        onShareWhatsApp={onShareWhatsApp}
      />
    </section>
  );

  return appShellOverlay ? createPortal(screen, appShellOverlay) : screen;
}

function InlineFaqSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const section = sectionRef.current;
    const viewport = section?.closest<HTMLElement>(".app-viewport");
    if (!section || !viewport) return;

    const startedAt = performance.now();
    let frame = 0;
    const alignExpandedFaq = (now: number) => {
      const sectionRect = section.getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      const howItWorks = section.parentElement?.previousElementSibling;
      const howItWorksRect = howItWorks?.getBoundingClientRect();
      const visibleHowItWorksHeight = howItWorksRect
        ? howItWorksRect.height * 0.15
        : 0;
      const sectionGap = howItWorksRect
        ? Math.max(0, sectionRect.top - howItWorksRect.bottom)
        : 0;
      const targetScrollTop =
        viewport.scrollTop +
        sectionRect.top -
        viewportRect.top -
        72 -
        visibleHowItWorksHeight -
        sectionGap;

      viewport.scrollTo({ behavior: "auto", top: targetScrollTop });

      if (now - startedAt < 560) {
        frame = window.requestAnimationFrame(alignExpandedFaq);
      }
    };

    frame = window.requestAnimationFrame(alignExpandedFaq);
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  return (
    <section
      className="mx-auto w-[calc(100%-40px)] max-w-[320px] scroll-mt-[72px] overflow-hidden rounded-[20px] border border-[#ffedc8] bg-white"
      ref={sectionRef}
    >
      <button
        aria-controls="inline-faq-list"
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between px-4 py-6 text-left transition-colors hover:bg-[#fff9f5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#fa823b]"
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        <span className="min-w-0">
          <span
            className="block text-[18px] leading-[22px] text-[#131e29]"
            style={{
              fontFamily: "'Roboto:Bold'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 700,
            }}
          >
            Have questions?
          </span>
          <span
            className="mt-0.5 block text-[14px] leading-[18px] text-[#7e868d]"
            style={{
              fontFamily: "'Roboto:Regular'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 400,
            }}
          >
            Get answers about referrals and cashback
          </span>
        </span>
        <img
          alt=""
          className="size-6 shrink-0"
          height="24"
          src={isOpen ? assets.faqCollapse : assets.faqExpand}
          width="24"
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
        id="inline-faq-list"
      >
        <div className="min-h-0 overflow-hidden">
          <div className="h-px w-full bg-[#f5f5f5]" />
          {faqs.map((faq, index) => {
            const expanded = expandedFaq === index;
            const answerId = `inline-faq-answer-${index}`;

            return (
              <button
                aria-controls={answerId}
                aria-expanded={expanded}
                className="relative flex w-full items-start px-4 py-4 text-left transition-colors hover:bg-[#fff9f5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#fa823b]"
                key={faq.question}
                onClick={() => setExpandedFaq(expanded ? null : index)}
                type="button"
              >
                <span className="min-w-0 flex-1">
                  <span
                    className="block text-[16px] leading-6 text-[#131e29]"
                    style={{
                      fontFamily: "'Roboto:SemiBold'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 600,
                    }}
                  >
                    {faq.question}
                  </span>
                  <span
                    className={`mt-1 block text-[12px] leading-4 text-[#7e868d] ${
                      expanded ? "" : "truncate"
                    }`}
                    id={answerId}
                    style={{
                      fontFamily: "'Roboto:Regular'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 400,
                    }}
                  >
                    {faq.answer}
                  </span>
                </span>
                <img
                  alt=""
                  className="ml-2 size-6 shrink-0"
                  height="24"
                  src={expanded ? assets.faqCollapse : assets.faqExpand}
                  width="24"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 bottom-0 h-px bg-[#f5f5f5]"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function AllReferralsScreen({
  activeTab,
  hideCta = false,
  onBack,
  onOpenFaq,
  onShareAnother,
  onShareWhatsApp,
  onTabChange,
  useNumberOfFriendsEarnedValues = false,
  useOnceReferredEarnedValues = false,
}: {
  activeTab: "joined" | "disbursed";
  hideCta?: boolean;
  onBack: () => void;
  onOpenFaq: () => void;
  onShareAnother: () => void;
  onShareWhatsApp: () => void;
  onTabChange: (tab: "joined" | "disbursed") => void;
  useNumberOfFriendsEarnedValues?: boolean;
  useOnceReferredEarnedValues?: boolean;
}) {
  const appShellOverlay = useContext(AppShellOverlayContext);
  const [isVisible, setIsVisible] = useState(false);
  const [selectedReferral, setSelectedReferral] =
    useState<ExistingReferral | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const entranceFrameRef = useRef<number | null>(null);
  const reduceMotionRef = useRef(false);
  const baseReferrals =
    activeTab === "joined"
      ? Array.from(
          { length: joinedReferralCount },
          (_, index) => joinedReferrals[index % joinedReferrals.length],
        )
      : Array.from(
          { length: earnedReferralCount },
          (_, index) => disbursedReferrals[index % disbursedReferrals.length],
        );
  const referrals =
    activeTab === "disbursed" && useOnceReferredEarnedValues
      ? applyOnceReferredRewards(baseReferrals)
      : activeTab === "disbursed" && useNumberOfFriendsEarnedValues
        ? applyNumberOfFriendsRewards(baseReferrals)
      : baseReferrals;

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotionRef.current) {
      setIsVisible(true);
    } else {
      entranceFrameRef.current = window.requestAnimationFrame(() => {
        entranceFrameRef.current = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    }

    return () => {
      if (entranceFrameRef.current !== null) {
        window.cancelAnimationFrame(entranceFrameRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function closeScreen() {
    if (closeTimerRef.current !== null) return;
    if (reduceMotionRef.current) {
      onBack();
      return;
    }

    setIsVisible(false);
    closeTimerRef.current = window.setTimeout(onBack, 300);
  }

  const screen = (
    <section
      aria-label="All referrals"
      className="pointer-events-auto absolute inset-x-0 bottom-0 top-[28px] z-35 overflow-y-auto bg-white text-[#131e29] max-[499px]:top-0"
      style={{
        transform: isVisible ? "translate3d(0, 0, 0)" : "translate3d(100%, 0, 0)",
        transition: reduceMotionRef.current
          ? "none"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      }}
    >
      <main className="mx-auto min-h-full w-full max-w-[640px] pb-[128px]">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#f5f5f5] bg-white px-2">
          <div className="flex items-center gap-2">
            <button
              aria-label="Back to My earnings"
              className="flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b]"
              onClick={closeScreen}
              type="button"
            >
              <img
                alt=""
                height="24"
                src={assets.referralPageBack}
                width="24"
              />
            </button>
            <h1
              className="text-[18px] leading-[22px]"
              style={{
                fontFamily: "'Roboto:Bold'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 700,
              }}
            >
              All referrals
            </h1>
          </div>
        </header>

        <div className="sticky top-14 z-20 bg-white px-5 py-3">
          <div
            aria-label="Referral status"
            className="flex gap-1 rounded-xl bg-[#f5f5f5] p-1"
            role="tablist"
          >
            {[
              ["joined", `Joined(${joinedReferralCount})`],
              ["disbursed", `Earned(${earnedReferralCount})`],
            ].map(([value, label]) => (
              <button
                aria-selected={activeTab === value}
                className={`h-12 flex-1 rounded-lg px-1 text-[16px] leading-5 transition-all ${
                  activeTab === value
                    ? "border border-[#fa823b] bg-white text-[#fa823b] shadow-[0_0_4px_rgba(0,0,0,0.12)]"
                    : "text-[#7e868d]"
                }`}
                key={value}
                onClick={() =>
                  onTabChange(value as "joined" | "disbursed")
                }
                role="tab"
                style={{
                  fontFamily: "'Roboto:SemiBold'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 600,
                }}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div role="tabpanel">
          {referrals.map((referral, index) => {
            const isDisbursed = activeTab === "disbursed";

            return (
              <button
                aria-label={
                  isDisbursed
                    ? `View referral details for ${referral.name}`
                    : undefined
                }
                className="relative flex w-full items-start overflow-hidden px-5 text-left transition-colors enabled:hover:bg-[#fff9f5] enabled:focus-visible:outline-2 enabled:focus-visible:outline-offset-[-2px] enabled:focus-visible:outline-[#fa823b] disabled:cursor-default"
                disabled={!isDisbursed}
                key={`${activeTab}-${referral.name}-${index}`}
                onClick={() => setSelectedReferral(referral)}
                type="button"
              >
                <span className="min-w-0 flex-1 py-4">
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span
                        className="block truncate text-[16px] leading-6"
                        style={{
                          fontFamily: "'Roboto:SemiBold'",
                          fontVariationSettings: '"wdth" 100',
                          fontWeight: 600,
                        }}
                      >
                        {referral.name}
                      </span>
                      <span className="mt-1 block text-[12px] leading-4 text-[#7e868d]">
                        {isDisbursed ? "Loan disbursed" : "Joined"} on{" "}
                        {isDisbursed
                          ? referral.disbursedOn
                          : referral.joinedOn}
                      </span>
                    </span>
                    {isDisbursed && (
                      <span className="flex shrink-0 items-start justify-end pl-2">
                        <span className="flex flex-col items-end gap-1 text-right">
                          <span
                            className="block text-[16px] leading-6"
                            style={{
                              fontFamily: "'Roboto:SemiBold'",
                              fontVariationSettings: '"wdth" 100',
                              fontWeight: 600,
                            }}
                          >
                            +₹{referral.reward}
                          </span>
                          {!useOnceReferredEarnedValues && (
                            <span className="block text-[12px] leading-4 text-[#fa823b]">
                              {referral.loan === "Cash"
                                ? "Cash Loan"
                                : "Level Up Loan"}
                            </span>
                          )}
                        </span>
                        <img
                          alt=""
                          className="size-6 shrink-0"
                          height="24"
                          src={assets.dashboardEarnedChevron}
                          width="24"
                        />
                      </span>
                    )}
                  </span>
                </span>
                <img
                  alt=""
                  className="absolute bottom-0 left-5 block max-w-none"
                  height="1"
                  src={assets.dashboardDivider}
                  width="320"
                />
              </button>
            );
          })}
        </div>
      </main>

      {!hideCta && !selectedReferral && (
        <ShareCta
          horizontal
          onShareAnother={onShareAnother}
          onShareWhatsApp={onShareWhatsApp}
        />
      )}
      {selectedReferral && (
        <DisbursedReferralSheet
          onClose={() => setSelectedReferral(null)}
          referral={selectedReferral}
          showLoanType={!useOnceReferredEarnedValues}
        />
      )}
    </section>
  );

  return appShellOverlay ? createPortal(screen, appShellOverlay) : screen;
}

function ExistingUserDashboard({
  hideCta = false,
  onBack,
  onOpenFaq,
  onShareAnother,
  onShareWhatsApp,
  showCashbackBreakdown = true,
  simulateLoading = false,
  useNumberOfFriendsEarnedValues = false,
  useOnceReferredEarnedValues = false,
}: {
  hideCta?: boolean;
  onBack: () => void;
  onOpenFaq: () => void;
  onShareAnother: () => void;
  onShareWhatsApp: () => void;
  showCashbackBreakdown?: boolean;
  simulateLoading?: boolean;
  useNumberOfFriendsEarnedValues?: boolean;
  useOnceReferredEarnedValues?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"joined" | "disbursed">(
    "joined",
  );
  const [showAllReferrals, setShowAllReferrals] = useState(false);
  const [selectedReferral, setSelectedReferral] =
    useState<ExistingReferral | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(simulateLoading);
  const [isReferralListLoading, setIsReferralListLoading] = useState(false);
  const [isReferralDetailsLoading, setIsReferralDetailsLoading] =
    useState(false);
  const pageLoadingTimerRef = useRef<number | null>(null);
  const earnedLoadingTimerRef = useRef<number | null>(null);
  const detailsLoadingTimerRef = useRef<number | null>(null);
  const referrals =
    activeTab === "joined"
      ? joinedReferrals
      : useOnceReferredEarnedValues
        ? applyOnceReferredRewards(disbursedReferrals)
        : useNumberOfFriendsEarnedValues
          ? applyNumberOfFriendsRewards(disbursedReferrals)
        : disbursedReferrals;

  useEffect(() => {
    return () => {
      if (pageLoadingTimerRef.current !== null) {
        window.clearTimeout(pageLoadingTimerRef.current);
      }
      if (earnedLoadingTimerRef.current !== null) {
        window.clearTimeout(earnedLoadingTimerRef.current);
      }
      if (detailsLoadingTimerRef.current !== null) {
        window.clearTimeout(detailsLoadingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!simulateLoading) {
      setIsPageLoading(false);
      return;
    }

    setIsPageLoading(true);
    pageLoadingTimerRef.current = window.setTimeout(() => {
      setIsPageLoading(false);
      pageLoadingTimerRef.current = null;
    }, 2_500);
  }, [simulateLoading]);

  useEffect(() => {
    if (!selectedReferral) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setSelectedReferral(null);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      void previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedReferral]);

  function selectReferralTab(value: "joined" | "disbursed") {
    setActiveTab(value);
    if (earnedLoadingTimerRef.current !== null) {
      window.clearTimeout(earnedLoadingTimerRef.current);
      earnedLoadingTimerRef.current = null;
    }

    if (!simulateLoading) {
      setIsReferralListLoading(false);
      return;
    }

    setIsReferralListLoading(true);
    earnedLoadingTimerRef.current = window.setTimeout(() => {
      setIsReferralListLoading(false);
      earnedLoadingTimerRef.current = null;
    }, 2_500);
  }

  function openReferralDetails(referral: ExistingReferral) {
    setSelectedReferral(referral);
    if (!simulateLoading) return;

    if (detailsLoadingTimerRef.current !== null) {
      window.clearTimeout(detailsLoadingTimerRef.current);
    }
    setIsReferralDetailsLoading(true);
    detailsLoadingTimerRef.current = window.setTimeout(() => {
      setIsReferralDetailsLoading(false);
      detailsLoadingTimerRef.current = null;
    }, 2_500);
  }

  function closeReferralDetails() {
    if (detailsLoadingTimerRef.current !== null) {
      window.clearTimeout(detailsLoadingTimerRef.current);
      detailsLoadingTimerRef.current = null;
    }
    setIsReferralDetailsLoading(false);
    setSelectedReferral(null);
  }

  return (
    <div className="existing-dashboard-enter min-h-full w-full bg-white text-[#131e29]">
      <main
        aria-busy={isPageLoading}
        className="relative mx-auto w-full max-w-[640px] pb-[128px]"
      >
        <header className="earnings-welcome-header sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#f5f5f5] bg-white px-2">
          <div className="flex items-center gap-2">
            <button
              aria-label="Back to referral earnings"
              className="flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b]"
              onClick={onBack}
              type="button"
            >
              <img alt="" height="24" src={assets.back} width="24" />
            </button>
            <h1
              className="text-[18px] leading-[22px]"
              style={{
                fontFamily: "'Roboto:Bold'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 700,
              }}
            >
              My earnings
            </h1>
          </div>
        </header>

        {isPageLoading && (
          <div
            aria-label="My earnings loading"
            className="absolute inset-x-0 top-14 z-50 min-h-[calc(100%-56px)] bg-white"
            role="status"
          >
            <section className="px-5 pt-4">
              <div className="flex flex-col gap-4 rounded-xl border border-[#f5f5f5] bg-[#fff9f5] p-4">
                <LoadingBlock className="h-4 w-36" />
                <div className="flex items-center justify-between">
                  <LoadingBlock className="h-9 w-32" />
                  <LoadingBlock className="size-12 rounded-full" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <LoadingBlock className="h-16 rounded-lg" />
                  <LoadingBlock className="h-16 rounded-lg" />
                </div>
              </div>
            </section>
            <section className="mt-6">
              <div className="px-5">
                <div className="flex items-center justify-between">
                  <LoadingBlock className="h-5 w-28" />
                  <LoadingBlock className="h-3 w-12" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-[#f5f5f5] p-1">
                  <LoadingBlock className="h-12 rounded-lg bg-white" />
                  <LoadingBlock className="h-12 rounded-lg" />
                </div>
              </div>
              <div className="mt-2">
                {Array.from({ length: 7 }, (_, item) => (
                  <div
                    aria-hidden="true"
                    className="flex h-[72px] items-center gap-3 border-b border-[#f5f5f5] px-5"
                    key={item}
                  >
                    <span className="flex flex-1 flex-col gap-2">
                      <LoadingBlock className="h-4 w-24" />
                      <LoadingBlock className="h-3 w-32" />
                    </span>
                    <LoadingBlock className="h-4 w-14" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        <section
          className={`px-5 pt-4 ${
            simulateLoading && !isPageLoading ? "loaded-content-enter" : ""
          }`}
        >
          <div className="earnings-welcome-card rounded-xl border border-[#f5f5f5] bg-gradient-to-b from-[#f5f5f5] to-white px-4 py-5">
            <div className="flex items-center justify-between">
              <div className="w-[200px]">
                <p
                  className="text-[16px] leading-5"
                  style={{
                    fontFamily: "'Roboto:Regular'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 400,
                  }}
                >
                  Total cashback earned
                </p>
                <p
                  className="earnings-welcome-total text-[36px] leading-[44px]"
                  style={{
                    fontFamily: "'Roboto:Bold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 700,
                  }}
                >
                  ₹20,050
                </p>
              </div>
              <div className="earnings-welcome-coins relative h-[52px] w-[70px] shrink-0">
                <img
                  alt=""
                  className="absolute bottom-0 left-0"
                  height="16"
                  src={assets.dashboardShadow}
                  width="70"
                />
                <div className="earnings-welcome-coin-art absolute left-[10px] top-0 h-[47px] w-[55px] overflow-hidden">
                  <img
                    alt=""
                    className="absolute left-[-4px] top-[-6px] h-[61px] w-[61px] max-w-none"
                    height="61"
                    src={assets.dashboardCoins}
                    width="61"
                  />
                </div>
              </div>
            </div>

            {showCashbackBreakdown && (
              <>
                <div className="earnings-welcome-caption mt-3 flex items-center gap-2">
                  <p
                    className="text-[14px] leading-[18px] text-[#d88a03]"
                    style={{
                      fontFamily: "'Roboto:Regular'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 400,
                    }}
                  >
                    Cash back earned from
                  </p>
                  <img
                    alt=""
                    className="earnings-welcome-star"
                    height="14"
                    src={assets.dashboardStar}
                    width="14"
                  />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  {[
                    ["Cash Loan", "₹16,050"],
                    ["Level Up Loan", "₹4,000"],
                  ].map(([label, amount]) => (
                    <div
                      className="earnings-welcome-breakdown rounded-lg border border-[#f5f5f5] bg-[#f8f8f8] p-3"
                      key={label}
                    >
                      <p className="text-[12px] leading-4 text-[#7e868d]">
                        {label}
                      </p>
                      <p
                        className="text-[22px] leading-7"
                        style={{
                          fontFamily: "'Roboto:Bold'",
                          fontVariationSettings: '"wdth" 100',
                          fontWeight: 700,
                        }}
                      >
                        {amount}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        <section
          className={`earnings-welcome-referrals mt-6 ${
            simulateLoading && !isPageLoading ? "loaded-content-enter" : ""
          }`}
        >
          <div className="sticky top-14 z-30 bg-white">
            <div className="flex h-8 items-center justify-between px-5">
              <h2
                className="text-[18px] leading-[22px]"
                style={{
                  fontFamily: "'Roboto:Bold'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 700,
                }}
              >
                Your referrals
              </h2>
              <button
                className="flex h-8 items-center px-1 text-[12px] leading-4 text-[#7e868d] underline"
                onClick={() => setShowAllReferrals(true)}
                style={{
                  fontFamily: "'Roboto:Medium'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 500,
                  textDecorationSkipInk: "none",
                }}
                type="button"
              >
                See all
                <span
                  aria-hidden="true"
                  className="ml-0.5 text-[18px] no-underline"
                >
                  ›
                </span>
              </button>
            </div>

            <div className="px-5 py-3">
              <div
                aria-label="Referral status"
                className="flex gap-1 rounded-xl bg-[#f5f5f5] p-1"
                role="tablist"
              >
                {[
                  ["joined", `Joined(${joinedReferralCount})`],
                  ["disbursed", `Earned(${earnedReferralCount})`],
                ].map(([value, label]) => (
                  <button
                    aria-selected={activeTab === value}
                    className={`h-12 flex-1 rounded-lg px-1 text-[16px] leading-5 transition-all ${
                      activeTab === value
                        ? "border border-[#fa823b] bg-white text-[#fa823b] shadow-[0_0_4px_rgba(0,0,0,0.12)]"
                        : "text-[#7e868d]"
                    }`}
                    key={value}
                    onClick={() =>
                      selectReferralTab(value as "joined" | "disbursed")
                    }
                    role="tab"
                    style={{
                      fontFamily: "'Roboto:SemiBold'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 600,
                    }}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            aria-busy={isReferralListLoading}
            className={
              simulateLoading && !isReferralListLoading
                ? "loaded-content-enter"
                : ""
            }
            role="tabpanel"
          >
            {isReferralListLoading
              ? Array.from({ length: 7 }, (_, index) => (
                  <div
                    aria-hidden="true"
                    className="flex h-[72px] items-center gap-3 border-b border-[#f5f5f5] px-5"
                    key={index}
                  >
                    <span className="flex flex-1 flex-col gap-2">
                      <LoadingBlock className="h-4 w-24" />
                      <LoadingBlock className="h-3 w-32" />
                    </span>
                    <span className="flex flex-col items-end gap-2">
                      <LoadingBlock className="h-4 w-12" />
                      <LoadingBlock className="h-3 w-20" />
                    </span>
                    <LoadingBlock className="size-5 shrink-0 rounded-full" />
                  </div>
                ))
              : referrals.map((referral, index) => {
                  const isDisbursed = activeTab === "disbursed";
                  return (
                <button
                  aria-label={
                    isDisbursed
                      ? `View referral details for ${referral.name}`
                      : undefined
                  }
                  className="relative flex w-full items-start overflow-hidden px-5 text-left transition-colors enabled:hover:bg-[#fff9f5] enabled:focus-visible:outline-2 enabled:focus-visible:outline-offset-[-2px] enabled:focus-visible:outline-[#fa823b] disabled:cursor-default"
                  disabled={!isDisbursed}
                  key={`${activeTab}-${referral.name}-${index}`}
                  onClick={() => openReferralDetails(referral)}
                  type="button"
                >
                  <span className="min-w-0 flex-1 py-4">
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span
                          className="block truncate text-[16px] leading-6"
                          style={{
                            fontFamily: "'Roboto:SemiBold'",
                            fontVariationSettings: '"wdth" 100',
                            fontWeight: 600,
                          }}
                        >
                          {referral.name}
                        </span>
                        <span className="mt-1 block text-[12px] leading-4 text-[#7e868d]">
                          {isDisbursed ? "Loan disbursed" : "Joined"} on{" "}
                          {isDisbursed
                            ? referral.disbursedOn
                            : referral.joinedOn}
                        </span>
                      </span>
                      {isDisbursed && (
                        <span className="flex shrink-0 items-start justify-end pl-2">
                          <span className="flex flex-col items-end gap-1 text-right">
                            <span
                              className="block text-[16px] leading-6"
                              style={{
                                fontFamily: "'Roboto:SemiBold'",
                                fontVariationSettings: '"wdth" 100',
                                fontWeight: 600,
                              }}
                            >
                              +₹{referral.reward}
                            </span>
                            {!useOnceReferredEarnedValues && (
                              <span className="block text-[12px] leading-4 text-[#fa823b]">
                                {referral.loan === "Cash"
                                  ? "Cash Loan"
                                  : "Level Up Loan"}
                              </span>
                            )}
                          </span>
                          <img
                            alt=""
                            className="size-6 shrink-0"
                            height="24"
                            src={assets.dashboardEarnedChevron}
                            width="24"
                          />
                        </span>
                      )}
                    </span>
                  </span>
                  <img
                    alt=""
                    className="absolute bottom-0 left-5 block max-w-none"
                    height="1"
                    src={assets.dashboardDivider}
                    width="320"
                  />
                </button>
                  );
                })}
          </div>
        </section>
      </main>

      {!hideCta && !showAllReferrals && !selectedReferral && (
        <ShareCta
          horizontal
          onShareAnother={onShareAnother}
          onShareWhatsApp={onShareWhatsApp}
        />
      )}
      {selectedReferral && (
        <DisbursedReferralSheet
          animateLoadedContent={simulateLoading}
          isLoading={isReferralDetailsLoading}
          onClose={closeReferralDetails}
          referral={selectedReferral}
          showLoanType={!useOnceReferredEarnedValues}
        />
      )}
      {showAllReferrals && (
        <AllReferralsScreen
          activeTab={activeTab}
          hideCta={hideCta}
          onBack={() => setShowAllReferrals(false)}
          onOpenFaq={onOpenFaq}
          onShareAnother={onShareAnother}
          onShareWhatsApp={onShareWhatsApp}
          onTabChange={setActiveTab}
          useNumberOfFriendsEarnedValues={useNumberOfFriendsEarnedValues}
          useOnceReferredEarnedValues={useOnceReferredEarnedValues}
        />
      )}
    </div>
  );
}

type ReferralFlow =
  | "loan-amount"
  | "number-of-friends"
  | "existing-user"
  | "existing-user-number-of-friends";
type FriendLoanType = "cash" | "level-up";

function ReferralEarningsPage({
  flow,
  onBack,
  showTotalAmountPopup = false,
}: {
  flow: ReferralFlow;
  onBack: () => void;
  showTotalAmountPopup?: boolean;
}) {
  const isNumberOfFriends =
    flow === "number-of-friends" ||
    flow === "existing-user-number-of-friends";
  const isExistingUser =
    flow === "existing-user" ||
    flow === "existing-user-number-of-friends";
  const minimumValue = isNumberOfFriends ? 1 : MIN_LOAN;
  const maximumValue = isNumberOfFriends ? 100 : MAX_LOAN;
  const valueStep = isNumberOfFriends ? 1 : LOAN_STEP;
  const rulerTickCount = isNumberOfFriends ? 100 : RULER_TICKS;
  const [loanAmount, setLoanAmount] = useState(minimumValue);
  const [friendLoanType, setFriendLoanType] =
    useState<FriendLoanType>("cash");
  const [showExistingDashboard, setShowExistingDashboard] =
    useState(false);
  const [showFaq, setShowFaq] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [isTotalAmountPopupOpen, setIsTotalAmountPopupOpen] = useState(
    showTotalAmountPopup,
  );
  const [isExistingEntryCompact, setIsExistingEntryCompact] =
    useState(false);
  const existingEntryRef = useRef<HTMLDivElement>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const loanTypeControlRef = useRef<HTMLDivElement>(null);
  const cashLoanTabRef = useRef<HTMLButtonElement>(null);
  const levelUpLoanTabRef = useRef<HTMLButtonElement>(null);
  const [loanTypeIndicator, setLoanTypeIndicator] = useState({
    left: 0,
    width: 0,
  });
  const dragStart = useRef({ amount: minimumValue, pointerId: -1, x: 0 });
  const lastHapticAt = useRef(0);
  const lastHapticValue = useRef(minimumValue);
  const demoFrame = useRef<number | null>(null);
  const wheelSettleTimer = useRef<number | null>(null);
  const hasInteracted = useRef(false);
  const perFriendEarning = friendLoanType === "cash" ? 1_000 : 200;
  const getEarnings = (value: number) =>
    isNumberOfFriends
      ? value * perFriendEarning
      : calculateEarnings(value);
  const earnings = getEarnings(loanAmount);
  const [displayedEarnings, setDisplayedEarnings] = useState(earnings);
  const displayedEarningsRef = useRef(earnings);
  const earningsAnimationFrame = useRef<number | null>(null);
  const previousFriendLoanType = useRef(friendLoanType);
  const highlightSelectedTick =
    isNumberOfFriends || loanAmount % 1_000 === 0;
  const sliderProgress =
    ((loanAmount - minimumValue) / (maximumValue - minimumValue)) * 100;
  const rulerOffset = (sliderProgress / 100) * RULER_WIDTH;
  const selectedValueText = isNumberOfFriends
    ? `${loanAmount} ${loanAmount === 1 ? "friend" : "friends"}`
    : formatLoan(loanAmount);

  useEffect(() => {
    setIsTotalAmountPopupOpen(showTotalAmountPopup);
  }, [showTotalAmountPopup]);

  useLayoutEffect(() => {
    if (!isNumberOfFriends) return;

    const control = loanTypeControlRef.current;
    const cashTab = cashLoanTabRef.current;
    const levelUpTab = levelUpLoanTabRef.current;
    if (!control || !cashTab || !levelUpTab) return;

    const updateIndicator = () => {
      const selectedTab =
        friendLoanType === "cash" ? cashTab : levelUpTab;
      const nextIndicator = {
        left: selectedTab.offsetLeft,
        width: selectedTab.offsetWidth,
      };

      setLoanTypeIndicator((current) =>
        current.left === nextIndicator.left &&
        current.width === nextIndicator.width
          ? current
          : nextIndicator,
      );
    };

    updateIndicator();
    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(control);
    resizeObserver.observe(cashTab);
    resizeObserver.observe(levelUpTab);

    return () => resizeObserver.disconnect();
  }, [friendLoanType, isNumberOfFriends]);

  useEffect(() => {
    if (!isExistingUser) return;

    const entry = existingEntryRef.current;
    const scroller = entry?.closest(".app-viewport") as HTMLElement | null;
    if (!entry || !scroller) return;

    let animationFrame: number | null = null;
    const updateCompactState = () => {
      animationFrame = null;
      const stickyTop = scroller.getBoundingClientRect().top + 56;
      const shouldCompact =
        scroller.scrollTop > 0 &&
        entry.getBoundingClientRect().top <= stickyTop + 1;

      setIsExistingEntryCompact((current) =>
        current === shouldCompact ? current : shouldCompact,
      );
    };
    const scheduleUpdate = () => {
      if (animationFrame === null) {
        animationFrame = requestAnimationFrame(updateCompactState);
      }
    };

    updateCompactState();
    scroller.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      scroller.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [isExistingUser]);

  useEffect(() => {
    const loanTypeChanged =
      isNumberOfFriends &&
      previousFriendLoanType.current !== friendLoanType;
    previousFriendLoanType.current = friendLoanType;

    if (earningsAnimationFrame.current !== null) {
      cancelAnimationFrame(earningsAnimationFrame.current);
      earningsAnimationFrame.current = null;
    }

    if (
      !loanTypeChanged ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      displayedEarningsRef.current = earnings;
      setDisplayedEarnings(earnings);
      return;
    }

    const startValue = displayedEarningsRef.current;
    const startedAt = performance.now();
    const duration = 750;

    const animateEarnings = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const nextValue = Math.round(
        startValue + (earnings - startValue) * progress,
      );
      displayedEarningsRef.current = nextValue;
      setDisplayedEarnings(nextValue);

      if (progress < 1) {
        earningsAnimationFrame.current =
          requestAnimationFrame(animateEarnings);
      } else {
        earningsAnimationFrame.current = null;
      }
    };

    earningsAnimationFrame.current = requestAnimationFrame(animateEarnings);
    return () => {
      if (earningsAnimationFrame.current !== null) {
        cancelAnimationFrame(earningsAnimationFrame.current);
        earningsAnimationFrame.current = null;
      }
    };
  }, [earnings, friendLoanType, isNumberOfFriends]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const demoDelay = window.setTimeout(() => {
      const startedAt = performance.now();
      const demoDuration = 1_050;
      const returnDelay = 120;
      const returnDuration = 700;
      const demoEndAmount = isNumberOfFriends ? 30 : 30_000;

      const animateDemo = (now: number) => {
        if (hasInteracted.current) return;
        const progress = Math.min(1, (now - startedAt) / demoDuration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const amount =
          minimumValue + (demoEndAmount - minimumValue) * eased;
        setLoanAmount(
          Math.round(amount / valueStep) * valueStep,
        );

        if (progress < 1) {
          demoFrame.current = requestAnimationFrame(animateDemo);
        } else {
          returnTimer = window.setTimeout(() => {
            const returnStartedAt = performance.now();

            const animateReturn = (returnNow: number) => {
              if (hasInteracted.current) return;
              const returnProgress = Math.min(
                1,
                (returnNow - returnStartedAt) / returnDuration,
              );
              const easedReturn = 1 - Math.pow(1 - returnProgress, 3);
              const amount =
                demoEndAmount +
                (minimumValue - demoEndAmount) * easedReturn;
              setLoanAmount(
                Math.round(amount / valueStep) * valueStep,
              );

              if (returnProgress < 1) {
                demoFrame.current =
                  requestAnimationFrame(animateReturn);
              } else {
                demoFrame.current = null;
                setLoanAmount(minimumValue);
              }
            };

            demoFrame.current = requestAnimationFrame(animateReturn);
          }, returnDelay);
        }
      };

      demoFrame.current = requestAnimationFrame(animateDemo);
    }, 2_100);
    let returnTimer: number | null = null;

    return () => {
      window.clearTimeout(demoDelay);
      if (returnTimer !== null) {
        window.clearTimeout(returnTimer);
      }
      if (demoFrame.current !== null) {
        cancelAnimationFrame(demoFrame.current);
      }
    };
  }, [isNumberOfFriends, minimumValue, valueStep]);

  function updateLoan(amount: number, withHaptic = false) {
    hasInteracted.current = true;
    if (demoFrame.current !== null) {
      cancelAnimationFrame(demoFrame.current);
      demoFrame.current = null;
    }
    const nextAmount = Math.min(
      maximumValue,
      Math.max(
        minimumValue,
        Math.round(amount / valueStep) * valueStep,
      ),
    );
    if (withHaptic && nextAmount !== lastHapticValue.current) {
      lastHapticValue.current = nextAmount;
      const now = performance.now();
      if (now - lastHapticAt.current >= 60) {
        navigator.vibrate?.(4);
        lastHapticAt.current = now;
      }
    }
    setLoanAmount(nextAmount);
  }

  function celebrateSliderSelection() {
    setConfettiTrigger((value) => value + 1);
  }

  function startDragging(event: PointerEvent<HTMLDivElement>) {
    lastHapticAt.current = 0;
    lastHapticValue.current = loanAmount;
    dragStart.current = {
      amount: loanAmount,
      pointerId: event.pointerId,
      x: event.clientX,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* the portfolio demo drives the ruler with synthetic pointers */
    }
    setIsDragging(true);
  }

  function dragRuler(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== dragStart.current.pointerId) return;
    const dragDistance = dragStart.current.x - event.clientX;
    const amountPerPixel = (maximumValue - minimumValue) / RULER_WIDTH;
    updateLoan(
      dragStart.current.amount + dragDistance * amountPerPixel,
      true,
    );
  }

  function stopDragging(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== dragStart.current.pointerId) return;
    setIsDragging(false);
    dragStart.current.pointerId = -1;
    navigator.vibrate?.(8);
    celebrateSliderSelection();
  }

  function cancelDragging(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== dragStart.current.pointerId) return;
    setIsDragging(false);
    dragStart.current.pointerId = -1;
  }

  function scrollRuler(event: WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const direction = Math.sign(event.deltaX || event.deltaY);
    if (!direction) return;

    updateLoan(loanAmount + direction * valueStep, true);
    if (wheelSettleTimer.current !== null) {
      window.clearTimeout(wheelSettleTimer.current);
    }
    wheelSettleTimer.current = window.setTimeout(() => {
      celebrateSliderSelection();
      wheelSettleTimer.current = null;
    }, 160);
  }

  function useSliderKeys(event: KeyboardEvent<HTMLDivElement>) {
    const keyChanges: Record<string, number> = {
      ArrowLeft: -valueStep,
      ArrowDown: -valueStep,
      ArrowRight: valueStep,
      ArrowUp: valueStep,
      PageDown: isNumberOfFriends ? -10 : -5_000,
      PageUp: isNumberOfFriends ? 10 : 5_000,
    };

    if (event.key === "Home") {
      event.preventDefault();
      updateLoan(minimumValue);
    } else if (event.key === "End") {
      event.preventDefault();
      updateLoan(maximumValue);
    } else if (keyChanges[event.key]) {
      event.preventDefault();
      updateLoan(loanAmount + keyChanges[event.key]);
    }
  }

  function finishSliderKeySelection(event: KeyboardEvent<HTMLDivElement>) {
    if (
      [
        "ArrowLeft",
        "ArrowDown",
        "ArrowRight",
        "ArrowUp",
        "PageDown",
        "PageUp",
        "Home",
        "End",
      ].includes(event.key)
    ) {
      celebrateSliderSelection();
    }
  }

  function getReferralMessage() {
    const referralCopy = isNumberOfFriends
      ? `I could earn ₹${earnings} by referring ${loanAmount} ${loanAmount === 1 ? "friend" : "friends"} for a ${friendLoanType === "cash" ? "Cash Loan" : "Level-up Loan"}!`
      : `Join me and explore your loan options. You could take ${formatLoan(loanAmount)} and I could earn ₹${earnings}!`;

    return `${referralCopy}\n\nUse my referral link to get started:\nhttps://truebalance.onelink.me/refer`;
  }

  function shareReferral() {
    setShowWhatsApp(true);
  }

  async function shareReferralAnotherWay() {
    const message = getReferralMessage();
    if (message) return;
    if (navigator.share) {
      try {
        await navigator.share({ text: message, title: "Refer a friend" });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    window.location.href = `mailto:?subject=${encodeURIComponent("Refer a friend")}&body=${encodeURIComponent(message)}`;
  }

  if (isExistingUser && showExistingDashboard) {
    return (
      <>
        <ExistingUserDashboard
          hideCta={showFaq}
          onBack={() => setShowExistingDashboard(false)}
          onOpenFaq={() => setShowFaq(true)}
          onShareAnother={shareReferralAnotherWay}
          onShareWhatsApp={shareReferral}
          showCashbackBreakdown={flow !== "existing-user"}
          useNumberOfFriendsEarnedValues={
            flow === "existing-user-number-of-friends"
          }
          useOnceReferredEarnedValues={flow === "existing-user"}
        />
        {showFaq && (
          <FaqScreen
            onBack={() => setShowFaq(false)}
            onShareAnother={shareReferralAnotherWay}
            onShareWhatsApp={shareReferral}
          />
        )}
        {showWhatsApp && (
          <WhatsAppShareFlow
            message={getReferralMessage()}
            onClose={() => setShowWhatsApp(false)}
          />
        )}
      </>
    );
  }

  return (
    <div
      className="animated-gradient-bg min-h-full w-full text-[#131e29]"
      data-node-id="139:1501"
    >
      <div className="playful-background" aria-hidden="true">
        <span className="yellow-cloud" />
      </div>
      <main className="relative z-10 mx-auto w-full max-w-[640px] pb-[144px]">
        <header className="referral-back-enter sticky top-0 z-40 mb-5 flex h-14 items-center justify-between bg-white/90 px-[8px] pt-5 pb-5 backdrop-blur-md">
          <button
            aria-label="Go back"
            className="flex size-9 items-center justify-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11a25b]"
            onClick={onBack}
            type="button"
          >
            <img
              alt=""
              height="24"
              src={assets.referralPageBack}
              width="24"
            />
          </button>
        </header>

        {isExistingUser && (
          <div
            className={`sticky top-14 z-30 mx-auto mb-8 w-full transition-[padding] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
              isExistingEntryCompact ? "px-0" : "px-5"
            }`}
            ref={existingEntryRef}
          >
            <button
              className={`mx-auto flex w-full items-center justify-between overflow-hidden border-[0.501px] border-[#fee6d8] text-left transition-[height,max-width,padding,box-shadow,border-radius,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b] ${
                isExistingEntryCompact
                  ? "h-[52px] max-w-[640px] rounded-none px-3 py-1.5 shadow-[0_4px_14px_rgba(19,30,41,0.10)]"
                  : "h-[72px] max-w-[320px] rounded-xl px-4 py-3"
              }`}
              data-node-id="71:10642"
              onClick={() => setShowExistingDashboard(true)}
              style={{
                backgroundImage:
                  "linear-gradient(167.14888337984007deg, rgb(255, 249, 245) 0%, rgb(254, 230, 216) 100%)",
              }}
              type="button"
            >
              <span
                className={`flex min-w-0 items-center transition-[gap] duration-300 ${
                  isExistingEntryCompact ? "gap-2" : "gap-3"
                }`}
              >
                <span
                  className={`shrink-0 transition-[width,height] duration-300 ${
                    isExistingEntryCompact ? "size-6" : "size-[30px]"
                  }`}
                >
                  <img
                    alt=""
                    className="size-full object-contain"
                    height="30"
                    src={assets.entryCoin}
                    width="30"
                  />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block whitespace-nowrap text-[#131e29] transition-[font-size,line-height] duration-300 ${
                      isExistingEntryCompact
                        ? "text-[12px] leading-4"
                        : "text-[14px] leading-[18px]"
                    }`}
                    style={{
                      fontFamily: "'Roboto:Regular'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 400,
                    }}
                  >
                    My cashback earnings
                  </span>
                  <span
                    className={`block whitespace-nowrap text-black transition-[height,font-size,line-height] duration-300 ${
                      isExistingEntryCompact
                        ? "h-5 text-[16px] leading-5"
                        : "h-[30px] text-[22px] leading-7"
                    }`}
                    style={{
                      fontFamily: "'Roboto:Bold'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 700,
                    }}
                  >
                    ₹20,050
                  </span>
                </span>
              </span>
              <span
                className={`ml-2 flex shrink-0 items-center justify-center rounded bg-[#fa823b] text-[12px] leading-4 text-white transition-[height,padding] duration-300 ${
                  isExistingEntryCompact ? "h-7 px-2.5" : "h-8 px-3"
                }`}
              >
                <span
                  style={{
                    fontFamily: "'Roboto:SemiBold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 600,
                  }}
                >
                  View
                </span>
                <img
                  alt=""
                  className={`ml-0.5 transition-[width,height] duration-300 ${
                    isExistingEntryCompact ? "size-3.5" : "size-4"
                  }`}
                  height="16"
                  src={assets.entryArrow}
                  width="16"
                />
              </span>
            </button>
          </div>
        )}

        <section className="flex flex-col gap-6">
          <div
            className="flex w-full flex-col gap-5"
            data-node-id={isNumberOfFriends ? "139:1246" : "139:1506"}
          >
            <div className="flex w-full flex-col gap-6">
              <div className="loan-flow-hero-enter relative flex h-[49px] w-full items-start justify-center">
                <img
                  alt="Refer a friend, earn real cash"
                  className="h-auto w-full max-w-[360px]"
                  height="49"
                  src={assets.referralHeroTitle}
                  width="360"
                />
                <div
                  aria-hidden="true"
                  className="absolute left-[calc(100%-37px)] top-0 flex w-[62px] flex-col items-center opacity-30"
                >
                  <img
                    alt=""
                    className="h-[67px] w-[62px] object-fill"
                    height="67"
                    src={assets.loanFlowHeroAccent}
                    width="62"
                  />
                  <img
                    alt=""
                    className="-mt-1.5 h-[15px] w-[74px]"
                    height="15"
                    src={assets.loanFlowHeroAccentShadow}
                    width="74"
                  />
                </div>
              </div>

              <div className="loan-flow-earnings-enter flex w-full flex-col items-center gap-2">
                <div className="relative flex items-center justify-center gap-2">
                  <p
                    className="text-[26px] leading-8 text-[#131e29]"
                    style={{
                      fontFamily: "'Roboto:Bold'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 700,
                    }}
                  >
                    You can earn
                  </p>
                  <div className="referral-earnings-highlight relative">
                    <MoneyConfetti trigger={confettiTrigger} />
                    <output
                      className="referral-earnings-amount relative z-10 block bg-gradient-to-r from-[#fa823b] from-[3.371%] to-[#ffb92c] to-[124.72%] bg-clip-text text-[36px] leading-[44px] text-transparent tabular-nums"
                      htmlFor="loan-amount"
                      style={{
                        fontFamily: "'Roboto:Bold'",
                        fontVariationSettings: '"wdth" 100',
                        fontWeight: 700,
                      }}
                    >
                      ₹
                      {(isNumberOfFriends
                        ? displayedEarnings
                        : earnings
                      ).toLocaleString("en-IN")}
                    </output>
                    <img
                      alt=""
                      aria-hidden="true"
                      className="referral-earnings-star absolute -right-3 -top-1 size-[18px]"
                      height="18"
                      src={assets.loanFlowEarningsStar}
                      width="18"
                    />
                  </div>
                </div>
              </div>

              <div className="loan-flow-amount-enter -mt-4 flex w-full flex-col items-center">
                <div
                  className="w-full px-5 py-2 text-center text-[26px] leading-8 text-[#131e29]"
                  style={{
                    fontFamily: "'Roboto:Bold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 700,
                  }}
                >
                  {!isNumberOfFriends ? (
                    <>
                      <p
                        className="text-[14px] font-normal leading-[18px]"
                        style={{ fontFamily: "'Roboto:Regular'" }}
                      >
                        When your friend takes a loan of
                      </p>
                      <output
                        className="mt-1 block text-[26px] leading-8"
                        htmlFor="loan-amount"
                      >
                        {selectedValueText}
                      </output>
                    </>
                  ) : (
                    <>
                      <p
                        className="text-[14px] font-normal leading-[18px]"
                        style={{ fontFamily: "'Roboto:Regular'" }}
                      >
                        When you invite
                      </p>
                      <output
                        className="mt-1 block text-[26px] leading-8"
                        htmlFor="loan-amount"
                      >
                        {selectedValueText}
                      </output>
                    </>
                  )}
                </div>
              </div>

              <div
                aria-label={
                  isNumberOfFriends
                    ? "Number of friends"
                    : "Friend's loan amount"
                }
                aria-valuemax={maximumValue}
                aria-valuemin={minimumValue}
                aria-valuenow={loanAmount}
                aria-valuetext={selectedValueText}
                className={`loan-flow-ruler-enter relative mx-auto h-[51px] w-full max-w-[361px] touch-none select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#11a25b] focus-visible:ring-offset-2 ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
                id="loan-amount"
                onKeyDown={useSliderKeys}
                onKeyUp={finishSliderKeySelection}
                onLostPointerCapture={() => setIsDragging(false)}
                onPointerCancel={cancelDragging}
                onPointerDown={startDragging}
                onPointerMove={dragRuler}
                onPointerUp={stopDragging}
                onWheel={scrollRuler}
                role="slider"
                tabIndex={0}
              >
                <div
                  aria-hidden="true"
                  className={`loan-flow-ruler-track-enter absolute left-1/2 top-0 flex h-[62px] items-end justify-between ${
                    isDragging
                      ? ""
                      : "transition-transform duration-150 ease-out"
                  }`}
                  style={{
                    transformOrigin: "center bottom",
                    width: RULER_WIDTH,
                    transform: `translateX(-${rulerOffset}px) scaleY(${
                      isDragging ? 1.04 : 1
                    })`,
                  }}
                >
                  {Array.from({ length: rulerTickCount }, (_, index) => {
                    const selectedTick =
                      (sliderProgress / 100) * (rulerTickCount - 1)
                    const distance = Math.abs(index - selectedTick)
                    const proximity = highlightSelectedTick
                      ? Math.max(0, 1 - distance / 5)
                      : 0
                    const baseHeight =
                      index % 5 === 0 ? 40 : index % 2 === 0 ? 30 : 21

                    return (
                      <span
                        className="w-px shrink-0"
                        key={index}
                        style={{
                          backgroundColor:
                            highlightSelectedTick && distance < 0.7
                              ? "#FF9557"
                              : "#131e29",
                          height: baseHeight + proximity * 7,
                          opacity: 0.48 + proximity * 0.52,
                          transform: `scaleX(${1 + proximity * 0.8})`,
                          transformOrigin: "center bottom",
                          transition:
                            "height 140ms ease, opacity 140ms ease, transform 140ms ease, background-color 140ms ease",
                        }}
                      />
                    )
                  })}
                  {isNumberOfFriends ? (
                    [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(
                      (value) => (
                        <span
                          className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-[10px] text-[#7e868d]"
                          key={value}
                          style={{
                            left: `${((value - 1) / 99) * 100}%`,
                            fontFamily: "'Roboto:Regular'",
                            fontVariationSettings: '"wdth" 100',
                            fontWeight: 400,
                          }}
                        >
                          {value}
                        </span>
                      ),
                    )
                  ) : (
                    <>
                      {[50_000, 100_000, 150_000].map((value) => (
                        <span
                          className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-[10px] text-[#7e868d]"
                          key={value}
                          style={{
                            left: `${((value - MIN_LOAN) / (MAX_LOAN - MIN_LOAN)) * 100}%`,
                            fontFamily: "'Roboto:Regular'",
                            fontVariationSettings: '"wdth" 100',
                            fontWeight: 400,
                          }}
                        >
                          {formatLoan(value)}
                        </span>
                      ))}
                      <span
                        className="absolute left-0 top-0 -translate-x-1/2 whitespace-nowrap text-[10px] text-[#7e868d]"
                        style={{
                          fontFamily: "'Roboto:Regular'",
                          fontVariationSettings: '"wdth" 100',
                          fontWeight: 400,
                        }}
                      >
                        ₹1,000
                      </span>
                      <span
                        className="absolute right-0 top-0 translate-x-1/2 whitespace-nowrap text-[10px] text-[#7e868d]"
                        style={{
                          fontFamily: "'Roboto:Regular'",
                          fontVariationSettings: '"wdth" 100',
                          fontWeight: 400,
                        }}
                      >
                        ₹2,00,000
                      </span>
                    </>
                  )}
                </div>
                <div
                  aria-hidden="true"
                  className={`ruler-marker absolute left-1/2 top-0 z-[3] h-[62px] w-1 -translate-x-1/2 rounded-full bg-[#FF9557] ${
                    isDragging ? "ruler-marker-active" : "ruler-marker-settled"
                  }`}
                />
              </div>

              {!isNumberOfFriends && (
                <p
                  className="loan-flow-description-enter w-full overflow-hidden text-ellipsis whitespace-nowrap px-5 text-center text-[12px] leading-4 text-[#131e29]"
                  style={{
                    fontFamily: "'Roboto:Regular'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 400,
                  }}
                >
                  5% of friend’s loan amount , once their loan is disbursed.
                </p>
              )}
            </div>

            {isNumberOfFriends && (
              <div className="referral-loan-type-enter flex w-full flex-col gap-2">
                <div className="flex flex-col gap-3">
                  <p
                    className="flex h-8 w-full items-center justify-center px-5 py-1 text-center text-[16px] leading-6 text-[#131e29]"
                    style={{
                      fontFamily: "'Roboto:SemiBold'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 600,
                    }}
                  >
                    &amp; they take
                  </p>
                  <div className="flex w-full items-center justify-center px-5 py-1">
                    <div
                      aria-label="Choose loan type"
                      className="relative inline-flex max-w-full items-center gap-0.5 rounded-[20px] border border-[#dcdddf] bg-[#fef2eb] pt-[2px] pr-[2px] pb-[2px] pl-[2px]"
                      ref={loanTypeControlRef}
                      role="group"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-1/2 h-8 rounded-[20px] border border-[#fa823b] bg-white shadow-[0_0_4px_rgba(0,0,0,0.12)] transition-[width,transform] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
                        style={{
                          opacity: loanTypeIndicator.width ? 1 : 0,
                          transform: `translate3d(${loanTypeIndicator.left}px, -50%, 0)`,
                          width: loanTypeIndicator.width,
                        }}
                      />
                      {(
                        [
                          ["cash", "Cash Loan"],
                          ["level-up", "Level Up Loan"],
                        ] as const
                      ).map(([value, label]) => {
                        const selected = friendLoanType === value;
                        return (
                          <button
                            aria-pressed={selected}
                            className={`relative z-10 flex h-8 w-fit shrink-0 items-center justify-center rounded-[20px] px-[var(--radius-2xl)] text-center text-[12px] leading-4 transition-[color,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#fa823b] ${
                              selected
                                ? "text-[#fa823b]"
                                : "text-[#7e868d] opacity-80"
                            }`}
                            key={value}
                            onClick={() => setFriendLoanType(value)}
                            ref={
                              value === "cash"
                                ? cashLoanTabRef
                                : levelUpLoanTabRef
                            }
                            style={{
                              fontFamily: "'Roboto:SemiBold'",
                              fontVariationSettings: '"wdth" 100',
                              fontWeight: 600,
                            }}
                            type="button"
                          >
                            <span
                              className="w-fit whitespace-nowrap"
                              style={{ fontWeight: 200 }}
                            >
                              {label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <p
                  className="w-full overflow-hidden text-ellipsis whitespace-nowrap px-5 py-1 text-center text-[12px] leading-4 text-[#131e29]"
                  style={{
                    fontFamily: "'Roboto:Regular'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 400,
                  }}
                >
                  ₹{perFriendEarning} per friend, once their{" "}
                  {friendLoanType === "cash" ? "Cash Loan" : "Level Up Loan"} is
                  disbursed.
                </p>
              </div>
            )}

          </div>

          <div className="referral-guide-enter mx-auto w-[calc(100%-40px)] max-w-[320px]">
            <section
              className="w-full overflow-hidden rounded-[20px] border border-[#ffedc8] bg-[#fff9f5] pt-6"
              data-node-id="139:1450"
            >
              <div className="flex flex-col items-center gap-3">
                <h2
                  className="text-center text-[18px] leading-[22px]"
                  style={{
                    fontFamily: "'Roboto:Bold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 700,
                  }}
                >
                  How it works?
                </h2>
                <div className="flex items-center gap-2 rounded-[20px] border-[0.501px] border-[#ffe5b0] bg-gradient-to-r from-[#fff9f5] to-[#fff3db] px-3 py-2 backdrop-blur-[8px]">
                  <img
                    alt=""
                    className="animate-pulse [animation-delay:3.5s] [animation-duration:1.2s]"
                    height="12"
                    src={assets.referralPageTaglineStar}
                    width="12"
                  />
                  <p
                    className="whitespace-nowrap text-[12px] leading-4 text-[#131e29]"
                    style={{
                      fontFamily: "'Roboto:Regular'",
                      fontVariationSettings: '"wdth" 100',
                      fontWeight: 400,
                    }}
                  >
                    You invite. They borrow. You earn.
                  </p>
                  <img
                    alt=""
                    className="animate-pulse [animation-delay:3.5s] [animation-duration:1.2s]"
                    height="12"
                    src={assets.referralPageTaglineStar}
                    width="12"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-4">
                <ReferralStep
                  description="Send it on WhatsApp or anywhere else you wish."
                  divider
                  dividerImage={assets.referralPageStepDividerFirst}
                  image={assets.referralPageStepRefer}
                  imageHeight={56}
                  imageWidth={47}
                  title="Share your referral link"
                />
                <ReferralStep
                  description="They join via your referral link & they take Cash Loan or Level Up Loan"
                  divider
                  dividerImage={assets.referralPageStepDividerSecond}
                  image={assets.referralPageStepLoan}
                  imageHeight={52}
                  imageWidth={48}
                  title="Your friend gets a loan"
                />
                <ReferralStep
                  description={"The cashback lands in your True\u00A0Balance wallet instantly."}
                  image={assets.referralPageStepReward}
                  imageHeight={64}
                  imageWidth={48}
                  title={
                    isNumberOfFriends
                      ? `You get upto ₹${perFriendEarning.toLocaleString("en-IN")} per friend`
                      : "You get 5% cashback"
                  }
                />
              </div>
              <div className="mt-2 flex h-8 w-full items-center justify-center bg-[#fff8eb] py-2 text-center">
                <p
                  className="whitespace-nowrap text-[12px] leading-4 text-[#7e868d] underline"
                  style={{
                    fontFamily: "'Roboto:Medium'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 500,
                    textDecorationSkipInk: "none",
                    textUnderlinePosition: "from-font",
                  }}
                >
                  T&amp;Cs apply
                </p>
              </div>
            </section>
          </div>

          <div className="loan-flow-faq-enter">
            <InlineFaqSection />
          </div>
        </section>
      </main>

      {!showFaq && (
        <ShareCta
          horizontal
          onShareAnother={shareReferralAnotherWay}
          onShareWhatsApp={shareReferral}
        />
      )}
      {showFaq && (
        <FaqScreen
          onBack={() => setShowFaq(false)}
          onShareAnother={shareReferralAnotherWay}
          onShareWhatsApp={shareReferral}
        />
      )}
      {showWhatsApp && (
        <WhatsAppShareFlow
          message={getReferralMessage()}
          onClose={() => setShowWhatsApp(false)}
        />
      )}
      {isTotalAmountPopupOpen && (
        <TotalEarningsPopup
          onClose={() => setIsTotalAmountPopupOpen(false)}
        />
      )}
    </div>
  );
}

/* Portfolio: the prototype's "Select a flow" menu, restyled as five clean entry cards in the Refer & Earn
   visual language (warm cream, orange, the prototype's own 3D coins). Same five entry points and handlers;
   the "Loading states" entry is left out of the portfolio demo. Everything after a tap is unchanged. */
const ENTRY_FONT = { fontFamily: "'Roboto:SemiBold'", fontVariationSettings: '"wdth" 100', fontWeight: 600 } as const;

function EntryCard({ index, title, art, onClick }: { index: number; title: string; art: React.ReactNode; onClick: () => void }) {
  return (
    <button
      className="flex w-full items-center gap-3.5 rounded-[20px] border border-[#f6e3d6] bg-white/95 p-2.5 pr-3 text-left shadow-[0_8px_22px_rgba(214,110,40,0.08)] transition-transform active:scale-[0.985]"
      onClick={onClick}
      style={{ animation: `rne-loan-type-arrive 0.56s cubic-bezier(0.16, 0.82, 0.3, 1) ${0.08 + index * 0.07}s both` }}
      type="button"
    >
      <span className="relative flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[15px] bg-gradient-to-br from-[#fff5ec] to-[#ffe4cf]">
        {art}
      </span>
      <span className="min-w-0 flex-1 text-[15px] leading-5 text-[#131e29]" style={ENTRY_FONT}>
        {title}
      </span>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#fa823b] to-[#ffa14f] shadow-[0_4px_10px_rgba(250,130,59,0.32)]">
        <img alt="" className="size-4" src={assets.entryArrow} />
      </span>
    </button>
  );
}

function ReferralLandingPage({
  onContinue,
  onExistingUser,
  onExistingUserNumberOfFriends,
  onLoadingStates,
  onNumberOfFriends,
  onTotalAmountPopup,
}: {
  onContinue: () => void;
  onExistingUser: () => void;
  onExistingUserNumberOfFriends: () => void;
  onLoadingStates: () => void;
  onNumberOfFriends: () => void;
  onTotalAmountPopup: () => void;
}) {
  const coin = (src: string, cls: string) => (
    <img alt="" className={`absolute object-contain drop-shadow-[0_3px_4px_rgba(160,84,20,0.22)] ${cls}`} src={src} />
  );
  return (
    <div className="relative flex min-h-full w-full flex-col justify-center overflow-hidden bg-[#fffaf6] px-5">
      <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,190,140,0.34),rgba(255,214,170,0.12)_45%,transparent_70%)]" />
      <div className="relative flex flex-col gap-3">
        <EntryCard art={coin(assets.referralPageCashbackLeft, "size-[40px] rotate-[-8deg]")} index={0} onClick={onContinue} title="5% of the loan" />
        <EntryCard
          art={
            <>
              {coin(assets.referralPageCashbackRight, "left-1 top-1.5 size-[30px] rotate-[-10deg]")}
              {coin(assets.referralPageCashbackLeft, "bottom-1.5 right-1 size-[30px] rotate-[8deg]")}
            </>
          }
          index={1}
          onClick={onNumberOfFriends}
          title="₹1,000 per friend"
        />
        <EntryCard art={coin(assets.dashboardCoins, "size-[44px]")} index={2} onClick={onExistingUser} title="My earnings" />
        <EntryCard art={coin(assets.dashboardCoins, "size-[44px] scale-x-[-1]")} index={3} onClick={onExistingUserNumberOfFriends} title="Earnings by loan type" />
        <EntryCard
          art={
            <>
              {coin(assets.coinConfettiAngled, "left-1.5 top-1.5 size-[18px] rotate-[-18deg]")}
              {coin(assets.coinConfettiFront, "size-[26px]")}
              {coin(assets.coinConfettiAngled, "bottom-1.5 right-1.5 size-[17px] rotate-[24deg]")}
            </>
          }
          index={4}
          onClick={onTotalAmountPopup}
          title="Total earnings popup"
        />
      </div>
    </div>
  );
}

function LoadingBlock({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded bg-[#e6e8ea] motion-reduce:animate-none ${className}`}
    />
  );
}

const totalEarningsConfettiColors = [
  "#fa823b",
  "#ffb92c",
  "#1db66b",
  "#ffffff",
  "#ffd7c0",
];

function TotalEarningsPopup({ onClose }: { onClose: () => void }) {
  const appShellOverlay = useContext(AppShellOverlayContext);
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [displayedTotal, setDisplayedTotal] = useState(0);
  const amountAnimationFrameRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const entranceFrameRef = useRef<number | null>(null);
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotionRef.current) {
      setIsVisible(true);
    } else {
      entranceFrameRef.current = window.requestAnimationFrame(() => {
        entranceFrameRef.current = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    }

    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      if (entranceFrameRef.current !== null) {
        window.cancelAnimationFrame(entranceFrameRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (reduceMotionRef.current) {
      setDisplayedTotal(20_050);
      return;
    }

    const startedAt = performance.now();
    const duration = 750;
    const animateAmount = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setDisplayedTotal(Math.round(20_050 * progress));

      if (progress < 1) {
        amountAnimationFrameRef.current =
          window.requestAnimationFrame(animateAmount);
      } else {
        amountAnimationFrameRef.current = null;
      }
    };

    amountAnimationFrameRef.current =
      window.requestAnimationFrame(animateAmount);
    return () => {
      if (amountAnimationFrameRef.current !== null) {
        window.cancelAnimationFrame(amountAnimationFrameRef.current);
      }
    };
  }, []);

  function closePopup() {
    if (isClosing || closeTimerRef.current !== null) return;
    if (reduceMotionRef.current) {
      onClose();
      return;
    }

    setIsClosing(true);
    setIsVisible(false);
    closeTimerRef.current = window.setTimeout(onClose, 360);
  }

  const popup = (
    <div
      aria-labelledby="total-earnings-title"
      aria-modal="true"
      className={`${appShellOverlay ? "absolute" : "fixed"} pointer-events-auto inset-0 z-[80] flex items-center justify-center px-5`}
      role="dialog"
    >
      <button
        aria-label="Close total earnings popup"
        className="absolute inset-0 bg-[#131e29]/55 backdrop-blur-[1px]"
        onClick={closePopup}
        style={{
          opacity: isVisible ? 1 : 0,
          transition: reduceMotionRef.current
            ? "none"
            : "opacity 320ms ease",
        }}
        type="button"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        {Array.from({ length: 42 }, (_, index) => (
          <span
            className={`total-earnings-confetti ${
              index % 3 === 0 ? "rounded-full" : ""
            }`}
            key={index}
            style={
              {
                "--confetti-x": `${Math.cos((index / 42) * Math.PI * 2) * (46 + (index % 6) * 3)*3.6}px`,
                "--confetti-y": `${Math.sin((index / 42) * Math.PI * 2) * (48 + (index % 5) * 3)*8}px`,
                "--confetti-rotation": `${360 + (index % 5) * 90}deg`,
                animationDelay: `${index < 22 ? (index % 6) * 32 : 240 + (index % 7) * 34}ms`,
                animationDuration: `${1_250 + (index % 6) * 110}ms`,
                backgroundColor:
                  totalEarningsConfettiColors[
                    index % totalEarningsConfettiColors.length
                  ],
                height: index % 3 === 0 ? 8 : 12,
                opacity: isVisible ? 1 : 0,
                width: index % 3 === 0 ? 8 : 5,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <section
        className="relative z-[2] w-full max-w-[320px] overflow-hidden rounded-[20px] bg-white shadow-[0_20px_60px_rgba(19,30,41,0.28)]"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible
            ? "translate3d(0, 0, 0) scale(1)"
            : isClosing
              ? "translate3d(0, 24px, 0) scale(0.96)"
              : "translate3d(0, -52px, 0) scale(0.94) rotate(-1.5deg)",
          transition: reduceMotionRef.current
            ? "none"
            : isClosing
              ? "transform 340ms cubic-bezier(0.4, 0, 1, 1), opacity 240ms ease-in"
              : "transform 580ms cubic-bezier(0.16, 1.15, 0.3, 1), opacity 240ms ease-out",
        }}
      >
        <div className="flex flex-col items-center gap-3 overflow-hidden rounded-t-[20px] bg-gradient-to-b from-[#fef2eb] to-white px-6 pb-0.5 pt-9">
          <div className="relative h-[75px] w-[88px] overflow-hidden">
            <img
              alt=""
              className="absolute left-[-6px] top-[-10px] h-[98px] w-[98px] max-w-none"
              src={assets.totalEarningsCoins}
            />
          </div>
          <div className="flex flex-col items-center">
            <p
              className="text-[16px] leading-5 text-[#131e29]"
              id="total-earnings-title"
              style={{
                fontFamily: "'Roboto:Medium'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 500,
              }}
            >
              Your total referral earnings
            </p>
            <p
              className="bg-gradient-to-r from-[#fa823b] to-[#ffb92c] bg-clip-text text-[36px] leading-[44px] text-transparent tabular-nums"
              style={{
                fontFamily: "'Roboto:Bold'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 700,
              }}
            >
              ₹{displayedTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-[20px] bg-[#e1fff0] py-1 pl-2 pr-3">
            <img
              alt=""
              className="size-4"
              height="16"
              src={assets.totalEarningsCheck}
              width="16"
            />
            <p
              className="whitespace-nowrap text-[12px] leading-4 text-[#1db66b]"
              style={{
                fontFamily: "'Roboto:Regular'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 400,
              }}
            >
              Credited to your True Balance wallet
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center px-5 pb-0.5 pt-3 text-center">
          <p
            className="text-[14px] leading-[18px] text-[#7e868d]"
            style={{
              fontFamily: "'Roboto:Regular'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 400,
            }}
          >
            Invite more friends to keep growing your cashback.
          </p>
        </div>

        <div className="px-5 pb-6 pt-4">
          <button
            className="flex h-12 w-full items-center justify-center rounded-[6px] bg-[#fa823b] px-5 text-[16px] leading-5 text-white transition-colors hover:bg-[#ee7430] active:bg-[#df6725] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b]"
            onClick={closePopup}
            style={{
              fontFamily: "'Roboto:SemiBold'",
              fontVariationSettings: '"wdth" 100',
              fontWeight: 600,
            }}
            type="button"
          >
            Okay, thanks
          </button>
        </div>

        <button
          aria-label="Close"
          className="absolute right-0 top-0 flex size-12 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#fa823b]"
          onClick={closePopup}
          type="button"
        >
          <img
            alt=""
            height="24"
            src={assets.totalEarningsClose}
            width="24"
          />
        </button>
      </section>
    </div>
  );

  return appShellOverlay ? createPortal(popup, appShellOverlay) : popup;
}

function HomePage({
  numberOfFriendsReferral = false,
  onReferAndEarn,
}: {
  numberOfFriendsReferral?: boolean;
  onReferAndEarn: () => void;
}) {
  const navItems = [
    { icon: assets.homeNavHome, label: "Home", selected: true },
    { icon: assets.homeNavPay, label: "Pay", selected: false },
    { icon: assets.homeNavEarn, label: "Earn", selected: false },
    { icon: assets.homeNavMenu, label: "More", selected: false },
  ];

  return (
    <div
      className="min-h-full w-full bg-[#f5f5f5] pb-20 text-[#131e29]"
      data-node-id="83:707"
    >
      <header className="h-14 w-full bg-white">
        <div className="mx-auto flex h-full w-full max-w-[640px] items-center justify-between px-5">
          <img
            alt="true balance"
            height="16"
            src={assets.homeLogo}
            width="124"
          />
          <span className="relative flex size-9 items-center justify-center">
            <img alt="" height="24" src={assets.homeAlert} width="24" />
            <img
              alt=""
              className="absolute right-1.5 top-2"
              height="6"
              src={assets.homeAlertBadge}
              width="6"
            />
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-col gap-4 px-5 py-2 pb-4">
        <section className="flex w-full flex-col items-center gap-2 overflow-hidden rounded-2xl bg-[#ffe5b0] p-0.5 pb-2">
          <div className="flex w-full flex-col gap-6 rounded-2xl bg-[#fff3db] p-4">
            <div className="flex items-end gap-3">
              <span className="relative size-[46px] shrink-0 rounded-full bg-[#ffe5b0]">
                <img
                  alt=""
                  className="absolute left-px top-1.5 h-[34px] w-[43px] object-contain"
                  src={assets.homeMoney}
                />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span
                  className="text-[14px] leading-5"
                  style={{
                    fontFamily: "'Roboto:SemiBold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 600,
                  }}
                >
                  True Balance In App Loans
                </span>
                <span
                  className="text-[16px] leading-6"
                  style={{
                    fontFamily: "'Roboto:SemiBold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 600,
                  }}
                >
                  ₹1,000 to ₹2,00,000
                </span>
              </span>
            </div>
            <button
              className="flex h-12 w-full items-center justify-center rounded-[6px] bg-[#fa823b] px-5 text-[16px] leading-5 text-white"
              style={{
                fontFamily: "'Roboto:SemiBold'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 600,
              }}
              type="button"
            >
              Apply now
            </button>
          </div>
          <div className="flex max-w-full items-center justify-center gap-1 overflow-hidden whitespace-nowrap px-1 text-[12px] leading-4 text-[#414a52]">
            <span>6 to 12 months</span>
            <img alt="" className="size-1" src={assets.homeDot} />
            <span>Everything in-app</span>
            <img alt="" className="size-1" src={assets.homeDot} />
            <span>Close loan anytime</span>
          </div>
        </section>

        <section className="flex w-full flex-col items-center gap-2 overflow-hidden rounded-2xl bg-[#bcd8ff] p-0.5 pb-2">
          <div className="relative flex w-full flex-col gap-6 overflow-hidden rounded-2xl bg-[#eff6ff] p-4">
            <div className="flex items-end gap-3">
              <span className="relative size-[46px] shrink-0 rounded-full bg-[#bcd8ff]">
                <img
                  alt=""
                  className="absolute left-2 top-2 size-[30px] object-contain"
                  height="30"
                  src={assets.homePremiumLoan}
                  width="30"
                />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span
                  className="text-[14px] leading-5"
                  style={{
                    fontFamily: "'Roboto:SemiBold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 600,
                  }}
                >
                  Premium Loans
                </span>
                <span
                  className="text-[16px] leading-6"
                  style={{
                    fontFamily: "'Roboto:SemiBold'",
                    fontVariationSettings: '"wdth" 100',
                    fontWeight: 600,
                  }}
                >
                  Up to ₹10,00,000
                </span>
              </span>
              <span className="absolute right-4 top-2 flex">
                {[
                  {
                    alt: "Prefr",
                    className: "h-2.5 w-5 object-contain",
                    src: assets.homePartnerPref,
                  },
                  {
                    alt: "Upswing",
                    className: "h-2.5 w-5 object-contain",
                    src: assets.homePartnerUpswing,
                  },
                  {
                    alt: "InCred",
                    className: "size-5 object-contain",
                    src: assets.homePartnerIncred,
                  },
                  {
                    alt: "Muthoot",
                    className: "size-4 object-contain",
                    src: assets.homePartnerMuthoot,
                  },
                ].map((partner, index) => (
                  <span
                    className={`relative flex size-6 items-center justify-center rounded-full bg-white ${
                      index === 0 ? "" : "-ml-1"
                    }`}
                    key={partner.alt}
                  >
                    <img
                      alt=""
                      className="absolute inset-0 size-6"
                      height="24"
                      src={assets.homePartnerRing}
                      width="24"
                    />
                    <img
                      alt={partner.alt}
                      className={partner.className}
                      src={partner.src}
                    />
                  </span>
                ))}
              </span>
            </div>
            <button
              className="flex h-12 w-full items-center justify-center rounded-[6px] bg-[#1879ff] px-5 text-[16px] leading-5 text-white"
              style={{
                fontFamily: "'Roboto:SemiBold'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 600,
              }}
              type="button"
            >
              Apply now
            </button>
          </div>
          <div className="flex max-w-full items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap px-1 text-[12px] leading-4 text-[#414a52]">
            <span>6 to 48 months</span>
            <img alt="" className="size-1" src={assets.homeDot} />
            <span>No hidden charges</span>
            <img alt="" className="size-1" src={assets.homeDot} />
            <span>Low interest</span>
          </div>
        </section>

        <section className="grid w-full grid-cols-2 gap-3">
          <div className="relative h-36 overflow-hidden rounded-2xl border border-[#dcdddf] bg-gradient-to-b from-white via-[#e1fff0] via-[72%] to-[#f1fbf6] p-4">
            <div className="relative z-10 flex flex-col gap-1">
              <p
                className="text-[14px] leading-[18px]"
                style={{
                  fontFamily: "'Roboto:Bold'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 700,
                }}
              >
                Insurance @ ₹34
              </p>
              <p className="max-w-[108px] text-[12px] leading-4 text-[#414a52]">
                Cover from ₹50,000 to ₹1,00,000
              </p>
            </div>
            <img
              alt=""
              className="absolute bottom-[-1px] right-[-7px] h-[74px] w-[95px]"
              src={assets.homeInsuranceShadow}
            />
            <img
              alt=""
              className="absolute bottom-[-16px] right-[-12px] h-[74px] w-[95px]"
              src={assets.homeInsuranceAccent}
            />
            <img
              alt=""
              className="absolute bottom-[-5px] right-[-1px] h-[86px] w-[73px] rotate-[6deg] object-contain"
              src={assets.homeInsurance}
            />
            <span
              className="absolute -top-px right-0 flex h-4 items-center rounded-bl rounded-br bg-gradient-to-r from-[#fba775] to-[#ed722a] px-2 text-[10px] leading-3 tracking-[0.5px] text-white"
              style={{
                fontFamily: "'Roboto:Medium'",
                fontVariationSettings: '"wdth" 100',
                fontWeight: 500,
              }}
            >
              New
            </span>
          </div>

          <button
            aria-label="Open Refer and Earn"
            className="relative flex h-36 flex-col justify-start overflow-hidden rounded-2xl border border-[#dcdddf] bg-gradient-to-b from-white via-[#fef2eb] via-[72%] to-[#fff9f5] p-4 text-left transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fa823b]"
            data-node-id="83:776"
            onClick={onReferAndEarn}
            type="button"
          >
            <span className="relative z-10 flex flex-col gap-1">
              <span
                className="text-[14px] leading-[18px]"
                style={{
                  fontFamily: "'Roboto:Bold'",
                  fontVariationSettings: '"wdth" 100',
                  fontWeight: 700,
                }}
              >
                Refer &amp; Earn!
              </span>
              <span className="max-w-[108px] text-[12px] leading-4 text-[#414a52]">
                {numberOfFriendsReferral ? "Earn up to ₹1,000 per friend" : "Earn 5% cashback per friend"}
              </span>
            </span>
            <img
              alt=""
              className="absolute bottom-[-1px] right-[-7px] h-[74px] w-[95px]"
              src={assets.homeReferShadow}
            />
            <img
              alt=""
              className="absolute bottom-[-17px] right-[-13px] h-[74px] w-[95px]"
              src={assets.homeReferAccent}
            />
            <img
              alt=""
              className="absolute bottom-[-5px] right-[-1px] h-[89px] w-[83px] object-contain"
              src={assets.homeReferEarn}
            />
          </button>
        </section>

        <section className="flex h-10 w-full items-center rounded-xl bg-white px-4">
          <span className="relative size-6 shrink-0">
            <img
              alt=""
              className="absolute inset-0 size-6"
              height="24"
              src={assets.homeSafeBase}
              width="24"
            />
            <img
              alt=""
              className="absolute inset-0 size-6"
              height="24"
              src={assets.homeSafeOverlay}
              width="24"
            />
          </span>
          <p className="ml-2 flex-1 text-[14px] leading-[18px] text-[#414a52]">
            Loan through RBI Licensed NBFCs
          </p>
          <img alt="" height="24" src={assets.homeChevron} width="24" />
        </section>
      </main>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-20 mx-auto flex h-16 w-full max-w-[640px] items-center justify-around border-t border-[#dcdddf] bg-white px-2"
      >
        {navItems.map((item) => (
          <span
            className="flex h-16 min-w-16 flex-1 flex-col items-center justify-center gap-0.5"
            key={item.label}
          >
            <img alt="" height="24" src={item.icon} width="24" />
            <span
              className={`text-[11px] leading-4 tracking-[-0.2px] ${
                item.selected ? "text-[#131e29]" : "text-[#aaaeb2]"
              }`}
            >
              {item.label}
            </span>
          </span>
        ))}
      </nav>
    </div>
  );
}

const referralRoute = "#referral-earnings";
const numberOfFriendsRoute = "#number-of-friends";
const existingUserRoute = "#existing-user";
const existingUserNumberOfFriendsRoute =
  "#existing-user-number-of-friends";
const totalAmountPopupRoute = "#total-amount-popup";
const referralHomeRoute = "#home-referral-earnings";
const numberOfFriendsHomeRoute = "#home-number-of-friends";
const existingUserHomeRoute = "#home-existing-user";
const existingUserNumberOfFriendsHomeRoute =
  "#home-existing-user-number-of-friends";
const totalAmountPopupHomeRoute = "#home-total-amount-popup";
const loadingStatesRoute = "#loading-states";

function isCalculatorRoute(hash: string) {
  return (
    hash === referralRoute ||
    hash === numberOfFriendsRoute ||
    hash === existingUserRoute ||
    hash === existingUserNumberOfFriendsRoute ||
    hash === totalAmountPopupRoute
  );
}

function isHomeRoute(hash: string) {
  return (
    hash === referralHomeRoute ||
    hash === numberOfFriendsHomeRoute ||
    hash === existingUserHomeRoute ||
    hash === existingUserNumberOfFriendsHomeRoute ||
    hash === totalAmountPopupHomeRoute
  );
}

export default function RneProto() {
  const [appShellOverlay, setAppShellOverlay] =
    useState<HTMLDivElement | null>(null);
  const appScrollRef = useRef<HTMLDivElement>(null);
  const [activeRoute, setActiveRoute] = useState(
    () => "",
  );
  const showReferral = isCalculatorRoute(activeRoute);
  const showHome = isHomeRoute(activeRoute);


  useEffect(() => {
    appScrollRef.current?.scrollTo({ behavior: "auto", top: 0 });
  }, [activeRoute]);

  useEffect(() => {
    const urls = showHome
      ? [assets.headline, assets.coinConfettiAngled, assets.coinConfettiFront]
      : showReferral
        ? []
        : [
            assets.homeMoney,
            assets.homePremiumLoan,
            assets.homeInsurance,
            assets.homeReferEarn,
          ];

    urls.forEach((url) => {
      const image = new Image();
      image.decoding = "async";
      image.src = url;
      void image.decode().catch(() => undefined);
    });
  }, [showHome, showReferral]);

  function openReferral(route: string) {
    setActiveRoute(route);
  }

  function closeReferral() {
    setActiveRoute("");
  }

  const screen = showReferral ? (
    <ReferralEarningsPage
      flow={
        activeRoute === numberOfFriendsRoute
          ? "number-of-friends"
          : activeRoute === totalAmountPopupRoute
            ? "existing-user-number-of-friends"
          : activeRoute === existingUserNumberOfFriendsRoute
            ? "existing-user-number-of-friends"
          : activeRoute === existingUserRoute
            ? "existing-user"
            : "loan-amount"
      }
      onBack={closeReferral}
      showTotalAmountPopup={activeRoute === totalAmountPopupRoute}
    />
  ) : showHome ? (
    <HomePage
      numberOfFriendsReferral={
        activeRoute === numberOfFriendsHomeRoute ||
        activeRoute === existingUserNumberOfFriendsHomeRoute ||
        activeRoute === totalAmountPopupHomeRoute
      }
      onReferAndEarn={() =>
        openReferral(
          activeRoute === numberOfFriendsHomeRoute
            ? numberOfFriendsRoute
            : activeRoute === totalAmountPopupHomeRoute
              ? totalAmountPopupRoute
            : activeRoute === existingUserNumberOfFriendsHomeRoute
              ? existingUserNumberOfFriendsRoute
            : activeRoute === existingUserHomeRoute
              ? existingUserRoute
              : referralRoute,
        )
      }
    />
  ) : activeRoute === loadingStatesRoute ? (
    <ExistingUserDashboard
      hideCta
      onBack={closeReferral}
      onOpenFaq={() => undefined}
      onShareAnother={() => undefined}
      onShareWhatsApp={() => undefined}
      simulateLoading
    />
  ) : (
    <ReferralLandingPage
      onContinue={() => openReferral(referralHomeRoute)}
      onExistingUser={() => openReferral(existingUserHomeRoute)}
      onExistingUserNumberOfFriends={() =>
        openReferral(existingUserNumberOfFriendsHomeRoute)
      }
      onLoadingStates={() => openReferral(loadingStatesRoute)}
      onNumberOfFriends={() => openReferral(numberOfFriendsHomeRoute)}
      onTotalAmountPopup={() => openReferral(totalAmountPopupHomeRoute)}
    />
  );

  return (
    <div className="rnp-stage">
      <div className="rnp-shell">
        <AppShellOverlayContext.Provider value={appShellOverlay}>
          <div className="rnp-screen">
            <div aria-hidden="true" className="rnp-status-bar">
              <span className="rnp-status-time">14:35</span>
              <span className="rnp-camera-hole" />
              <span className="rnp-status-icons">
                <span className="rnp-signal">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="rnp-network">5G</span>
                <span className="rnp-battery">
                  <span />
                </span>
              </span>
            </div>
            <div
              className="app-viewport mobile-app-scrollbar"
              ref={appScrollRef}
            >
              {screen}
            </div>
            <div
              className="pointer-events-none absolute inset-0 z-30"
              ref={setAppShellOverlay}
            />
          </div>
        </AppShellOverlayContext.Provider>
      </div>
    </div>
  );
}
