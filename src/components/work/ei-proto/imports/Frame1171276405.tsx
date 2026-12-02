// From the Figma Make file "Embedded Insurance Proto" (src/imports/Frame1171276405), unchanged.
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import svgPaths from "./svg-otnzqpladu";

function Enable({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className={`content-stretch flex gap-[12px] h-[24px] items-center relative shrink-0 ${collapsed ? "w-auto" : "w-full"}`} data-name="Enable">
      <div className="relative shrink-0" data-name="List Title">
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex gap-[4px] items-center relative size-full">
            <div className="[word-break:break-word] flex flex-col font-['Roboto:Regular',sans-serif] font-normal justify-center leading-[0] overflow-hidden relative shrink-0 text-[#7e868d] text-[12px] text-ellipsis whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
              <p className="leading-[16px] overflow-hidden text-ellipsis">Monthly EMI</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const ODO_H = 24;

/* Digit-roll counter — the EMI only ever changes when True Care Max is added or
   removed, so the ribbons animate off the value prop rather than on mount. */
function EmiOdometer({ value }: { value: number }) {
  const digits = String(value).padStart(3, "0").split("");
  const ribbonsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const prevRef = useRef(value);
  // The ribbons are positioned imperatively from here on. React must not re-write
  // `transform` on re-render: it commits the destination before the effect runs, which
  // leaves every non-wrapping column already parked on its target (nothing to animate)
  // and every wrapping column animating backwards out of it.
  // eslint-disable-next-line react-hooks/refs -- copied as-is from the Make prototype
  const mountValue = useRef(value).current;
  const mountDigits = String(mountValue).padStart(3, "0").split("");

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    if (from === value) return;

    const fromS = String(from).padStart(3, "0");
    const toS = String(value).padStart(3, "0");
    const goUp = value > from;
    const ribbons = ribbonsRef.current;

    // Step 1: pre-position wrapping digits instantly (no transition)
    ribbons.forEach((ribbon, i) => {
      if (!ribbon) return;
      const f = Number(fromS[i]);
      const t = Number(toS[i]);
      ribbon.style.transition = "none";
      if (!goUp && f < t) {
        ribbon.style.transform = `translateY(${-(10 + f) * ODO_H}px)`;
      } else {
        // Anchor the rest on the digit they are leaving, so the tween has a start point
        ribbon.style.transform = `translateY(${-(f * ODO_H)}px)`;
      }
    });

    // Step 2: double RAF ensures pre-position commits before animation fires
    const timers: ReturnType<typeof setTimeout>[] = [];
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        ribbons.forEach((ribbon, i) => {
          if (!ribbon) return;
          const f = Number(fromS[i]);
          const t = Number(toS[i]);
          let endPos;
          if (goUp) {
            endPos = t > f ? -(t * ODO_H) : -((10 + t) * ODO_H);
          } else {
            endPos = -(t * ODO_H);
          }
          // 1.6s with ease-out deceleration
          ribbon.style.transition = "transform 1.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
          ribbon.style.transform = `translateY(${endPos}px)`;

          // Snap back to canonical position after animation (invisible — same digit shown)
          const wraps = (goUp && t <= f) || (!goUp && f < t);
          if (wraps) {
            timers.push(
              setTimeout(() => {
                ribbon.style.transition = "none";
                ribbon.style.transform = `translateY(${-(t * ODO_H)}px)`;
              }, 1700),
            );
          }
        });
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      timers.forEach(clearTimeout);
    };
  }, [value]);

  return (
    <span className="emi-odometer" aria-label={`₹${value}`}>
      {digits.map((d, i) => (
        <span className="odo-col" key={i}>
          <span
            className="odo-ribbon"
            ref={(el) => {
              ribbonsRef.current[i] = el;
            }}
            style={{ transform: `translateY(${-Number(mountDigits[i]) * ODO_H}px)` }}
          >
            {Array.from({ length: 20 }, (_, k) => (
              <span className="odo-cell" key={k}>
                {k % 10}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function Frame1({ emi = 467 }: { emi?: number }) {
  return (
    <div className="content-stretch flex items-center relative shrink-0">
      <div className="[word-break:break-word] flex flex-col font-['Roboto:SemiBold',sans-serif] font-semibold justify-center leading-[0] relative shrink-0 text-[#131e29] text-[16px] text-right whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        <p className="leading-[24px] flex items-center">
          ₹<EmiOdometer value={emi} />
        </p>
      </div>
    </div>
  );
}

function Value({ collapsed = false, expanded = false, onToggle, emi = 467 }: { collapsed?: boolean; expanded?: boolean; onToggle?: () => void; emi?: number }) {
  return (
    <div className="content-stretch flex gap-[2px] items-center relative shrink-0" data-name="Value">
      <Frame1 emi={emi} />
      {/* Once sticky the unfold glyph becomes the handle for the EMI breakdown */}
      <div
        className={`relative shrink-0 size-[20px] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? "cursor-pointer" : ""} ${expanded ? "rotate-180" : ""}`}
        data-name="icon"
        role={collapsed ? "button" : undefined}
        aria-label={collapsed ? "Toggle EMI breakdown" : undefined}
        aria-expanded={collapsed ? expanded : undefined}
        onClick={collapsed ? onToggle : undefined}
      >
        <svg className="absolute block inset-0 size-full" fill="none" height="20" preserveAspectRatio="none" viewBox="0 0 20 20" width="20">
          <g id="ic_unfold_function">
            <path d={svgPaths.p71a080} fill="#AAAEB2" id="vector" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function Combination({ collapsed = false, expanded = false, onToggle, emi = 467 }: { collapsed?: boolean; expanded?: boolean; onToggle?: () => void; emi?: number }) {
  return (
    <div className={`content-stretch flex relative shrink-0 transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? (expanded ? "flex-row items-center justify-between grow w-full" : "flex-row items-center gap-[6px] w-auto") : "flex-col items-start justify-center w-[80px]"}${collapsed ? " cursor-pointer select-none" : ""}`}
      data-name="Combination"
      role={collapsed ? "button" : undefined}
      aria-expanded={collapsed ? expanded : undefined}
      onClick={collapsed ? onToggle : undefined}
    >
      <Enable collapsed={collapsed} />
      <Value collapsed={collapsed} expanded={expanded} emi={emi} />
    </div>
  );
}

function Frame() {
  return (
    <div className="content-stretch flex items-center justify-center py-[2px] relative shrink-0">
      <p className="[word-break:break-word] font-['Roboto:Medium',sans-serif] font-medium leading-[12px] relative shrink-0 text-[#1879ff] text-[10px] text-center tracking-[0.5px] whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        Flexible
      </p>
    </div>
  );
}

function Group() {
  return (
    <div className="content-stretch flex items-center relative shrink-0" data-name="Group">
      <Frame />
    </div>
  );
}

function Enable1() {
  return (
    <div className="content-stretch flex gap-[4px] h-[24px] items-center relative shrink-0 w-full" data-name="Enable">
      <div className="relative shrink-0" data-name="List Title">
        <div className="flex flex-row items-center size-full">
          <div className="content-stretch flex gap-[4px] items-center relative size-full">
            <div className="[word-break:break-word] flex flex-col font-['Roboto:Regular',sans-serif] font-normal justify-center leading-[0] overflow-hidden relative shrink-0 text-[#7e868d] text-[12px] text-ellipsis whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
              <p className="leading-[16px] overflow-hidden text-ellipsis">Tenure</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-[#eaf3ff] h-[20px] relative rounded-[4px] shrink-0" data-name="Label/Rectangle">
        <div className="flex flex-col items-center justify-center size-full">
          <div className="content-stretch flex flex-col items-center justify-center px-[4px] relative size-full">
            <Group />
          </div>
        </div>
      </div>
    </div>
  );
}

function Frame2() {
  return (
    <div className="content-stretch flex items-center relative shrink-0">
      <div className="[word-break:break-word] flex flex-col font-['Roboto:SemiBold',sans-serif] font-semibold justify-center leading-[0] relative shrink-0 text-[#131e29] text-[16px] text-right whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        <p className="leading-[24px]">12 EMIs</p>
      </div>
    </div>
  );
}

function Value1() {
  return (
    <div className="content-stretch flex items-start relative shrink-0" data-name="Value">
      <Frame2 />
    </div>
  );
}

function Combination1() {
  return (
    <div className="content-stretch flex flex-col items-start justify-center relative shrink-0" data-name="Combination">
      <Enable1 />
      <Value1 />
    </div>
  );
}

function ListTitle() {
  return (
    <div className="content-stretch flex items-center relative shrink-0" data-name="List Title">
      <div className="[word-break:break-word] flex flex-col font-['Roboto:Regular',sans-serif] font-normal justify-center leading-[0] overflow-hidden relative shrink-0 text-[#7e868d] text-[12px] text-ellipsis whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        <p className="leading-[16px] overflow-hidden text-ellipsis">Estimated APR</p>
      </div>
    </div>
  );
}

function Enable2({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className={`content-stretch flex h-[24px] items-center relative shrink-0 ${collapsed ? "w-auto" : "w-full"}`} data-name="Enable">
      <ListTitle />
    </div>
  );
}

function Frame3() {
  return (
    <div className="content-stretch flex items-center relative shrink-0">
      <div className="[word-break:break-word] flex flex-col font-['Roboto:SemiBold',sans-serif] font-semibold justify-center leading-[0] relative shrink-0 text-[#131e29] text-[16px] text-right whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        <p className="leading-[24px]">48%</p>
      </div>
    </div>
  );
}

function Value2() {
  return (
    <div className="content-stretch flex items-center relative shrink-0" data-name="Value">
      <Frame3 />
    </div>
  );
}

function Combination2({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className={`content-stretch flex relative shrink-0 transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? "flex-row items-center gap-[6px] w-auto" : "flex-col items-start justify-center w-[82px]"}`} data-name="Combination">
      <Enable2 collapsed={collapsed} />
      <Value2 />
    </div>
  );
}

function MultilineList({ collapsed = false, expanded = false, onToggle, emi = 467 }: { collapsed?: boolean; expanded?: boolean; onToggle?: () => void; emi?: number }) {
  return (
    <div className="relative rounded-[8px] shrink-0 w-full" data-name="Multiline List">
      <div className="flex flex-row items-center justify-center size-full">
        <div className={`content-stretch flex items-center px-[16px] relative size-full transition-[padding,column-gap] duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed && expanded ? "justify-start" : "justify-between"} ${collapsed ? "py-0" : "py-[8px]"}`}>
          <Combination collapsed={collapsed} expanded={expanded} onToggle={onToggle} emi={emi} />
          <Divider collapsed={collapsed} />
          {/* Tenure: 1fr -> 0fr animates the real width, so the row reflows continuously
              instead of sitting still under a max-width and then snapping shut */}
          <div className={`grid shrink-0 transition-[grid-template-columns] duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? "grid-cols-[0fr]" : "grid-cols-[1fr]"}`}>
            <div className="min-w-0 overflow-hidden">
              {/* Fade well ahead of the width tween so the label is already gone by the time
                  the clip edge would start slicing through it; on the way back it waits for
                  the column to reopen before appearing */}
              <div
                className={`w-max origin-left transition-[opacity,transform] [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? "opacity-0 scale-95 duration-150" : "opacity-100 scale-100 duration-200 delay-150"}`}
              >
                <Combination1 />
              </div>
            </div>
          </div>
          <Divider collapsed={collapsed} />
          {/* Estimated APR steps aside once the breakdown drawer is open — it is listed inside */}
          <div className={`grid shrink-0 transition-[grid-template-columns,opacity] duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed && expanded ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] opacity-100"}`}>
            <div className="min-w-0 overflow-hidden">
              <div className="w-max">
                <Combination2 collapsed={collapsed} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Divider({ collapsed }: { collapsed: boolean }) {
  return (
    <div className={`relative shrink-0 overflow-hidden transition-[width,height,opacity] duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? "w-0 h-[24px] opacity-0" : "w-px h-[40px] opacity-100"}`} data-name="Divider/Vertical">
      <div className="absolute border border-[#f5f5f5] border-solid inset-0" data-name="Line" />
    </div>
  );
}

function UpwardTail() {
  return (
    <div className="content-stretch flex flex-col h-[10px] items-center relative shrink-0 w-full" data-name="Upward tail">
      <div className="h-[11px] relative shrink-0 w-[18px]" data-name="Triangle">
        <div className="absolute inset-[10.53%_0_0_0]">
          <svg className="block size-full" fill="none" height="9.84163" preserveAspectRatio="none" viewBox="0 0 18 9.84163" width="18">
            <path clipRule="evenodd" d={svgPaths.p2f221af0} fill="#EAF3FF" fillRule="evenodd" id="Triangle" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Frame4() {
  return (
    <div className="content-stretch flex items-center justify-center relative shrink-0">
      <div className="[word-break:break-word] flex flex-col font-['Roboto:Medium',sans-serif] font-medium justify-center leading-[0] relative shrink-0 text-[#eaf3ff] text-[10px] text-center tracking-[0.5px] whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        <p className="leading-[12px]">TIP</p>
      </div>
    </div>
  );
}

function Group1() {
  return (
    <div className="content-stretch flex items-center relative shrink-0" data-name="Group">
      <Frame4 />
    </div>
  );
}

function Frame5() {
  return (
    <div className="content-stretch flex gap-[4px] items-center relative shrink-0 w-full">
      <div className="bg-[#1879ff] h-[16px] relative rounded-[4px] shrink-0" data-name="Rectangle">
        <div className="flex flex-col items-center justify-center size-full">
          <div className="content-stretch flex flex-col items-center justify-center px-[4px] relative size-full">
            <Group1 />
          </div>
        </div>
      </div>
      <p className="[word-break:break-word] bg-clip-text font-['Roboto:SemiBold',sans-serif] font-semibold leading-[24px] relative shrink-0 text-[16px] text-[transparent] whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100', backgroundImage: "linear-gradient(94.18861877835796deg, rgb(59, 59, 255) 0.29901%, rgb(59, 59, 255) 16.769%, rgb(29, 169, 244) 80.592%)" }}>{`Repay flexibly, Save on interest `}</p>
    </div>
  );
}

function Frame6() {
  return (
    <div className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0 w-full">
      <Frame5 />
    </div>
  );
}

function IcQuickSingle() {
  return (
    <div className="absolute inset-0 overflow-clip" data-name="ic_quick_single">
      <div className="-translate-x-1/2 absolute aspect-[12/20] bottom-[16.67%] left-1/2 top-[16.67%]" data-name="Vector">
        <svg className="absolute block inset-0 size-full" fill="none" height="10.6667" preserveAspectRatio="none" viewBox="0 0 6.4 10.6667" width="6.4">
          <path d={svgPaths.peedb980} fill="#589EFF" id="Vector" />
        </svg>
      </div>
    </div>
  );
}

function Title() {
  return (
    <div className="content-stretch flex items-center relative shrink-0 w-full" data-name="title">
      <div className="relative shrink-0 size-[16px]" data-name="default/quick">
        <IcQuickSingle />
      </div>
      <p className="[word-break:break-word] font-['Roboto:SemiBold',sans-serif] font-semibold leading-[16px] relative shrink-0 text-[#0c55ba] text-[12px] whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        Close Loan Early
      </p>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="content-stretch flex flex-col items-start justify-center relative shrink-0 w-full" data-name="Paragraph">
      <p className="[word-break:break-word] font-['Roboto:Regular',sans-serif] font-normal leading-[0] relative shrink-0 text-[#7e868d] text-[0px] tracking-[-0.2px] w-full" style={{ fontVariationSettings: '"wdth" 100' }}>
        <span className="leading-[16px] text-[#414a52] text-[11px]" style={{ fontVariationSettings: '"wdth" 100' }}>
          Save up to 72%
        </span>
        <span className="leading-[16px] text-[#414a52] text-[11px]" style={{ fontVariationSettings: '"wdth" 100' }}>{` interes`}</span>
        <span className="leading-[16px] text-[#414a52] text-[11px]" style={{ fontVariationSettings: '"wdth" 100' }}>{`t & `}</span>
        <span className="font-['Roboto:Medium',sans-serif] font-medium leading-[16px] text-[#414a52] text-[11px]" style={{ fontVariationSettings: '"wdth" 100' }}>
          get higher next loan
        </span>
      </p>
    </div>
  );
}

function Title1() {
  return (
    <div className="content-stretch flex items-center relative shrink-0 w-full" data-name="title">
      <div className="relative shrink-0 size-[16px]" data-name="small/calendar/lightblue">
        <svg className="absolute block inset-0 size-full" fill="none" height="16" preserveAspectRatio="none" viewBox="0 0 16 16" width="16">
          <g id="ic_calendar_s_lightblue_color">
            <rect fill="#D7E8FF" height="10" id="Rectangle" rx="2" width="10.6667" x="2.66666" y="3.33335" />
            <path clipRule="evenodd" d={svgPaths.p34d9c780} fill="#93C0FF" fillRule="evenodd" id="Path 8 (Stroke)" />
            <path clipRule="evenodd" d={svgPaths.pb19880} fill="#93C0FF" fillRule="evenodd" id="Path 8 Copy (Stroke)" />
            <path d={svgPaths.p3c9dc3f0} fill="#1879FF" id="Path 2" />
          </g>
        </svg>
      </div>
      <p className="[word-break:break-word] font-['Roboto:SemiBold',sans-serif] font-semibold leading-[16px] relative shrink-0 text-[#0c55ba] text-[12px] whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
        Prepay Multiple EMIs
      </p>
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="content-stretch flex flex-col items-start justify-center relative shrink-0 w-full" data-name="Paragraph">
      <p className="[word-break:break-word] font-['Roboto:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[#414a52] text-[0px] tracking-[-0.2px] w-full" style={{ fontVariationSettings: '"wdth" 100' }}>
        <span className="leading-[16px] text-[11px]">{`Prepay whenever `}</span>
        <span className="font-['Roboto:Regular',sans-serif] font-normal leading-[16px] text-[11px]" style={{ fontVariationSettings: '"wdth" 100' }}>
          you have extra money
        </span>
      </p>
    </div>
  );
}

function Frame7() {
  return (
    <div className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0 w-full">
      <div className="bg-white relative rounded-[10px] shrink-0 w-[138px]" data-name="Container">
        <div className="content-stretch flex flex-col gap-[4px] items-start px-[8px] py-[10px] relative size-full">
          <Title />
          <Paragraph />
        </div>
      </div>
      <div className="bg-white relative rounded-[10px] shrink-0 w-[147px]" data-name="Container">
        <div className="content-stretch flex flex-col gap-[4px] items-start px-[8px] py-[10px] relative size-full">
          <Title1 />
          <Paragraph1 />
        </div>
      </div>
    </div>
  );
}

function Container() {
  return (
    <div className="bg-[#eaf3ff] relative rounded-[8px] shrink-0 w-full" data-name="Container">
      <div className="content-stretch flex flex-col gap-[10px] items-start px-[8px] py-[10px] relative size-full">
        <Frame6 />
        <Frame7 />
      </div>
    </div>
  );
}

function BreakdownRow({ label, value, tone, link }: { label: ReactNode; value: string; tone?: "purple"; link?: boolean }) {
  return (
    <div className="flex items-center justify-between min-h-[20px] w-full">
      <div className={`flex items-center gap-[4px] font-['Roboto:Regular',sans-serif] font-normal text-[13px] leading-[20px] ${tone === "purple" ? "text-[#7d2ae8] font-medium" : "text-[#7e868d]"}`} style={{ fontVariationSettings: '"wdth" 100' }}>
        {label}
      </div>
      <span className={`shrink-0 font-['Roboto:Regular',sans-serif] font-normal text-[13px] leading-[20px] text-right ${link ? "text-[#1879ff] underline cursor-pointer" : "text-[#131e29]"}`} style={{ fontVariationSettings: '"wdth" 100' }}>
        {value}
      </span>
    </div>
  );
}

/* EMI breakdown — only reachable from the sticky (collapsed) card */
function EmiBreakdown({ expanded, showTrueCare }: { expanded: boolean; showTrueCare: boolean }) {
  return (
    <div
      className={`w-full overflow-hidden transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${expanded ? "max-h-[420px] opacity-100" : "max-h-0 opacity-0"}`}
      data-name="EMI breakdown"
    >
      <div className="flex flex-col gap-[10px] px-[16px] pt-[10px] pb-[12px] w-full">
        <div className="h-px w-full bg-[#eaebec]" />
        <BreakdownRow label="Amount you receive" value="₹5,000" />
        <BreakdownRow label="Processing fee" value="+₹457" />
        {showTrueCare && <BreakdownRow label="True Care Max" value="+₹399" tone="purple" />}
        <BreakdownRow label="Principal amount" value="₹5,856" />
        <BreakdownRow
          label={
            <>
              Tenure
              <span className="bg-[#eaf3ff] text-[#1879ff] text-[10px] font-medium leading-[12px] tracking-[0.5px] rounded-[4px] px-[4px] py-[2px]">Flexible</span>
            </>
          }
          value="12 months"
        />
        <BreakdownRow label="Monthly interest" value="3%" />
        <BreakdownRow label="Late payment penal charges" value="Detail" link />
        <BreakdownRow label="Estimated APR" value="48%" />
      </div>
    </div>
  );
}

export default function Frame8({ collapsed = false, expanded = false, showTrueCare = false, onToggleExpand, emi = 467 }: { collapsed?: boolean; expanded?: boolean; showTrueCare?: boolean; onToggleExpand?: () => void; emi?: number }) {
  return (
    <div className={`bg-white content-stretch flex flex-col items-start relative rounded-[8px] size-full transition-[padding] duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? "pt-0 pb-0" : "pt-[4px] pb-[12px]"}`}>
      <div aria-hidden className="absolute border border-[#eaebec] border-solid inset-0 pointer-events-none rounded-[8px]" />
      <MultilineList collapsed={collapsed} expanded={expanded} onToggle={onToggleExpand} emi={emi} />
      {collapsed && <EmiBreakdown expanded={expanded} showTrueCare={showTrueCare} />}
      {/* TIP block: 1fr -> 0fr animates the true height, unlike max-height which idles
          for most of the transition and then drops the last stretch in one frame */}
      <div className={`grid relative shrink-0 w-full transition-[grid-template-rows,opacity] duration-300 [transition-timing-function:cubic-bezier(0.22,0.61,0.36,1)] ${collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`} data-name="lvl_tenureless">
        <div className="min-h-0 overflow-hidden">
          <div className="content-stretch flex flex-col items-start px-[10px] relative w-full">
            <UpwardTail />
            <Container />
          </div>
        </div>
      </div>
    </div>
  );
}
