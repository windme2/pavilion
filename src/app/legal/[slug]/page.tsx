import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { LocalizedText } from "@/components/localized-text";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

const PAGES = {
  terms: {
    title: "Terms of Service",
    updated: "Last updated: April 2026",
    intro:
      "These terms govern your use of the Pavilion fractional real estate platform. This deployment is an interactive product demonstration using simulated funds and sample listings.",
    sections: [
      {
        heading: "1. Demo Environment",
        body: "All balances, transactions, rental payouts, and property funding percentages shown in this demo are stored locally in your browser. No real money is transferred and no securities are offered.",
      },
      {
        heading: "2. Fractional Ownership Structure",
        body: "In a production launch, each property is held inside a ring-fenced Special Purpose Vehicle (SPV) or trust structure managed in compliance with applicable Thai capital market regulations.",
      },
      {
        heading: "3. Eligibility & Accounts",
        body: "Live investing requires identity verification (KYC), suitability assessment, and linking a verified Thai bank account prior to funding.",
      },
      {
        heading: "4. Fees & Distributions",
        body: "Pavilion charges a transparent 1% annual management fee deducted from gross rental income. Net rental proceeds are distributed monthly to investor wallets.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: April 2026",
    intro:
      "Pavilion respects your privacy and handles personal data in line with Thailand's Personal Data Protection Act (PDPA).",
    sections: [
      {
        heading: "1. Data Stored in This Demo",
        body: "Your demo name, email, saved properties, and simulated portfolio are stored exclusively in your browser's localStorage and are never transmitted to an external server.",
      },
      {
        heading: "2. How We Would Use Data in Production",
        body: "When operating live, personal and KYC data would be used solely for identity verification, regulatory reporting, escrow settlement, and monthly payout notifications.",
      },
      {
        heading: "3. Your Controls",
        body: "You can clear all local demo data at any time from the user menu in the top right corner by clicking Reset demo data.",
      },
    ],
  },
  risk: {
    title: "Risk Disclosure",
    updated: "Last updated: April 2026",
    intro:
      "Real estate investing carries risk, including the possible loss of principal. Please review the key risk factors before making any investment decision.",
    sections: [
      {
        heading: "1. Market & Valuation Risk",
        body: "Property values in Bangkok can fluctuate due to macroeconomic conditions, interest rates, supply changes, and neighbourhood demand. Projected appreciation is an estimate, not a guarantee.",
      },
      {
        heading: "2. Rental Yield & Vacancy Risk",
        body: "Monthly rental income depends on tenant occupancy and timely rent collection. Unexpected vacancies or maintenance costs can temporarily reduce distributions.",
      },
      {
        heading: "3. Liquidity Risk",
        body: "Fractional real estate is designed as a medium-to-long-term investment (typically 4–7 years). Secondary market exits depend on buyer demand and may not settle immediately in live operation.",
      },
      {
        heading: "4. Illustrative Demo Figures",
        body: "Historical metrics, investor counts, testimonials, and yields presented in this preview are illustrative sample data created for demonstration purposes.",
      },
    ],
  },
} as const;

type Slug = keyof typeof PAGES;

const TITLES_TH: Record<Slug, string> = {
  terms: "ข้อกำหนดการใช้งาน",
  privacy: "นโยบายความเป็นส่วนตัว",
  risk: "คำเตือนความเสี่ยง",
};

export function generateStaticParams() {
  return (Object.keys(PAGES) as Slug[]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = PAGES[slug as Slug];
  return page ? { title: page.title, description: page.intro } : { title: "Page not found" };
}

export default function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-[820px] px-6 py-14">
        <Link href="/" className="inline-flex min-h-6 items-center gap-1.5 text-[13px] text-muted hover:text-ink">
          <ArrowLeft className="size-3.5" /> <LocalizedText en="Back to home" th="กลับหน้าแรก" />
        </Link>
        <Suspense fallback={<LegalSkeleton />}>
          <LegalContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

function LegalSkeleton() {
  return (
    <div className="mt-6">
      <div className="h-8 w-64 animate-pulse rounded-full bg-black/5" />
      <div className="mt-6 h-12 w-80 max-w-full animate-pulse rounded-xl bg-black/5" />
      <div className="mt-6 h-24 animate-pulse rounded-2xl bg-black/5" />
    </div>
  );
}

async function LegalContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in PAGES)) notFound();
  const page = PAGES[slug as Slug];

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["terms", "Terms", "ข้อกำหนด"],
            ["privacy", "Privacy", "ความเป็นส่วนตัว"],
            ["risk", "Risk disclosure", "คำเตือนความเสี่ยง"],
          ] as const
        ).map(([k, label, labelTh]) => (
          <Link
            key={k}
            href={`/legal/${k}`}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors",
              k === slug ? "bg-ink text-white" : "bg-canvas text-muted hover:text-ink",
            )}
          >
            <LocalizedText en={label} th={labelTh} />
          </Link>
        ))}
      </div>

      <h1 className="mt-6 text-[34px] leading-tight font-medium tracking-[-0.04em] sm:text-[44px]">
        <LocalizedText en={page.title} th={TITLES_TH[slug as Slug]} />
      </h1>
      <p className="mt-2 text-[12px] text-muted">
        <LocalizedText en={page.updated} th="ปรับปรุงล่าสุด: เมษายน 2569" />
      </p>
      <p lang="th" className="th-only mt-4 rounded-xl bg-canvas px-4 py-3 text-[13px] leading-relaxed text-ink/80">
        เอกสารฉบับนี้มีเฉพาะภาษาอังกฤษ เนื้อหาด้านล่างจึงแสดงเป็นภาษาอังกฤษ
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-cream p-4 text-[13px] leading-relaxed text-ink/80">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-accent" />
        <p lang="en">{page.intro}</p>
      </div>

      <div lang="en" className="mt-8 space-y-6">
        {page.sections.map((sec) => (
          <section key={sec.heading} className="border-b border-line pb-6 last:border-0">
            <h2 className="text-[17px] font-semibold tracking-tight">{sec.heading}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{sec.body}</p>
          </section>
        ))}
      </div>
    </>
  );
}
