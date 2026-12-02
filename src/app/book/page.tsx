import type { Metadata } from "next";
import { siteUrl } from "@/config/site";
import { Booking } from "@/components/book/booking";

export const metadata: Metadata = {
  title: "Book a call",
  description: "Book a 20-minute call with Shubham Soni about a role, a product or his work.",
  alternates: { canonical: `${siteUrl}/book` },
};

export default function BookPage() {
  return <Booking />;
}
