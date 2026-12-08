"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { LocalizedText } from "./localized-text";
import { useUi } from "./app-provider";
import { Logo } from "./logo";
import { usd } from "@/lib/utils";

export function SiteFooter() {
  const { t } = useLang();
  const { toast } = useUi();

  const groups: { title: [string, string]; links: [string, string, string][] }[] = [
    {
      title: ["Invest", "การลงทุน"],
      links: [
        ["Browse properties", "ทรัพย์เปิดลงทุน", "/properties"],
        ["Income planner", "วางแผนรายได้", "/planner"],
        ["My portfolio", "พอร์ตของฉัน", "/portfolio"],
        ["Saved properties", "ทรัพย์ที่บันทึกไว้", "/portfolio#saved"],
      ],
    },
    {
      title: ["Company", "บริษัท"],
      links: [
        ["Why Pavilion", "ทำไมต้อง Pavilion", "/#about"],
        ["How it works", "ขั้นตอนลงทุน", "/how-it-works"],
        ["Reviews", "รีวิวนักลงทุน", "/#reviews"],
        ["Contact", "ติดต่อเรา", "mailto:hello@pavilion.example"],
      ],
    },
    {
      title: ["Resources", "ข้อมูลเพิ่มเติม"],
      links: [
        ["FAQ", "คำถามที่พบบ่อย", "/faq"],
        ["Bangkok map", "แผนที่กรุงเทพฯ", "/#map"],
        ["Villas", "วิลล่า", "/properties?type=Villa"],
        ["Condos", "คอนโด", "/properties?type=Condo"],
      ],
    },
    {
      title: ["Legal", "กฎหมายและเงื่อนไข"],
      links: [
        ["Terms", "ข้อกำหนดการใช้งาน", "/legal/terms"],
        ["Privacy", "นโยบายความเป็นส่วนตัว", "/legal/privacy"],
        ["Risk disclosure", "คำเตือนความเสี่ยง", "/legal/risk"],
      ],
    },
  ];

  return (
    <footer id="contact" className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[300px] text-[13px] leading-relaxed text-muted">
            <LocalizedText
              en={`Fractional real estate investing for everyone. Own a piece of high-yield property in Thailand from ${usd(10_000)}.`}
              th="ลงทุนอสังหาริมทรัพย์แบบแบ่งส่วนสำหรับทุกคน เป็นเจ้าของร่วมทรัพย์ทำเลทองในไทย เริ่มต้นเพียง ฿10,000"
            />
          </p>
          <div className="mt-6 flex gap-2">
            {[
              ["X", "X (Twitter)"],
              ["in", "LinkedIn"],
              ["ig", "Instagram"],
              ["yt", "YouTube"],
            ].map(([s, name]) => (
              <button
                key={s}
                type="button"
                aria-label={name}
                onClick={() => toast(t(`Pavilion ${name} link is a demo placeholder`, `ลิงก์ ${name} เป็นตัวอย่างสำหรับ Demo`), "info")}
                className="grid size-9 place-items-center rounded-full text-[11px] font-semibold ring-1 ring-line transition-colors hover:bg-ink hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {groups.map((g) => (
            <div key={g.title[0]}>
              <p className="text-[13px] font-semibold"><LocalizedText en={g.title[0]} th={g.title[1]} /></p>
              <ul className="mt-4 space-y-2.5">
                {g.links.map(([en, th, href]) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-6 items-center text-[13px] text-muted transition-colors hover:text-ink">
                      <LocalizedText en={en} th={th} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-6 text-[11px] text-muted sm:flex-row sm:justify-between">
          <p>© 2026 Pavilion Inc. All rights reserved.</p>
          <p className="max-w-[560px] sm:text-right">
            <LocalizedText
              en="Interactive demo using illustrative sample figures. Investing in real estate involves risk, including loss of principal."
              th="เว็บไซต์นี้เป็นระบบตัวอย่าง (Demo) ใช้ข้อมูลจำลองเพื่อนำเสนอ การลงทุนอสังหาริมทรัพย์มีความเสี่ยง ผู้ลงทุนควรศึกษาข้อมูลก่อนตัดสินใจ"
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
