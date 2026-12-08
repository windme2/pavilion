import { usd } from "@/lib/utils";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Browse } from "@/components/browse";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Browse properties",
  description: `Vetted Bangkok homes open for fractional investment from ${usd(10_000)}.`,
};

function BrowseSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-24">
      <div className="h-10 w-72 animate-pulse rounded-full bg-black/5" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-[360px] animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader active="properties" />
      <main className="min-h-[70vh]">
        <Suspense fallback={<BrowseSkeleton />}>
          <Browse />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
