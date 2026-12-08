"use client";

import { Plus } from "lucide-react";
import { cn, usd } from "@/lib/utils";
import { LocalizedText } from "./localized-text";
import { SectionLabel } from "./section-label";

const faqs = [
  {
    q: "How much do I need to start investing?",
    qTh: "ต้องใช้เงินเริ่มต้นเท่าไหร่ในการลงทุน?",
    a: `Most properties accept investments from ${usd(10_000)} (฿10,000). Some premium listings have a higher minimum, which is always shown on the property card.`,
    aTh: "ทรัพย์ส่วนใหญ่เริ่มต้นลงทุนได้ที่ ฿10,000 ส่วนทรัพย์ระดับพรีเมียมบางรายการอาจมีขั้นต่ำสูงกว่าเล็กน้อยซึ่งจะแสดงชัดเจนบนการ์ดทรัพย์",
  },
  {
    q: "How do I earn money?",
    qTh: "ผลตอบแทนจากการลงทุนมาจากไหน?",
    a: "You earn a share of the net rental income, paid monthly, plus your share of any appreciation when the property is sold or refinanced.",
    aTh: "คุณจะได้รับส่วนแบ่งค่าเช่าสุทธิทุกเดือน และส่วนต่างมูลค่าทรัพย์ที่เพิ่มขึ้นเมื่อครบกำหนดขายหรือรีไฟแนนซ์",
  },
  {
    q: "How is my ownership legally protected?",
    qTh: "กรรมสิทธิ์และการถือครองทรัพย์ปลอดภัยอย่างไร?",
    a: "Each property is held inside its own ring-fenced Special Purpose Vehicle (SPV) or trust structure. Investor funds stay in escrow until funding closes.",
    aTh: "ทรัพย์แต่ละรายการแยกถือครองผ่านนิติบุคคลเฉพาะกิจ (SPV) หรือทรัสต์เฉพาะทรัพย์ และเงินลงทุนจะถูกพักไว้ในบัญชี Escrow จนกว่าจะปิดรอบระดมทุน",
  },
  {
    q: "Can I sell my shares before the hold period ends?",
    qTh: "สามารถขายสัดส่วนก่อนครบกำหนดได้ไหม?",
    a: "Yes. Our secondary market lets you list your shares to other investors. Liquidity depends on demand and isn't guaranteed.",
    aTh: "ได้ครับ สามารถตั้งขายสัดส่วนในตลาดรอง (Secondary Market) ให้นักลงทุนรายอื่นได้ โดยสภาพคล่องขึ้นอยู่กับความต้องการซื้อในตลาด",
  },
  {
    q: "How are properties selected?",
    qTh: "คัดเลือกอสังหาริมทรัพย์อย่างไร?",
    a: "Our acquisitions team reviews thousands of listings each month. Fewer than 2% pass our 120-point review on location, condition, rental demand and pricing.",
    aTh: "ทีมงานตรวจสอบทรัพย์หลายพันรายการต่อเดือน มีน้อยกว่า 2% ที่ผ่านเกณฑ์ 120 จุดทั้งด้านทำเล สภาพอาคาร ความต้องการเช่า และราคาประเมิน",
  },
  {
    q: "What fees do you charge?",
    qTh: "มีค่าธรรมเนียมอะไรบ้าง?",
    a: "There's no fee to invest. We charge a 1% annual asset management fee, deducted from rental distributions, so you only pay when the property earns.",
    aTh: "ไม่มีค่าธรรมเนียมแรกเข้า คิดเฉพาะค่าบริหารจัดการ 1% ต่อปีหักจากรายได้ค่าเช่า คุณจึงจ่ายเฉพาะเมื่อทรัพย์สร้างรายได้เท่านั้น",
  },
  {
    q: "How do deposits, payouts and withdrawals work?",
    qTh: "การฝากเงิน รับปันผล และถอนเงินทำอย่างไร?",
    a: "In production, investors deposit via Thai bank transfer or PromptPay, receive monthly rent directly into their Pavilion wallet on the 1st, and withdraw to a verified bank account.",
    aTh: "ในระบบจริงสามารถฝากเงินผ่านโอนธนาคารหรือ PromptPay รับค่าเช่าเข้ากระเป๋าเงิน Pavilion ทุกวันที่ 1 ของเดือน และถอนเข้าบัญชีธนาคารที่ยืนยันตัวตนไว้ได้",
  },
  {
    q: "Are rental payouts subject to Thai withholding tax?",
    qTh: "รายได้ค่าเช่าที่ได้รับต้องเสียภาษีหรือไม่?",
    a: "Rental distributions are subject to applicable Thai tax rules. Pavilion provides an annual tax summary statement in your portfolio for easy filing.",
    aTh: "รายได้ค่าเช่าอยู่ภายใต้เกณฑ์ภาษีตามกฎหมายไทย โดยแพลตฟอร์มจะมีสรุปรายได้ประจำปีในหน้าพอร์ตเพื่อความสะดวกในการยื่นภาษี",
  },
];

export function Faq({ standalone = false }: { standalone?: boolean }) {
  const HeadingTag = standalone ? "h1" : "h2";
  return (
    <section id="faq" className={cn("scroll-mt-16 bg-canvas", standalone ? "py-14" : "py-24")}>
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          {standalone ? (
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
              <LocalizedText en="FAQ" th="คำถามที่พบบ่อย" />
            </p>
          ) : (
            <SectionLabel n="04"><LocalizedText en="FAQ" th="คำถามที่พบบ่อย" /></SectionLabel>
          )}
          <HeadingTag className="mt-4 text-[36px] leading-[1.05] font-medium tracking-[-0.04em] sm:text-[48px]">
            <LocalizedText
              en={
                <>
                  Questions?{" "}
                  <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">We&apos;ve got answers</span>
                </>
              }
              th={
                <>
                  มีคำถาม?{" "}
                  <span className="font-serif font-normal tracking-[-0.01em] text-accent italic">เรามีคำตอบให้ครบ</span>
                </>
              }
            />
          </HeadingTag>
          <p className="mt-4 max-w-[340px] text-[14px] leading-relaxed text-muted">
            <LocalizedText
              en="Can't find what you're looking for? Our investor team replies within one business day."
              th="หากยังมีข้อสงสัย ทีมดูแลนักลงทุนของเราพร้อมตอบกลับภายใน 1 วันทำการ"
            />
          </p>
          <a
            href="mailto:support@pavilion.example?subject=Investor%20question"
            className="mt-6 inline-flex rounded-full bg-white px-5 py-2.5 text-[13px] font-medium ring-1 ring-line transition-colors hover:bg-ink hover:text-white"
          >
            <LocalizedText en="Contact support" th="ติดต่อทีมงาน" />
          </a>
        </div>
        <div className="space-y-2">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0} className="group rounded-2xl bg-white px-5 open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                <LocalizedText en={f.q} th={f.qTh} />
                <Plus className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="pb-5 text-[13px] leading-relaxed text-muted"><LocalizedText en={f.a} th={f.aTh} /></p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
