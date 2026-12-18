"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import { LocalizedText } from "./localized-text";

type Tile = { src: string; h: number; alt: string };

// Columns of the photo collage. The middle columns are short so the
// headline can sit in the hollow beneath them, framed by the taller outer columns.
const columns: { mt: number; tiles: Tile[] }[] = [
  { mt: 40, tiles: [{ src: "/images/int-1.webp", h: 170, alt: "Bright living room" }, { src: "/images/people-keys.webp", h: 170, alt: "House keys" }] },
  { mt: 20, tiles: [{ src: "/images/int-8.webp", h: 120, alt: "Modern kitchen" }, { src: "/images/people-hand.webp", h: 120, alt: "Handshake" }, { src: "/images/int-5.webp", h: 120, alt: "Cozy apartment" }] },
  { mt: 40, tiles: [{ src: "/images/house-2.webp", h: 235, alt: "Glass villa" }] },
  { mt: 0, tiles: [{ src: "/images/people-meet.webp", h: 235, alt: "Investor meetup" }] },
  { mt: 0, tiles: [{ src: "/images/house-6.webp", h: 235, alt: "Palm courtyard estate" }] },
  { mt: 40, tiles: [{ src: "/images/int-10.webp", h: 235, alt: "Open-plan interior" }] },
  { mt: 20, tiles: [{ src: "/images/bld-2.webp", h: 120, alt: "City towers" }, { src: "/images/house-5.webp", h: 120, alt: "Colonial home" }, { src: "/images/int-9.webp", h: 120, alt: "Sunlit lounge" }] },
  { mt: 40, tiles: [{ src: "/images/house-3.webp", h: 170, alt: "Coastal villa" }, { src: "/images/int-4.webp", h: 170, alt: "Reading nook" }] },
];

const reviews = [
  {
    quote:
      "I bought my first stake in a Thonglor villa on a Sunday evening. Rent has landed at the start of every month since, and I've never had to chase a tenant.",
    quoteTh:
      "ผมซื้อส่วนแบ่งแรกในวิลล่าย่านทองหล่อตอนเย็นวันอาทิตย์ ตั้งแต่นั้นค่าเช่าก็เข้าทุกต้นเดือน ไม่เคยต้องตามผู้เช่าเองเลย",
    name: "Thanakorn S.",
    nameTh: "ธนกร ส.",
    role: "Startup Founder",
    roleTh: "ผู้ก่อตั้งสตาร์ทอัป",
    avatar: "/images/investor-8.webp",
  },
  {
    quote:
      "I could never have bought a condo in Sathorn on my own. Now I own a small piece of one, and my portfolio shows exactly how much rent each home has paid me.",
    quoteTh:
      "ลำพังตัวเองคงซื้อคอนโดย่านสาทรไม่ไหว ตอนนี้ได้เป็นเจ้าของส่วนหนึ่งแล้ว แถมหน้าพอร์ตยังบอกชัดว่าแต่ละหลังจ่ายค่าเช่าให้เท่าไหร่",
    name: "Pornnapa P.",
    nameTh: "พรนภา พ.",
    role: "UX Designer",
    roleTh: "นักออกแบบ UX",
    avatar: "/images/investor-6.webp",
  },
  {
    quote:
      "I split my money between a riverside villa for rent and a Rama 9 house for growth. The income planner showed me what each mix would pay before I put in a baht.",
    quoteTh:
      "ฉันแบ่งเงินลงวิลล่าริมเจ้าพระยาเพื่อรับค่าเช่า กับบ้านย่านพระราม 9 เพื่อรอราคาขึ้น ใช้หน้าวางแผนรายได้ดูก่อนเลยว่าแต่ละแบบจะได้เท่าไหร่",
    name: "Siriporn K.",
    nameTh: "ศิริพร ก.",
    role: "Financial Analyst",
    roleTh: "นักวิเคราะห์การเงิน",
    avatar: "/images/investor-4.webp",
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
            {["/images/house-2.webp", "/images/people-meet.webp", "/images/int-10.webp"].map((src, i) => (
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
                  <p className="text-[14px] font-semibold"><LocalizedText en={r.name} th={r.nameTh} /></p>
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
              <p className="mt-0.5 text-[11px] text-muted"><LocalizedText en="from 2,400+ verified reviews" th="จากรีวิวยืนยันตัวตนกว่า 2,400 รายการ" /></p>
            </div>
          </div>
          <span className="hidden h-8 w-px bg-line sm:block" />
          <div className="flex -space-x-2">
            {["/images/investor-1.webp", "/images/investor-2.webp", "/images/investor-3.webp", "/images/investor-5.webp", "/images/investor-7.webp"].map((s) => (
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
