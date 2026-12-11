"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Briefcase, Building2, Play } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { actions, STARTING_WALLET, useStore } from "@/lib/store";
import { Modal } from "./modal";

export function DemoLauncher({ className }: { className: string }) {
  const { t, money } = useLang();
  const { user } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [restart, setRestart] = useState(false);
  const label = user ? t("Demo accounts", "บัญชีตัวอย่าง") : t("Try the demo", "ลองเล่นเดโม");

  const choices = [
    {
      name: t("Make your first investment", "ลองลงทุนครั้งแรก"),
      description: t(`Start with ${money(STARTING_WALLET)} in demo funds and choose a property.`, `เริ่มด้วยเงินทดลอง ${money(STARTING_WALLET)} แล้วเลือกทรัพย์ที่จะลงทุน`),
      icon: Building2,
      href: "/properties",
      signIn: actions.signInStarter,
    },
    {
      name: t("Explore a sample portfolio", "เปิดพอร์ตตัวอย่าง"),
      description: t("Start with existing holdings and try collecting rent, selling shares, or withdrawing funds.", "เริ่มจากพอร์ตที่มีทรัพย์ แล้วลองรับค่าเช่า ขายสัดส่วน หรือถอนเงิน"),
      icon: Briefcase,
      href: "/portfolio",
      signIn: actions.signInDemo,
    },
  ];

  return (
    <>
      <button type="button" className={className} onClick={() => {
        setRestart(false);
        setOpen(true);
      }}>
        <Play className="size-3.5 fill-current" /> {label}
      </button>
      {open && (
        <Modal open onClose={() => setOpen(false)} label={label}>
          <h2 className="pr-10 text-[25px] font-medium tracking-tight">{t("Choose a demo account", "เลือกบัญชีสำหรับลองเดโม")}</h2>
          <p className="mt-2 text-[13px] text-muted">{t("Start right away with a sample account and simulated funds.", "เริ่มได้ทันทีด้วยบัญชีตัวอย่างและเงินจำลอง")}</p>
          <div className="mt-5 grid gap-3">
            {choices.map(({ name, description, icon: Icon, href, signIn }) => (
              <button
                key={href}
                type="button"
                onClick={() => {
                  signIn(restart);
                  setOpen(false);
                  router.push(href);
                }}
                className="group flex items-start gap-3 rounded-2xl bg-canvas p-4 text-left ring-1 ring-line transition-colors hover:ring-ink/40"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-accent">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-ink">{name}</span>
                  <span className="mt-1 block text-[12px] leading-relaxed text-muted">{description}</span>
                </span>
                <ArrowRight className="mt-1.5 size-4 shrink-0 text-muted group-hover:text-ink" />
              </button>
            ))}
          </div>
          <label className="mt-4 flex min-h-11 items-center gap-2 text-[13px] text-muted">
            <input type="checkbox" checked={restart} onChange={(event) => setRestart(event.target.checked)} className="size-4 shrink-0 accent-ink" />
            {t("Reset the selected sample account before opening", "เริ่มใหม่โดยรีเซ็ตเฉพาะบัญชีตัวอย่างที่เลือก")}
          </label>
        </Modal>
      )}
    </>
  );
}
