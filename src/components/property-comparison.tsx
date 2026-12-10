"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Scale, X } from "lucide-react";
import { AREA_LABELS_TH, getProperty, PROPERTY_TYPE_LABELS_TH, type Property } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { live, monthlyIncome, useStore } from "@/lib/store";
import { cn, THB_PER_USD } from "@/lib/utils";
import { useUi } from "./app-provider";
import { Modal } from "./modal";
import { ShareLink } from "./share-link";

export function PropertyComparison({
  ids,
  onRemove,
  onClear,
  openFromLink = false,
  onCloseShared,
}: {
  ids: string[];
  onRemove: (id: string) => void;
  onClear: () => void;
  openFromLink?: boolean;
  onCloseShared?: () => void;
}) {
  const s = useStore();
  const { t, money, isTh } = useLang();
  const incomeBase = isTh ? 100_000 : 3_000 * THB_PER_USD;
  const { openInvest } = useUi();
  const [compareOpen, setCompareOpen] = useState(openFromLink);
  const comparedList = ids.map(getProperty).filter((property): property is Property => !!property);
  const close = () => {
    setCompareOpen(false);
    if (openFromLink) onCloseShared?.();
  };

  if (!comparedList.length) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
        <div className="flex flex-wrap items-center gap-3 rounded-full bg-ink py-2 pr-2.5 pl-4 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]">
          <span className="flex items-center gap-1.5 text-[12px] font-medium">
            <Scale className="size-3.5 text-accent" /> {t("Compare", "เปรียบเทียบ")} ({comparedList.length}/3)
          </span>
          <div className="hidden items-center gap-1.5 sm:flex">
            {comparedList.map((p) => (
              <span key={p.id} className="flex items-center gap-1 rounded-full bg-white/15 py-0.5 pr-1.5 pl-2.5 text-[11px]">
                <span className="max-w-[110px] truncate">{p.title}</span>
                <button
                  onClick={() => onRemove(p.id)}
                  aria-label={t(`Remove ${p.title}`, `นำ ${p.title} ออกจากรายการเปรียบเทียบ`)}
                  className="grid size-4 place-items-center rounded-full hover:bg-white/20"
                >
                  <X className="size-2.5" />
                </button>
              </span>
            ))}
          </div>
          <button
            onClick={() => setCompareOpen(true)}
            disabled={comparedList.length < 2}
            className="min-h-10 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-ink transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {t("Compare now", "เทียบเลย")}
          </button>
          <button
            onClick={onClear}
            aria-label={t("Clear comparison", "ล้างรายการเปรียบเทียบ")}
            className="grid size-10 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {compareOpen && comparedList.length >= 2 && (
        <Modal open onClose={close} label={t("Compare properties", "เปรียบเทียบทรัพย์")} className="sm:max-w-[780px]">
          <h2 className="pr-8 text-[22px] font-medium tracking-[-0.03em]">{t("Compare properties", "เปรียบเทียบทรัพย์")}</h2>
          <div className="mt-3">
            <ShareLink
              href={`/properties?${new URLSearchParams({ compare: comparedList.map((property) => property.id).join(","), showCompare: "1" })}`}
              label={t("Copy comparison link", "คัดลอกลิงก์เปรียบเทียบ")}
            />
          </div>
          <p className="mt-1 text-[13px] text-muted sm:hidden">{t("Swipe across to see all properties.", "ปัดแนวนอนเพื่อดูทรัพย์ทั้งหมด")}</p>
          <div className="mt-5 overflow-x-auto overscroll-x-contain" tabIndex={0} role="region" aria-label={t("Property comparison", "ตารางเปรียบเทียบทรัพย์")}>
            <table className="w-full min-w-[400px] sm:min-w-[540px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="w-28 pb-3 text-[11px] font-medium text-muted">{t("Metric", "ข้อมูล")}</th>
                  {comparedList.map((p) => (
                    <th key={p.id} scope="col" className="px-3 pb-3 align-top">
                      <Link href={`/properties/${p.id}`} className="group block">
                        <span className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl">
                          <Image src={p.images[0]} alt={p.title} fill sizes="200px" className="object-cover" />
                        </span>
                        <span className="mt-2 block text-[13px] font-semibold group-hover:underline">{p.title}</span>
                        <span className="block text-[11px] font-normal text-muted">{t(p.area, AREA_LABELS_TH[p.area] ?? p.area)} · {t(p.type, PROPERTY_TYPE_LABELS_TH[p.type])}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {([
                  [t("Property value", "มูลค่าทรัพย์"), (p: Property) => money(p.price, { short: true })],
                  [t("Net rental yield", "ผลตอบแทนค่าเช่าสุทธิ"), (p: Property) => t(`${p.yield}% / yr`, `${p.yield}% ต่อปี`), true],
                  [t("Est. appreciation", "มูลค่าเพิ่มโดยประมาณ"), (p: Property) => t(`${p.appreciation}% / yr`, `${p.appreciation}% ต่อปี`)],
                  [t("Total est. return", "ผลตอบแทนรวมโดยประมาณ"), (p: Property) => t(`${(p.yield + p.appreciation).toFixed(1)}% / yr`, `${(p.yield + p.appreciation).toFixed(1)}% ต่อปี`), true],
                  [t(`Income on ${money(incomeBase)}`, "รายได้จากเงินลงทุน ฿100,000"), (p: Property) => t(`${money(monthlyIncome(incomeBase, p))}/mo`, `${money(monthlyIncome(incomeBase, p))} ต่อเดือน`), true],
                  [t("Occupancy rate", "อัตราเข้าพัก"), (p: Property) => `${p.occupancy}%`],
                  [t("Lease remaining", "สัญญาเช่าคงเหลือ"), (p: Property) => t(p.leaseRemaining, p.th.leaseRemaining)],
                  [t("Funded", "ระดมทุนแล้ว"), (p: Property) => `${Math.round(live(p, s).funded)}%`],
                  [t("Min. investment", "ลงทุนขั้นต่ำ"), (p: Property) => money(p.minInvest)],
                  [t("Hold period", "ระยะเวลาถือครอง"), (p: Property) => t(`${p.holdYears} years`, `${p.holdYears} ปี`)],
                ] satisfies [string, (p: Property) => string, boolean?][]).map(([label, format, highlight]) => (
                  <tr key={label}>
                    <th scope="row" className="py-2.5 text-[12px] font-normal text-muted">{label}</th>
                    {comparedList.map((p) => (
                      <td key={p.id} className={cn("px-3 py-2.5 font-medium", highlight ? "text-gain" : "text-ink")}>
                        {format(p)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="pt-4" />
                  {comparedList.map((p) => (
                    <td key={p.id} className="px-3 pt-4">
                      <button
                        onClick={() => {
                          close();
                          openInvest(p.id);
                        }}
                        className="flex w-full items-center justify-center gap-1 rounded-full bg-ink py-2 text-[12px] font-medium text-white hover:bg-black"
                      >
                        {t("Invest", "ลงทุน")} <ArrowUpRight className="size-3.5" />
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </>
  );
}
