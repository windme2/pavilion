import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center px-6 py-24">
        <div className="max-w-[460px] text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-cream text-accent">
            <Building2 className="size-5" />
          </span>
          <p className="mt-5 text-[12px] font-semibold tracking-widest text-muted uppercase">404 · Page not found</p>
          <h1 className="mt-2 text-[36px] leading-tight font-medium tracking-[-0.04em] sm:text-[44px]">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">
            The page or property you&apos;re looking for may have moved or closed. Explore open Bangkok properties instead.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-white hover:bg-black"
            >
              Browse properties <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-full px-5 py-2.5 text-[13px] font-medium ring-1 ring-line hover:bg-canvas"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
