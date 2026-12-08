"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { properties, PROPERTY_TYPES, PROPERTY_TYPE_LABELS_TH, type PropertyType } from "@/lib/data";
import { cn } from "@/lib/utils";
import { ListingCard } from "./listing-card";
import { LocalizedText } from "./localized-text";

const tabs: ("All" | PropertyType)[] = ["All", ...PROPERTY_TYPES];

export function PropertiesSection() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const list = properties.filter((p) => tab === "All" || p.type === tab).slice(0, 4);

  return (
    <section id="properties" className="scroll-mt-16 bg-canvas py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-[560px] text-[36px] leading-[1.05] font-medium tracking-[-0.04em] sm:text-[48px]">
              <LocalizedText
                en={
                  <>
                    Hand-picked properties,{" "}
                    <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">open now</span>
                  </>
                }
                th={
                  <>
                    ทรัพย์คัดสรรคุณภาพ{" "}
                    <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">เปิดลงทุนแล้ว</span>
                  </>
                }
              />
            </h2>
            <p className="mt-2 text-[13px] text-muted">
              <LocalizedText
                en={`Featured opportunities from ${properties.length} vetted Bangkok listings.`}
                th={`คัดสรรทรัพย์เด่นจากทั้งหมด ${properties.length} รายการในกรุงเทพฯ`}
              />
            </p>
          </div>
          <div className="no-scrollbar -mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
            <div className="flex w-max gap-1 rounded-full bg-white p-1 ring-1 ring-line">
              {tabs.map((item) => (
                <button
                  key={item}
                  onClick={() => setTab(item)}
                  className={cn(
                    "min-h-9 shrink-0 rounded-full px-4 text-[12px] font-medium whitespace-nowrap transition-colors",
                    tab === item ? "bg-ink text-white" : "text-muted hover:text-ink",
                  )}
                >
                  {item === "All" ? (
                    <LocalizedText en="All" th="ทั้งหมด" />
                  ) : (
                    <LocalizedText en={item} th={PROPERTY_TYPE_LABELS_TH[item] ?? item} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <ListingCard key={`${tab}-${p.id}`} p={p} />
          ))}
        </div>

        <div className="mx-auto mt-10 flex max-w-[360px] flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
          <Link
            href={tab === "All" ? "/properties" : `/properties?type=${encodeURIComponent(tab)}`}
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full text-center bg-ink px-6 text-[13px] font-medium text-white transition-colors hover:bg-black"
          >
            <LocalizedText
              en={`Explore all ${properties.length} properties`}
              th={`ดูทรัพย์ทั้งหมด ${properties.length} รายการ`}
            />
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/planner"
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full text-center bg-white px-6 text-[13px] font-medium ring-1 ring-line transition-colors hover:bg-cream"
          >
            <LocalizedText en="Try income planner" th="ลองวางแผนรายได้ต่อเดือน" />
          </Link>
        </div>
      </div>
    </section>
  );
}
