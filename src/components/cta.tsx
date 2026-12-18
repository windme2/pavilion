"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { LocalizedText } from "./localized-text";
import { useUi } from "./app-provider";
import { usd } from "@/lib/utils";

export function Cta() {
  const { user } = useStore();
  const { openAuth } = useUi();
  const { t } = useLang();
  const [email, setEmail] = useState("");

  return (
    <section id="join" className="bg-white px-4 py-20 sm:px-6">
      <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[28px] px-6 py-20 text-center text-white sm:px-12 sm:py-28">
        <Image src="/images/cta-bg.webp" alt="" fill sizes="1200px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-black/75" />
        <div className="relative">
          <p className="text-[12px] font-medium tracking-wide text-white/70 uppercase"><LocalizedText en="Start today" th="เริ่มต้นวันนี้" /></p>
          <h2 className="mx-auto mt-4 max-w-[640px] text-[36px] leading-[1.08] font-medium tracking-[-0.03em] sm:text-[54px]">
            <LocalizedText en="Your first property is closer than you think" th="อสังหาฯ ชิ้นแรกของคุณ ใกล้กว่าที่คิด" />
          </h2>
          <p className="mx-auto mt-4 max-w-[440px] text-[15px] leading-relaxed text-white/75">
            <LocalizedText
              en={`Join 20,000+ investors earning passive income from real estate, starting at just ${usd(10_000)}.`}
              th="ร่วมกับนักลงทุนกว่า 20,000 คน สร้างรายได้ค่าเช่าจากอสังหาฯ เริ่มต้นเพียง ฿10,000"
            />
          </p>
          {user ? (
            <Link
              href="/properties"
              className="mx-auto mt-8 inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-ink transition-transform hover:scale-[1.03]"
            >
              <LocalizedText en="Browse open properties" th="ดูทรัพย์ที่เปิดให้ลงทุน" /> <ArrowRight className="size-4" />
            </Link>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                openAuth({ mode: "signup", email });
              }}
              className="mx-auto mt-8 flex max-w-[440px] gap-2 rounded-full bg-white/15 p-1.5 ring-1 ring-white/25 backdrop-blur-md focus-within:ring-2 focus-within:ring-white"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("Enter your email", "กรอกอีเมลของคุณ")}
                aria-label={t("Email", "อีเมล")}
                className="min-w-0 flex-1 bg-transparent px-4 text-[14px] text-white outline-none placeholder:text-white/60"
              />
              <button className="flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-[13px] font-medium text-ink transition-transform hover:scale-[1.03]">
                <LocalizedText en="Get started" th="เริ่มต้นใช้งาน" /> <ArrowRight className="size-3.5" />
              </button>
            </form>
          )}
          <p className="mt-4 text-[11px] text-white/60">
            <LocalizedText en="No credit card required · Demo funds included" th="ไม่ต้องใช้บัตรเครดิต · มีเงินทดลองลงทุนให้ทันที" />
          </p>
        </div>
      </div>
    </section>
  );
}
