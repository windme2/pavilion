"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowUpRight, Building2, Landmark, ShieldCheck, TrendingUp } from "lucide-react";
import { AREA_LABELS_TH } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import {
  allocatePlan, evaluatePlan, GOAL, incomePlanHref,
  OCCUPANCY_CHANGE, PLAN_MIX, readIncomePlan, RENT_CHANGE, type IncomePlan,
} from "@/lib/income-plan";
import { cn } from "@/lib/utils";
import { LocalizedText } from "./localized-text";
import { Money } from "./money";
import { useUi } from "./app-provider";
import { SectionLabel } from "./section-label";
import { ShareLink } from "./share-link";

const BENCHMARKS = [
  {
    label: ["Pavilion avg. rental yield", "ค่าเช่าเฉลี่ยบน Pavilion"],
    rate: 7.3,
    highlight: true,
    note: ["Paid monthly · +4.3% est. appreciation", "จ่ายทุกเดือน · คาดการณ์มูลค่าเพิ่ม +4.3%/ปี"],
  },
  {
    label: ["Thai REITs & Property Funds", "กอง REITs และกองทุนอสังหาฯ ไทย"],
    rate: 5.2,
    highlight: false,
    note: ["Quarterly dividends · market volatility", "ปันผลรายไตรมาส · ราคาผันผวนตามตลาด"],
  },
  {
    label: ["Investment-grade Thai Bonds", "หุ้นกู้เอกชนระดับ Investment Grade"],
    rate: 3.6,
    highlight: false,
    note: ["Semi-annual coupon · fixed maturity", "ดอกเบี้ยทุก 6 เดือน · ครบกำหนดตามอายุ"],
  },
  {
    label: ["Bank Fixed Deposit (12 mo)", "เงินฝากประจำธนาคาร (12 เดือน)"],
    rate: 1.5,
    highlight: false,
    note: ["Low risk · below inflation", "ความเสี่ยงต่ำ · ผลตอบแทนต่ำกว่าเงินเฟ้อ"],
  },
] as const;

export function YieldPlanner({ standalone = false }: { standalone?: boolean }) {
  return (
    <Suspense
      fallback={
        <section id="planner" aria-busy="true" className={cn("min-h-[44rem] scroll-mt-16 bg-canvas", standalone ? "py-14" : "py-24")}>
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="h-12 w-full max-w-sm rounded-xl bg-white/70" />
            <div className="mt-12 h-80 rounded-[28px] bg-white/70" />
          </div>
        </section>
      }
    >
      <SharedPlanner standalone={standalone} />
    </Suspense>
  );
}

function SharedPlanner({ standalone }: { standalone: boolean }) {
  const params = useSearchParams();
  const initial = readIncomePlan(params);
  return <Planner key={incomePlanHref(initial)} initial={initial} standalone={standalone} />;
}

function Planner({ initial, standalone }: { initial: IncomePlan; standalone: boolean }) {
  const { openInvest } = useUi();
  const { t } = useLang();
  const [plan, setPlan] = useState(initial);
  const { goal, occupancyChange, rentChange } = plan;
  const { items, capital, baseline, monthly } = evaluatePlan(plan);
  const delta = Math.round(monthly) - Math.round(baseline);
  const gap = Math.round(monthly) - goal;
  const blendedYield = (baseline * 12 * 100) / capital;

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section id="planner" className={cn("scroll-mt-16 bg-canvas", standalone ? "py-14" : "py-24")}>
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div>
            {standalone ? (
              <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                <LocalizedText en="Income Planner" th="วางแผนรายได้ต่อเดือน" />
              </p>
            ) : (
              <SectionLabel n="02"><LocalizedText en="Income Planner" th="วางแผนรายได้ต่อเดือน" /></SectionLabel>
            )}
            <HeadingTag className="mt-4 text-[36px] leading-[1.04] font-medium tracking-[-0.04em] sm:text-[52px]">
              <LocalizedText
                en={<>
                  Plan your{" "}
                  <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">monthly rental income</span>
                </>}
                th={<>
                  วางแผน{" "}
                  <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">รายได้ค่าเช่ารายเดือน</span>
                </>}
              />
            </HeadingTag>
          </div>
          <p className="max-w-[400px] text-[14px] leading-relaxed text-muted">
            <LocalizedText
              en="Start from the passive income you want each month. We calculate the capital needed, suggest a diversified Bangkok mix, and let you stress-test rental assumptions."
              th="เริ่มจากรายได้ที่คุณอยากได้รับต่อเดือน ระบบจะคำนวณเงินลงทุนที่ต้องใช้ จัดชุดทรัพย์กรุงเทพฯ และให้คุณทดลองปรับสมมติฐานค่าเช่าได้ทันที"
            />
          </p>
        </div>

        {/* Balanced 2-column grid */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* Left column: Goal slider + Suggested 3-property mix */}
          <div className="flex min-w-0 flex-col justify-between rounded-[28px] bg-white p-5 ring-1 ring-line sm:p-8">
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] text-muted">
                    <LocalizedText en="Target monthly rental income" th="เป้าหมายค่าเช่าต่อเดือน" />
                  </p>
                  <p className="mt-1 text-[34px] font-medium tracking-tight text-gain">
                    <Money amount={goal} />
                    <span className="text-[15px] font-normal text-muted"><LocalizedText en="/mo" th="/เดือน" /></span>
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[12px] text-muted"><LocalizedText en="Estimated capital needed" th="เงินลงทุนที่ต้องใช้โดยประมาณ" /></p>
                  <p className="mt-1 text-[28px] font-medium tracking-tight"><Money amount={capital} /></p>
                  <p className="text-[11px] text-muted">
                    <LocalizedText en={`at ${blendedYield.toFixed(1)}% blended net yield`} th={`ผลตอบแทนเฉลี่ยสุทธิ ${blendedYield.toFixed(1)}%/ปี`} />
                  </p>
                </div>
              </div>

              <input
                type="range"
                min={GOAL.min}
                max={GOAL.max}
                step={GOAL.step}
                value={goal}
                onChange={(event) => {
                  const nextGoal = Number(event.target.value);
                  setPlan((current) => ({ ...current, goal: nextGoal, allocations: allocatePlan(nextGoal) }));
                }}
                aria-label={t("Target monthly rental income", "เป้าหมายค่าเช่าต่อเดือน")}
                className="mt-5 h-7 w-full accent-ink"
              />
              <div className="mt-1 grid grid-cols-3 gap-1 text-[11px] text-muted [&>span:last-child]:text-right [&>span:nth-child(2)]:text-center">
                <span className="whitespace-nowrap"><Money amount={GOAL.min} />{t("/mo", "/เดือน")}</span>
                <span className="whitespace-nowrap"><Money amount={GOAL.max / 2} />{t("/mo", "/เดือน")}</span>
                <span className="whitespace-nowrap"><Money amount={GOAL.max} />{t("/mo", "/เดือน")}</span>
              </div>
            </div>

            <div className="mt-8 border-t border-line pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-semibold"><LocalizedText en="Suggested 3-property mix" th="ชุดทรัพย์แนะนำ 3 รายการ" /></p>
                <span className="text-[11px] text-muted"><LocalizedText en="Use a suggested amount to invest" th="เลือกลงทุนตามยอดที่แนะนำได้เลย" /></span>
              </div>
              <ul className="mt-3.5 space-y-2.5">
                {items.map(({ property: p, amount: allocation, occupancy, monthly: itemMonthly }) => {
                  const role = PLAN_MIX.find((item) => item.id === p.id)?.label;
                  return (
                    <li
                      key={p.id}
                      className="flex flex-col gap-3 rounded-2xl bg-canvas p-3 transition-colors hover:bg-cream min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between"
                    >
                      <Link href={`/properties/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
                          <Image src={p.images[0]} alt={p.title} fill sizes="48px" className="object-cover" />
                        </span>
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] font-semibold min-[480px]:flex-nowrap">
                            <span className="min-[480px]:truncate">{p.title}</span>
                            {role && (
                              <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-muted ring-1 ring-line">
                                {t(role[0], role[1])}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-muted">
                            {t(p.area, AREA_LABELS_TH[p.area] ?? p.area)} · {t(`${occupancy}% occupancy`, `เข้าพัก ${occupancy}%`)} · <Money amount={p.price} short />
                          </span>
                        </span>
                      </Link>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-[480px]:text-right">
                          <p className="text-[13px] font-semibold"><Money amount={allocation} /></p>
                          <p className="text-[11px] font-medium text-gain">
                            <Money amount={itemMonthly} /><LocalizedText en="/mo" th="/เดือน" />
                          </p>
                        </div>
                        <button
                          onClick={() => openInvest(p.id, allocation)}
                          className="flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-ink px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-black"
                        >
                          <LocalizedText en="Invest" th="ลงทุน" /> <ArrowUpRight className="size-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 flex items-center justify-between gap-3">
                <ShareLink href={incomePlanHref(plan)} label={t("Copy plan link", "คัดลอกลิงก์แผน")} />
                <Link href="/properties" className="inline-flex min-h-6 items-center text-right text-[12px] font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
                  <LocalizedText en="Browse all properties →" th="ดูทรัพย์ทั้งหมด →" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right column: Rental scenario stress-test + Yield comparison */}
          <div className="flex min-w-0 flex-col gap-5">
            <div className="rounded-[28px] bg-white p-5 ring-1 ring-line sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[17px] font-medium tracking-tight">
                  <LocalizedText en="Try a rental scenario" th="ลองปรับสถานการณ์ค่าเช่า" />
                </h3>
                {(occupancyChange !== 0 || rentChange !== 0) && (
                  <button
                    type="button"
                    onClick={() => setPlan((current) => ({ ...current, occupancyChange: 0, rentChange: 0 }))}
                    className="text-[12px] font-medium underline underline-offset-4"
                  >
                    {t("Reset assumptions", "คืนสมมติฐานเดิม")}
                  </button>
                )}
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">
                {t(
                  "Test how occupancy or rent shifts affect your monthly payout while keeping your investment fixed.",
                  "ทดลองดูว่าหากอัตราเข้าพักหรือค่าเช่าเปลี่ยน รายได้ต่อเดือนของคุณจะเปลี่ยนอย่างไร",
                )}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {([
                  ["occupancyChange", OCCUPANCY_CHANGE, t("Occupancy change", "อัตราเข้าพักเปลี่ยน"), t(" pp", " จุด%")],
                  ["rentChange", RENT_CHANGE, t("Rent change", "ค่าเช่าเปลี่ยน"), "%"],
                ] as const).map(([key, range, label, unit]) => {
                  const value = plan[key];
                  return (
                    <label key={key} className="rounded-2xl bg-canvas p-3.5">
                      <span className="flex items-center justify-between gap-1 text-[12px]">
                        <span className="text-muted">{label}</span>
                        <span aria-hidden="true" className="font-semibold">
                          {value > 0 ? "+" : ""}{value}{unit}
                        </span>
                      </span>
                      <input
                        type="range"
                        min={range.min}
                        max={range.max}
                        step={range.step}
                        value={value}
                        aria-valuetext={`${value}${unit}`}
                        onChange={(event) => {
                          const nextValue = Number(event.target.value);
                          setPlan((current) => ({ ...current, [key]: nextValue }));
                        }}
                        className="mt-2.5 h-6 w-full accent-ink"
                      />
                    </label>
                  );
                })}
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
                <div>
                  <dt className="text-[11px] text-muted">{t("Baseline / mo", "รายได้ฐาน/เดือน")}</dt>
                  <dd className="mt-0.5 text-[16px] font-semibold"><Money amount={baseline} /></dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("Scenario / mo", "ตามสถานการณ์")}</dt>
                  <dd className="mt-0.5 text-[16px] font-semibold"><Money amount={monthly} /></dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("Difference", "ส่วนต่าง")}</dt>
                  <dd className={cn("mt-0.5 text-[16px] font-semibold", delta < 0 ? "text-accent" : delta > 0 ? "text-gain" : "text-ink")}>
                    <Money amount={delta} signed />
                  </dd>
                </div>
              </dl>
              <p role="status" className={cn("mt-2.5 text-[12px] font-medium", gap >= 0 ? "text-gain" : "text-accent")}>
                {gap >= 0 ? (
                  t("Meets your monthly goal", "ถึงเป้ารายได้ต่อเดือนที่ตั้งไว้")
                ) : (
                  <>
                    <Money amount={-gap} /> {t("below your monthly goal", "ต่ำกว่าเป้ารายได้ต่อเดือน")}
                  </>
                )}
              </p>
            </div>

            <div className="flex-1 rounded-[28px] bg-white p-5 ring-1 ring-line sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[17px] font-medium tracking-tight">
                  <LocalizedText en="How yields compare" th="เปรียบเทียบผลตอบแทนต่อปี" />
                </h3>
                <span className="flex items-center gap-1 rounded-full bg-gain/10 px-2.5 py-0.5 text-[11px] font-semibold text-gain">
                  <TrendingUp className="size-3" /> <LocalizedText en="Annual net" th="สุทธิต่อปี" />
                </span>
              </div>
              <div className="mt-4 space-y-3.5">
                {BENCHMARKS.map((b) => (
                  <div key={b.label[0]}>
                    <div className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className={b.highlight ? "font-semibold text-ink" : "text-ink/80"}>
                        <LocalizedText en={b.label[0]} th={b.label[1]} />
                      </span>
                      <span className={b.highlight ? "font-semibold text-gain" : "font-medium text-muted"}>
                        {b.rate.toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-canvas">
                      <div
                        className={b.highlight ? "h-full rounded-full bg-gain" : "h-full rounded-full bg-ink/20"}
                        style={{ width: `${((b.rate / 8.5) * 100).toFixed(2)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-muted">
                      <LocalizedText en={b.note[0]} th={b.note[1]} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Full-width Ownership & protection strip */}
        <div className="mt-5 rounded-[28px] bg-ink p-6 text-white sm:p-7">
          <div className="grid items-center gap-6 lg:grid-cols-[0.9fr_2.1fr]">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-white/55 uppercase">
                <LocalizedText en="Ownership & protection" th="โครงสร้างกรรมสิทธิ์และความปลอดภัย" />
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-white/75">
                <LocalizedText
                  en="Every property is legally isolated and professionally managed from acquisition to monthly distribution."
                  th="ทุกทรัพย์แยกนิติบุคคลอย่างชัดเจนและบริหารจัดการอย่างมืออาชีพตั้งแต่การถือครองจนถึงการจ่ายค่าเช่ารายเดือน"
                />
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: ["Title in Trust", "โฉนดถือผ่านทรัสต์"], body: ["Ring-fenced SPV per property", "แยกนิติบุคคลรายทรัพย์ชัดเจน"] },
                { icon: Landmark, title: ["Escrow Account", "บัญชี Escrow"], body: ["Funds held until 100% funded", "พักเงินปลอดภัยจนกว่าจะปิดยอด"] },
                { icon: Building2, title: ["Full Management", "บริหารครบวงจร"], body: ["Tenants & upkeep handled", "ดูแลผู้เช่าและซ่อมบำรุงให้ครบ"] },
              ].map((item) => (
                <div key={item.title[0]} className="rounded-2xl bg-white/10 p-4">
                  <item.icon className="size-4 text-accent" />
                  <p className="mt-2.5 text-[13px] font-semibold"><LocalizedText en={item.title[0]} th={item.title[1]} /></p>
                  <p className="mt-1 text-[11px] leading-snug text-white/65"><LocalizedText en={item.body[0]} th={item.body[1]} /></p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
