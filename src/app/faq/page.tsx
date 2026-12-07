import type { Metadata } from "next";
import { Cta } from "@/components/cta";
import { Faq } from "@/components/faq";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about fractional real estate investing with Pavilion.",
};

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader active="faq" />
      <main>
        <Faq standalone />
        <Cta />
      </main>
      <SiteFooter />
    </div>
  );
}
