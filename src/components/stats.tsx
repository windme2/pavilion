"use client";

import { properties } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { useCountUp } from "@/lib/use-count-up";
import { THB_PER_USD } from "@/lib/utils";
import { LocalizedText } from "./localized-text";

const count = (target: number, progress: number) => Math.floor(target * progress);
const tenths = (target: number, progress: number) => (Math.floor(target * 10 * progress) / 10).toFixed(1);

const minStake = Math.min(...properties.map((p) => p.minInvest));
const minYield = Math.min(...properties.map((p) => p.yield));
const maxYield = Math.max(...properties.map((p) => p.yield));

const stats: { value: (p: number, isTh: boolean) => string; en: string; th: string }[] = [
  { value: (p) => `${count(properties.length, p)}`, en: "Bangkok homes open to invest", th: "บ้านในกรุงเทพฯ ที่เปิดให้ลงทุน" },
  {
    value: (p, isTh) => (isTh ? `฿${count(minStake, p).toLocaleString("en-US")}` : `$${count(Math.ceil(minStake / THB_PER_USD), p)}`),
    en: "Minimum stake",
    th: "เงินลงทุนขั้นต่ำ",
  },
  { value: (p) => `${tenths(minYield, p)}–${tenths(maxYield, p)}%`, en: "Net rental yield a year", th: "ผลตอบแทนค่าเช่าสุทธิต่อปี" },
  { value: (p) => `${count(12, p)}`, en: "Rent payouts a year", th: "รอบจ่ายค่าเช่าต่อปี" },
];

export function Stats() {
  const { ref, progress } = useCountUp();
  const { isTh } = useLang();

  return (
    <section ref={ref} className="border-y border-line bg-white">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-4 gap-y-8 px-6 py-10 md:grid-cols-4">
        {stats.map((s) => {
          const total = s.value(1, isTh);
          return (
            <div key={total} className="flex flex-col gap-1">
              <span className="sr-only">{total}</span>
              <span aria-hidden="true" className="inline-grid text-[28px] font-medium tracking-[-0.03em] whitespace-nowrap tabular-nums sm:text-[38px]">
                <span className="invisible col-start-1 row-start-1">{total}</span>
                <span className="col-start-1 row-start-1">{s.value(progress, isTh)}</span>
              </span>
              <span className="text-[13px] text-muted">
                <LocalizedText en={s.en} th={s.th} />
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
