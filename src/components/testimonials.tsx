"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import { LocalizedText } from "./localized-text";

type Tile = { src: string; h: number; alt: string };

// Columns of the photo collage. The middle columns are short so the
// headline can sit in the hollow beneath them, framed by the taller outer columns.
const columns: { mt: number; tiles: Tile[] }[] = [
  { mt: 40, tiles: [{ src: "/images/int-1.jpg", h: 170, alt: "Bright living room" }, { src: "/images/people-keys.jpg", h: 170, alt: "House keys" }] },
  { mt: 20, tiles: [{ src: "/images/int-8.jpg", h: 120, alt: "Modern kitchen" }, { src: "/images/people-hand.jpg", h: 120, alt: "Handshake" }, { src: "/images/int-5.jpg", h: 120, alt: "Cozy apartment" }] },
  { mt: 40, tiles: [{ src: "/images/house-2.jpg", h: 235, alt: "Glass villa" }] },
  { mt: 0, tiles: [{ src: "/images/people-meet.jpg", h: 235, alt: "Investor meetup" }] },
  { mt: 0, tiles: [{ src: "/images/house-6.jpg", h: 235, alt: "Palm courtyard estate" }] },
  { mt: 40, tiles: [{ src: "/images/int-10.jpg", h: 235, alt: "Open-plan interior" }] },
  { mt: 20, tiles: [{ src: "/images/bld-2.jpg", h: 120, alt: "City towers" }, { src: "/images/house-5.jpg", h: 120, alt: "Colonial home" }, { src: "/images/int-9.jpg", h: 120, alt: "Sunlit lounge" }] },
  { mt: 40, tiles: [{ src: "/images/house-3.jpg", h: 170, alt: "Coastal villa" }, { src: "/images/int-4.jpg", h: 170, alt: "Reading nook" }] },
];

const reviews = [
  {
    quote:
      "Pavilion made property investing feel effortless. I funded my first share of a rental home in ten minutes and the monthly payouts have been like clockwork.",
    quoteTh:
      "Pavilion ทำให้การลงทุนอสังหาฯ ง่ายมาก ผมเริ่มลงทุนทรัพย์แรกเสร็จใน 10 นาที และได้รับเงินค่าเช่าโอนเข้าตรงเวลาทุกเดือน",
    name: "Daniel R.",
    role: "Startup Founder",
    roleTh: "ผู้ก่อตั้งสตาร์ทอัป",
    avatar: "/images/avatar-8.jpg",
  },
  {
    quote:
      "I wanted real estate exposure without being a landlord. The due-diligence reports are clear and the dashboard shows exactly where my returns come from.",
    quoteTh:
      "อยากลงทุนอสังหาฯ โดยไม่ต้องคอยดูแลผู้เช่าเอง รายงานวิเคราะห์ชัดเจนมาก และหน้าพอร์ตก็แสดงที่มาของผลตอบแทนครบถ้วน",
    name: "Maya L.",
    role: "UX Designer",
    roleTh: "นักออกแบบ UX",
    avatar: "/images/avatar-6.jpg",
  },
  {
    quote:
      "Love the variety of listings. Whether I want steady rental yield or long-term appreciation, there's always a property that fits my strategy.",
    quoteTh:
      "ชอบที่มีทรัพย์ให้เลือกหลากหลาย ไม่ว่าจะเน้นกระแสเงินสดค่าเช่าสม่ำเสมอหรือเน้นมูลค่าเพิ่มระยะยาว ก็มีตัวเลือกตรงแผนตลอด",
    name: "Grace T.",
    role: "Financial Analyst",
    roleTh: "นักวิเคราะห์การเงิน",
    avatar: "/images/avatar-4.jpg",
  },
];

function Stars() {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

function Heading() {
  return (
    <div className="text-center">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
        <LocalizedText en="Testimonials" th="เสียงจากนักลงทุน" />
      </p>
      <h2 className="mt-3 text-[30px] leading-[1.15] font-medium tracking-[-0.03em] sm:text-[40px]">
        <LocalizedText
          en={<>
            Trusted by investors and families
            <br />
            <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">from every walk of life</span>
          </>}
          th={<>
            ได้รับความไว้วางใจจากนักลงทุน
            <br />
            <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">หลากหลายสายอาชีพ</span>
          </>}
        />
      </h2>
    </div>
  );
}

export function Testimonials() {
  return (
    <section id="reviews" className="scroll-mt-16 overflow-hidden bg-white py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Desktop collage */}
        <div className="relative hidden h-[430px] md:block">
          <div className="flex justify-between gap-3 lg:gap-5">
            {columns.map((col, ci) => (
              <div
                key={ci}
                className="flex flex-1 flex-col gap-3"
                style={{ marginTop: col.mt }}
              >
                {col.tiles.map((t) => (
                  <div
                    key={t.src}
                    className="group relative overflow-hidden rounded-2xl shadow-[0_10px_30px_-15px_rgba(0,0,0,0.35)]"
                    style={{ height: t.h }}
                  >
                    <Image
                      src={t.src}
                      alt={t.alt}
                      fill
                      sizes="140px"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="absolute bottom-0 left-1/2 w-[52%] -translate-x-1/2">
            <Heading />
          </div>
        </div>

        {/* Mobile: compact strip + heading */}
        <div className="md:hidden">
          <div className="grid grid-cols-3 gap-2">
            {["/images/house-2.jpg", "/images/people-meet.jpg", "/images/int-10.jpg"].map((src, i) => (
              <Image
                key={src}
                src={src}
                alt=""
                width={240}
                height={320}
                sizes="33vw"
                className={`h-40 w-full rounded-2xl object-cover ${i === 1 ? "" : "mt-6"}`}
              />
            ))}
          </div>
          <div className="mt-8">
            <Heading />
          </div>
        </div>

        <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          {reviews.map((r) => (
            <figure key={r.name} className="flex flex-col">
              <Stars />
              <blockquote className="mt-4 flex-1 text-[14px] leading-relaxed text-ink/75">
                <LocalizedText en={`“${r.quote}”`} th={`“${r.quoteTh}”`} />
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <Image src={r.avatar} alt={r.name} width={40} height={40} className="size-10 rounded-full object-cover" />
                <div>
                  <p className="text-[14px] font-semibold">{r.name}</p>
                  <p className="text-[12px] text-muted"><LocalizedText en={r.role} th={r.roleTh} /></p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-center gap-3 border-t border-line pt-10 text-center sm:flex-row sm:gap-6">
          <div className="flex items-center gap-2">
            <span className="text-[32px] font-medium tracking-tight">4.9</span>
            <div className="text-left">
              <Stars />
              <p className="mt-0.5 text-[11px] text-muted"><LocalizedText en="from 2,400+ verified reviews" th="จากรีวิวยืนยันตัวตนกว่า 2,400+ รายการ" /></p>
            </div>
          </div>
          <span className="hidden h-8 w-px bg-line sm:block" />
          <div className="flex -space-x-2">
            {["/images/avatar-1.jpg", "/images/avatar-2.jpg", "/images/avatar-3.jpg", "/images/avatar-5.jpg", "/images/avatar-7.jpg"].map((s) => (
              <Image key={s} src={s} alt="" width={32} height={32} className="size-8 rounded-full object-cover ring-2 ring-white" />
            ))}
            <span className="grid size-8 place-items-center rounded-full bg-ink text-[10px] font-semibold text-white ring-2 ring-white">
              20K+
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
