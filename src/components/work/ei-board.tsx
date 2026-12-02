"use client";
import { FlowBoard, type Shot } from "@/components/work/flow-board";

/**
 * Embedded Insurance screens on the same arc carousel as UPI AutoPay. Each is a 3x export (1080 x 2400)
 * of a full screen in the Figma "Consent - Flow" section, in the order of the Option 1 journey.
 */
const B = "/work/ei-board";
const SHOTS: Shot[] = [
  { screen: `${B}/s1.png`, name: "Loan offers", w: 1080, h: 2400 },
  { screen: `${B}/s2.png`, name: "Offer details", w: 1080, h: 2400 },
  { screen: `${B}/s3.png`, name: "True Care Max", w: 1080, h: 2400 },
  { screen: `${B}/s4.png`, name: "True Care Max added", w: 1080, h: 2400 },
  { screen: `${B}/s5.png`, name: "EMI breakdown", w: 1080, h: 2400 },
  { screen: `${B}/s6.png`, name: "Second chance to add", w: 1080, h: 2400 },
  { screen: `${B}/s7.png`, name: "Added before taking the loan", w: 1080, h: 2400 },
  { screen: `${B}/s8.png`, name: "Monthly EMI updated", w: 1080, h: 2400 },
  { screen: `${B}/s9.png`, name: "Loan approved", w: 1080, h: 2400 },
];

export function EiBoard() {
  return <FlowBoard shots={SHOTS} label="Embedded Insurance" />;
}
