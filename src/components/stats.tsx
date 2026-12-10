"use client";

import { useCountUp } from "@/lib/use-count-up";
import { LocalizedText } from "./localized-text";

const count = (target: number, progress: number) => Math.floor(target * progress);

const stats: { value: (p: number) => string; en: string[]; th: string[] }[] = [
  { value: (p) => `${count(120, p)}K+`, en: ["Investments", "Made"], th: ["รายการลงทุน", "สะสมทั้งหมด"] },
  { value: (p) => `${count(20, p)}K+`, en: ["Happy", "Customers"], th: ["นักลงทุน", "บนแพลตฟอร์ม"] },
  { value: (p) => `${count(150, p)}K+`, en: ["Property", "Listed"], th: ["อสังหาฯ ที่ผ่าน", "การคัดกรอง"] },
  { value: (p) => `${count(6, p)}–${count(9, p)}%`, en: ["Average", "Rental Yield"], th: ["ผลตอบแทนค่าเช่า", "เฉลี่ยต่อปี"] },
];

export function Stats() {
  const { ref, progress } = useCountUp();

  return (
    <section ref={ref} className="border-y border-line bg-white">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-4 gap-y-8 px-6 py-10 md:grid-cols-4">
        {stats.map((s) => {
          const total = s.value(1);
          return (
            <div key={total} className="flex items-center gap-3">
              <span className="sr-only">{total}</span>
              <span aria-hidden="true" className="inline-grid text-[28px] font-medium tracking-[-0.03em] whitespace-nowrap tabular-nums sm:text-[38px]">
                <span className="invisible col-start-1 row-start-1">{total}</span>
                <span className="col-start-1 row-start-1">{s.value(progress)}</span>
              </span>
              <span className="text-[10px] leading-tight tracking-wide text-muted uppercase">
                <LocalizedText en={<>{s.en[0]}<br />{s.en[1]}</>} th={<>{s.th[0]}<br />{s.th[1]}</>} />
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
