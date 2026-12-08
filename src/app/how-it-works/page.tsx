import { usd } from "@/lib/utils";
import type { Metadata } from "next";
import { Cta } from "@/components/cta";
import { HowItWorks } from "@/components/how-it-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "How it works",
  description: `Start investing in vetted Bangkok real estate in three simple steps from ${usd(10_000)}.`,
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader active="how" />
      <main>
        <HowItWorks standalone />
        <Cta />
      </main>
      <SiteFooter />
    </div>
  );
}
