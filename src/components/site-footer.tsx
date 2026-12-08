"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLang } from "@/lib/i18n";
import { LocalizedText } from "./localized-text";
import { useUi } from "./app-provider";
import { Logo } from "./logo";
import { usd } from "@/lib/utils";

/** brand marks drawn on a 24×24 grid */
const SOCIALS: { name: string; icon: ReactNode }[] = [
  {
    name: "X",
    icon: <path fill="currentColor" d="M18.9 1.15h3.68l-8.04 9.2L24 22.85h-7.4l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.6l5.24 6.93zm-1.3 19.5h2.04L6.49 3.24H4.3z" />,
  },
  {
    name: "LinkedIn",
    icon: (
      <path
        fill="currentColor"
        d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0"
      />
    ),
  },
  {
    name: "Instagram",
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.3" />
        <circle cx="17.6" cy="6.4" r=".6" fill="currentColor" />
      </g>
    ),
  },
  {
    name: "YouTube",
    icon: (
      <path
        fill="currentColor"
        d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81M9.55 15.57V8.43L15.82 12z"
      />
    ),
  },
];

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
            {SOCIALS.map(({ name, icon }) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                title={name}
                onClick={() => toast(t(`Pavilion ${name} link is a demo placeholder`, `ลิงก์ ${name} เป็นตัวอย่างสำหรับ Demo`), "info")}
                className="grid size-10 place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-ink hover:text-white"
              >
                <svg viewBox="0 0 24 24" aria-hidden className="size-4">
                  {icon}
                </svg>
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
          <p>© 2026 Pavilion by windyoncloud</p>
          <p className="max-w-[560px] sm:text-right">
            <LocalizedText
              en="Investing in real estate involves risk, including loss of principal."
              th="การลงทุนอสังหาริมทรัพย์มีความเสี่ยง รวมถึงอาจสูญเสียเงินต้น"
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
