/* eslint-disable @next/next/no-img-element -- a sprite cropped by percentages, exactly as in the Make file */
// From the Figma Make file "Embedded Insurance Proto" (src/imports/InsuranceIcon). Only the image path
// changed: the PNG is served from /public instead of being imported.
const imgIcons = "/work/ei-proto/insurance-icon.png";

export default function InsuranceIcon({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="insurance_icon">
      <div className="-translate-x-1/2 absolute aspect-[468/542] bottom-[4.17%] left-1/2 top-0" data-name="icons">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[188.93%] left-[-46.37%] max-w-none top-[-44.83%] w-[328.21%]" src={imgIcons} />
        </div>
      </div>
    </div>
  );
}
