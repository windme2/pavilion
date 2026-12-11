import type { Metadata } from "next";
import { Portfolio } from "@/components/portfolio";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "My portfolio",
  description: "Track your Bangkok property holdings, rental income and wallet in one place.",
};

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader active="portfolio" />
      <main className="min-h-[70vh]">
        <Portfolio />
      </main>
      <SiteFooter />
    </div>
  );
}
