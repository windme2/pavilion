"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, PiggyBank, UserRoundCheck } from "lucide-react";
import { LocalizedText } from "./localized-text";
import { Money } from "./money";
import { SectionLabel } from "./section-label";
import { usd } from "@/lib/utils";

const steps = [
  {
    n: "01",
    icon: UserRoundCheck,
    title: "Create your account",
    titleTh: "สร้างบัญชีนักลงทุน",
    body: "Sign up in under three minutes, verify your identity and link a bank account. No paperwork, no hidden fees.",
    bodyTh: "สมัครภายใน 3 นาที ยืนยันตัวตนและเชื่อมต่อบัญชีธนาคาร ไม่มีเอกสารยุ่งยาก ไม่มีค่าธรรมเนียมแอบแฝง",
  },
  {
    n: "02",
    icon: Building2,
    title: "Choose a property",
    titleTh: "เลือกทรัพย์ที่ต้องการลงทุน",
    body: `Browse vetted homes with full financials, inspection reports and projected yields. Invest from as little as ${usd(10_000)}.`,
    bodyTh: "ดูรายละเอียดการเงิน ผลตรวจสภาพ และอัตราผลตอบแทนครบถ้วน เลือกลงทุนเริ่มต้นเพียง ฿10,000",
  },
  {
    n: "03",
    icon: PiggyBank,
    title: "Earn passive income",
    titleTh: "รับรายได้ค่าเช่าทุกเดือน",
    body: "Collect rental income every month and benefit from appreciation. Reinvest or withdraw anytime from your dashboard.",
    bodyTh: "รับส่วนแบ่งค่าเช่าโอนเข้ากระเป๋าทุกเดือน พร้อมโอกาสเติบโตของมูลค่าทรัพย์ในระยะยาว",
  },
];

export function HowItWorks({ standalone = false }: { standalone?: boolean }) {
  const HeadingTag = standalone ? "h1" : "h2";
  return (
    <section id="how" className={standalone ? "scroll-mt-16 bg-white pt-14" : "scroll-mt-16 bg-white py-24"}>
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16">
        <div className="relative h-[460px] overflow-hidden rounded-3xl sm:h-[540px]">
          <Image src="/images/int-2.webp" alt="Modern living room in an investment property" fill sizes="(min-width:1024px) 560px, 100vw" preload={standalone} className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

          {/* Clean grounded summary bar instead of floating animated cards */}
          <div className="absolute inset-x-4 bottom-4 grid grid-cols-2 divide-x divide-line rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur">
            <div className="pr-4">
              <p className="text-[11px] text-muted"><LocalizedText en="Sample portfolio value" th="มูลค่าพอร์ตตัวอย่าง" /></p>
              <p className="mt-0.5 text-[20px] font-medium tracking-tight sm:text-[22px]"><Money amount={1_690_400} /></p>
              <p className="text-[11px] font-medium text-gain">+7.5% <LocalizedText en="annualized" th="ต่อปี" /></p>
            </div>
            <div className="pl-4">
              <p className="text-[11px] text-muted"><LocalizedText en="Monthly rental payout" th="รายได้ค่าเช่ารายเดือน" /></p>
              <p className="mt-0.5 text-[20px] font-medium tracking-tight text-gain sm:text-[22px]"><Money amount={14_450} signed /></p>
              <p className="text-[11px] text-muted"><LocalizedText en="Paid on the 1st" th="โอนเข้าทุกวันที่ 1" /></p>
            </div>
          </div>
        </div>

        <div>
          {standalone ? (
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
              <LocalizedText en="How it works" th="ขั้นตอนการลงทุน" />
            </p>
          ) : (
            <SectionLabel n="03"><LocalizedText en="How it works" th="ขั้นตอนการลงทุน" /></SectionLabel>
          )}
          <HeadingTag className="mt-4 max-w-[480px] text-[36px] leading-[1.05] font-medium tracking-[-0.04em] sm:text-[48px]">
            <LocalizedText
              en={<>
                Start building wealth in{" "}
                <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">three simple steps</span>
              </>}
              th={<>
                เริ่มสร้างความมั่งคั่งใน{" "}
                <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">3 ขั้นตอนง่ายๆ</span>
              </>}
            />
          </HeadingTag>
          <ol className="mt-10 space-y-3">
            {steps.map((s) => (
              <li key={s.n} className="group flex gap-5 rounded-2xl border border-line p-5 transition-colors hover:border-transparent hover:bg-cream">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-white">
                  <s.icon className="size-5" />
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-semibold tracking-tight"><LocalizedText en={s.title} th={s.titleTh} /></h3>
                    <span className="text-[12px] font-medium text-muted">{s.n}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted"><LocalizedText en={s.body} th={s.bodyTh} /></p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/faq" className="mt-8 inline-flex min-h-6 items-center gap-1.5 text-[13px] font-medium underline-offset-4 hover:underline">
            <LocalizedText en="Read the FAQ" th="อ่าน FAQ" /> <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
