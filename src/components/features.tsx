"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, TrendingUp } from "lucide-react";
import { AREA_LABELS_TH } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { useCountUp } from "@/lib/use-count-up";
import { LocalizedText } from "./localized-text";
import { SectionLabel } from "./section-label";
import { SmartMatch } from "./smart-match";


const payouts = [38, 42, 40, 47, 45, 52, 50, 58, 55, 63, 61, 72];
const screeningChecks = 120;
const monthlyPayoutMillions = 84;
const monthlyPayoutUsdMillions = 2.4;

const hotspots = [
  { area: "Thonglor", growth: "+12.4%" },
  { area: "Ari", growth: "+9.8%" },
  { area: "Rama 9", growth: "+8.1%" },
];

export function Features() {
  const { ref: screeningRef, progress: screeningProgress } = useCountUp();
  const { ref: payoutRef, progress: payoutProgress } = useCountUp();
  const { t } = useLang();
  return (
    <section id="about" className="scroll-mt-16 bg-white py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid items-end gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <SectionLabel n="01"><LocalizedText en="Why choose" th="ทำไมต้องเรา" /></SectionLabel>
            <h2 className="mt-5 text-[38px] leading-[1.02] font-medium tracking-[-0.04em] sm:text-[56px]">
              <LocalizedText
                en={<>
                  We vet every property{" "}
                  <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">before you invest</span>
                </>}
                th={<>
                  เราคัดทรัพย์ให้{" "}
                  <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">ก่อนคุณตัดสินใจลงทุน</span>
                </>}
              />
            </h2>
          </div>
          <div>
            <p className="max-w-[380px] text-[15px] leading-relaxed text-muted">
              <LocalizedText
                en="Every home is walked through by a surveyor, valued independently and checked against real rents on its street. Most never make the list."
                th="ทุกหลังผ่านการเดินตรวจโดยผู้สำรวจ ประเมินราคาโดยผู้ประเมินอิสระ และเทียบกับค่าเช่าจริงในซอยเดียวกัน ส่วนใหญ่ไม่ผ่านเข้ารายการ"
              />
            </p>
            <Link
              href="/properties"
              className="mt-5 inline-flex min-h-6 items-center gap-2 text-[13px] font-semibold underline decoration-accent decoration-2 underline-offset-[6px] transition-colors hover:text-accent"
            >
              <LocalizedText en="Browse properties" th="ดูทรัพย์ที่เปิดให้ลงทุน" /> <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-3 lg:grid-cols-4 lg:grid-rows-[auto_auto]">
          {/* AI matching (hero card) */}
          <article id="smart-match" className="relative flex flex-col overflow-hidden rounded-[28px] bg-ink p-6 text-white sm:p-8 lg:col-span-2 lg:row-span-2">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-white/55 uppercase">
              <LocalizedText en="Smart Match" th="ช่วยเลือกทรัพย์" />
            </p>
            <h3 className="mt-3 max-w-[360px] text-[26px] leading-[1.1] font-medium tracking-[-0.03em]">
              <LocalizedText en="Find properties that match your goals" th="คุณกำลังมองหาทรัพย์แบบไหน?" />
            </h3>

            <SmartMatch />

            <div className="relative mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 lg:mt-auto">
              {[
                ["2,481", "listings scanned", "ทรัพย์ที่วิเคราะห์"],
                ["92%", "avg. match score", "ความตรงโจทย์เฉลี่ย"],
                ["0.8s", "to your shortlist", "ได้ลิสต์แนะนำทันที"],
              ].map(([v, en, th]) => (
                <div key={v}>
                  <p className="text-[22px] font-medium tracking-tight">{v}</p>
                  <p className="mt-0.5 text-[11px] text-white/50"><LocalizedText en={en} th={th} /></p>
                </div>
              ))}
            </div>
          </article>

          {/* Vetted */}
          <article ref={screeningRef} className="flex flex-col justify-between gap-8 rounded-[28px] bg-cream p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-white text-accent shadow-sm">
              <BadgeCheck className="size-5" />
            </span>
            <div>
              <p className="flex items-baseline gap-2 font-sans text-[52px] leading-none font-semibold tracking-tight tabular-nums">
                <span className="sr-only"><LocalizedText en={`${screeningChecks} checks`} th={`${screeningChecks} จุด`} /></span>
                <span aria-hidden="true">{Math.floor(screeningChecks * screeningProgress)}</span>
                <span aria-hidden="true" className="text-[18px] font-medium tracking-normal text-accent"><LocalizedText en="checks" th="จุด" /></span>
              </p>
              <h3 className="mt-3 text-[15px] font-semibold tracking-tight"><LocalizedText en="Screened before listing" th="ตรวจทรัพย์ก่อนเปิดให้ลงทุน" /></h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                <LocalizedText
                  en="We check the location, inspect the building, and assess rental demand."
                  th="เราดูทำเล ตรวจสภาพอาคาร และประเมินว่ามีคนสนใจเช่ามากแค่ไหน"
                />
              </p>
            </div>
          </article>

          {/* Payouts */}
          <article ref={payoutRef} className="flex flex-col justify-between gap-6 rounded-[28px] bg-cream p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] text-muted"><LocalizedText en="Paid out this month" th="ยอดจ่ายเดือนนี้" /></p>
                <p className="mt-1 text-[26px] font-medium tracking-tight tabular-nums">
                  <span className="sr-only"><LocalizedText en={`${monthlyPayoutUsdMillions} million dollars`} th={`${monthlyPayoutMillions} ล้านบาท`} /></span>
                  <span aria-hidden="true"><LocalizedText en={`$${(monthlyPayoutUsdMillions * payoutProgress).toFixed(1)}M`} th={`฿${Math.floor(monthlyPayoutMillions * payoutProgress)}M`} /></span>
                </p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-gain/10 px-2 py-0.5 text-[10px] font-semibold text-gain">
                <TrendingUp className="size-3" /> 18%
              </span>
            </div>
            <div className="flex h-20 items-end gap-1.5" aria-hidden>
              {payouts.map((v, i) => (
                <span
                  key={i}
                  className={`flex-1 origin-bottom rounded-t-[4px] ${i === payouts.length - 1 ? "bg-accent" : "bg-ink/15"}`}
                  style={{ height: `${v}%` }}
                />
              ))}
            </div>
            <div>
              <h3 className="text-[15px] font-semibold tracking-tight"><LocalizedText en="99% of payouts on time" th="จ่ายรายได้ค่าเช่าตรงเวลา 99%" /></h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                <LocalizedText en="Rental income is paid into your account each month." th="เราโอนรายได้ค่าเช่าเข้าบัญชีคุณทุกเดือน" />
              </p>
            </div>
          </article>

          {/* Neighborhoods on the rise */}
          <article className="group relative min-h-[300px] overflow-hidden rounded-[28px] lg:col-span-2">
            <Image
              src="/images/bld-2.webp"
              alt="City skyline"
              fill
              sizes="(min-width:1024px) 600px, 100vw"
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
            <div className="absolute inset-x-6 bottom-6 text-white">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 className="text-[20px] font-medium tracking-tight"><LocalizedText en="Neighborhoods on the rise" th="ย่านที่กำลังโต" /></h3>
                  <p className="mt-1.5 max-w-[320px] text-[12px] leading-relaxed text-white/75">
                    <LocalizedText
                      en="Close to new train lines, offices and schools, where tenants are waiting and prices are still climbing."
                      th="ใกล้รถไฟฟ้าสายใหม่ ออฟฟิศ และโรงเรียน มีคนรอเช่า และราคายังขยับขึ้นทุกปี"
                    />
                  </p>
                </div>
                <Link
                  href="/#map"
                  aria-label={t("Explore the map", "ดูแผนที่ทรัพย์")}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink transition-colors hover:bg-accent hover:text-white"
                >
                  <ArrowUpRight className="size-5" />
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-3.5 text-[12px]">
                {hotspots.map((h) => (
                  <div key={h.area} className="flex items-baseline gap-1.5">
                    <span className="text-white/70">{t(h.area, AREA_LABELS_TH[h.area] ?? h.area)}</span>
                    <span className="font-semibold text-[#6ee38a]">{h.growth}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
