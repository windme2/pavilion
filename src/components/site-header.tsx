"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell, Briefcase, CheckCircle2, ChevronRight, Heart, LogOut, Menu, RotateCcw, ShieldCheck, Sparkles, UserPlus, Wallet, X } from "lucide-react";
import { getProperty, properties } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { actions, live, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useUi } from "./app-provider";
import { KycDialog } from "./kyc-dialog";
import { Logo } from "./logo";
import { Money } from "./money";

export { Logo } from "./logo";

type Page = "home" | "properties" | "planner" | "how" | "faq" | "portfolio";

const nav: { key: Page; en: string; th: string; href: string }[] = [
  { key: "home", en: "Home", th: "หน้าแรก", href: "/" },
  { key: "properties", en: "Properties", th: "ทรัพย์เปิดลงทุน", href: "/properties" },
  { key: "planner", en: "Income planner", th: "วางแผนรายได้", href: "/planner" },
  { key: "how", en: "How it works", th: "ขั้นตอนลงทุน", href: "/how-it-works" },
  { key: "faq", en: "FAQ", th: "คำถามที่พบบ่อย", href: "/faq" },
];

function LangToggle() {
  const { lang, setLang, t } = useLang();
  return (
    <div
      role="group"
      aria-label={t("Language", "ภาษา")}
      className="flex items-center rounded-full bg-canvas p-0.5 text-[11px] font-semibold ring-1 ring-line"
    >
      {(["en", "th"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            "rounded-full px-2 py-1 uppercase transition-colors",
            lang === l ? "bg-ink text-white" : "text-muted hover:text-ink",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function NotificationBell({ onOpenKyc }: { onOpenKyc: () => void }) {
  const s = useStore();
  const { t, money } = useLang();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!s.user) return null;

  const latestPayout = s.txns.find((txn) => txn.type === "payout");
  const hotSaved = properties.find((p) => (s.saved.includes(p.id) || p.id === "p6") && live(p, s).funded >= 85);

  const items: { id: string; title: string; body: string; href?: string; action?: () => void }[] = [];
  if (latestPayout) {
    const p = latestPayout.propertyId ? getProperty(latestPayout.propertyId) : null;
    items.push({
      id: `payout-${latestPayout.id}`,
      title: t("Rental payout credited", "ได้รับเงินปันผลค่าเช่าแล้ว"),
      body: t(
        `+${money(latestPayout.amount)} from ${p?.title ?? "your portfolio"}`,
        `รับเข้ากระเป๋า +${money(latestPayout.amount)} จาก ${p?.title ?? "พอร์ตของคุณ"}`,
      ),
      href: "/portfolio",
    });
  }
  if (hotSaved) {
    const pct = Math.round(live(hotSaved, s).funded);
    items.push({
      id: `funding-${hotSaved.id}`,
      title: t(`${hotSaved.title} is ${pct}% funded`, `${hotSaved.title} ระดมทุนแล้ว ${pct}%`),
      body: t("Almost closed — review before funding completes.", "ใกล้ปิดรอบระดมทุนแล้ว กดดูรายละเอียดเพิ่มเติม"),
      href: `/properties/${hotSaved.id}`,
    });
  }
  if (s.orders.length > 0) {
    items.push({
      id: `order-${s.orders[0].id}`,
      title: t(`${s.orders.length} open secondary market order`, `มีรายการตั้งขายในตลาดรอง ${s.orders.length} รายการ`),
      body: t("Manage or simulate a buyer match in your portfolio.", "จัดการหรือจำลองผู้ซื้อจับคู่ได้ที่หน้าพอร์ต"),
      href: "/portfolio#holdings",
    });
  }
  if (!s.kyc.verified) {
    items.push({
      id: "kyc-pending",
      title: t("Complete e-KYC & risk profile", "ยืนยันตัวตน e-KYC และความเสี่ยง"),
      body: t("Required before live investing under SEC rules.", "ใช้เวลา 1 คลิกในโหมด Demo เพื่อเปิดสถานะ Verified"),
      action: onOpenKyc,
    });
  }

  const unread = items.filter((i) => !dismissed.includes(i.id)).length;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t("Notifications", "การแจ้งเตือน")}
        aria-expanded={open}
        className="relative grid size-9 place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-canvas"
      >
        <Bell className="size-4 text-ink" />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-accent ring-2 ring-white" />}
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 w-72 animate-[fadeIn_.15s_ease] rounded-2xl bg-white p-2 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] ring-1 ring-line sm:w-80">
          <div className="flex items-center justify-between px-2.5 py-2">
            <p className="text-[13px] font-semibold">{t("Notifications", "การแจ้งเตือน")}</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => setDismissed(items.map((i) => i.id))}
                className="text-[11px] font-medium text-muted hover:text-ink"
              >
                {t("Mark all read", "อ่านแล้วทั้งหมด")}
              </button>
            )}
          </div>
          {items.length > 0 ? (
            <ul className="space-y-1">
              {items.map((item) => {
                const isRead = dismissed.includes(item.id);
                const inner = (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn("text-[12px]", isRead ? "font-medium text-muted" : "font-semibold text-ink")}>{item.title}</p>
                      {!isRead && <span className="mt-1 size-1.5 shrink-0 rounded-full bg-accent" />}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted">{item.body}</p>
                  </>
                );
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        onClick={() => {
                          setDismissed((prev) => [...new Set([...prev, item.id])]);
                          setOpen(false);
                        }}
                        className="block rounded-xl px-2.5 py-2 transition-colors hover:bg-canvas"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setDismissed((prev) => [...new Set([...prev, item.id])]);
                          setOpen(false);
                          item.action?.();
                        }}
                        className="block w-full rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-canvas"
                      >
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-3 py-6 text-center text-[12px] text-muted">{t("No new notifications", "ยังไม่มีการแจ้งเตือนใหม่")}</p>
          )}
        </div>
      )}
    </div>
  );
}

function UserMenu({ active, onOpenKyc }: { active: Page; onOpenKyc: () => void }) {
  const { user, wallet, saved, holdings, kyc } = useStore();
  const { toast } = useUi();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="shrink-0">
      <div ref={ref} className="relative">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={t("Account menu", "เมนูบัญชี")}
          aria-expanded={open}
          className="flex items-center gap-2 rounded-full py-1 pr-1 pl-3 ring-1 ring-line transition-colors hover:bg-canvas"
        >
          <span className="hidden text-[12px] font-medium md:inline"><Money amount={wallet} /></span>
          <span className="grid size-7 place-items-center rounded-full bg-ink text-[11px] font-semibold text-white">{initials}</span>
        </button>
        {open && (
          <div className="absolute top-full right-0 mt-2 w-64 animate-[fadeIn_.15s_ease] rounded-2xl bg-white p-1.5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] ring-1 ring-line">
            <div className="px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold">{user.name}</p>
                <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-medium text-muted">{t("Demo", "เดโม")}</span>
              </div>
              <p className="truncate text-[11px] text-muted">{user.email}</p>
            </div>
            <Link href="/portfolio#wallet" onClick={() => setOpen(false)} className="mx-1.5 mb-1 flex min-h-10 items-center justify-between rounded-xl bg-canvas px-3 py-2 text-[12px] hover:bg-cream">
              <span className="flex items-center gap-1.5 text-muted">
                <Wallet className="size-3.5" /> {t("Wallet", "กระเป๋าเงิน")}
              </span>
              <span className="font-semibold"><Money amount={wallet} /></span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenKyc();
              }}
              className="mx-1.5 mb-1 flex w-[calc(100%-0.75rem)] items-center justify-between rounded-xl px-2.5 py-2 text-left text-[12px] ring-1 ring-line transition-colors hover:bg-canvas"
            >
              <span className="flex items-center gap-1.5 font-medium">
                {kyc.verified ? (
                  <CheckCircle2 className="size-3.5 text-gain" />
                ) : (
                  <ShieldCheck className="size-3.5 text-accent" />
                )}
                {kyc.verified ? t("KYC Verified", "ยืนยัน KYC แล้ว") : t("Verify KYC", "ยืนยันตัวตน KYC")}
              </span>
              <span className="text-[11px] text-muted">{kyc.riskLevel}</span>
            </button>
            {[
              { href: "/portfolio", icon: Briefcase, label: `${t("My portfolio", "พอร์ตของฉัน")} (${holdings.length})`, current: active === "portfolio" },
              { href: "/portfolio#saved", icon: Heart, label: `${t("Saved properties", "ทรัพย์ที่บันทึกไว้")} (${saved.length})`, current: false },
            ].map((i) => (
              <Link
                key={i.href}
                href={i.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] hover:bg-canvas",
                  i.current && "bg-canvas font-medium",
                )}
              >
                <i.icon className="size-4 text-muted" /> {i.label}
              </Link>
            ))}
            <span className="my-1 block h-px bg-line" />
            <p className="px-3 pt-1 pb-0.5 text-[10px] font-medium tracking-wider text-muted uppercase">
              {t("Switch demo persona", "สลับบัญชีตัวอย่าง")}
            </p>
            <button
              onClick={() => {
                actions.signInDemo();
                setOpen(false);
                toast(t("Switched to the sample portfolio", "สลับเป็นพอร์ตตัวอย่างแล้ว"));
              }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] hover:bg-canvas",
                user.email === "demo@pavilion.app" && "font-semibold text-ink",
              )}
            >
              <Sparkles className="size-3.5 text-accent" /> {t("Sample portfolio", "พอร์ตตัวอย่าง")}
            </button>
            <button
              onClick={() => {
                actions.signInStarter();
                setOpen(false);
                toast(t("Switched to the starter account", "สลับเป็นบัญชีเริ่มต้นแล้ว"), "info");
              }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] hover:bg-canvas",
                user.email === "ploy@pavilion.app" && "font-semibold text-ink",
              )}
            >
              <UserPlus className="size-3.5 text-muted" /> {t("Starter account", "บัญชีเริ่มต้น")}
            </button>
            <span className="my-1 block h-px bg-line" />
            <button
              onClick={() => {
                actions.reset();
                setOpen(false);
                toast(t("Demo data reset", "รีเซ็ตข้อมูลตัวอย่างแล้ว"), "info");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] hover:bg-canvas"
            >
              <RotateCcw className="size-4 text-muted" /> {t("Reset demo data", "รีเซ็ตข้อมูลตัวอย่าง")}
            </button>
            <button
              onClick={() => {
                actions.signOut();
                setOpen(false);
                toast(t("Signed out", "ออกจากระบบแล้ว"), "info");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] hover:bg-canvas"
            >
              <LogOut className="size-4 text-muted" /> {t("Sign out", "ออกจากระบบ")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SiteHeader({ active = "home" }: { active?: Page }) {
  const { user, saved } = useStore();
  const { openAuth } = useUi();
  const { t } = useLang();
  const [menu, setMenu] = useState(false);
  const [kycOpen, setKycOpen] = useState(false);

  const activeKey = nav.find((item) => item.key === active)?.key ?? null;
  const isNavActive = (item: (typeof nav)[number]) => item.key === activeKey;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMenu((v) => !v)}
            aria-label={t("Menu", "เมนู")}
            aria-expanded={menu}
            className="-ml-1 grid size-9 shrink-0 place-items-center rounded-full hover:bg-canvas sm:-ml-2 lg:hidden"
          >
            {menu ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
          <Logo
            href="/"
            onNavigate={(event) => {
              if (window.location.pathname !== "/") return;
              event.preventDefault();
              setMenu(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
          {nav.map((item) => {
            const current = isNavActive(item);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative min-w-6 py-1 text-center text-[13px] whitespace-nowrap transition-colors after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:origin-left after:scale-x-0 after:rounded-full after:bg-accent after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100",
                  current ? "font-medium text-ink" : "text-muted hover:text-ink",
                )}
              >
                {t(item.en, item.th)}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LangToggle />
          {user ? (
            <>
              <NotificationBell onOpenKyc={() => setKycOpen(true)} />
              <UserMenu active={active} onOpenKyc={() => setKycOpen(true)} />
            </>
          ) : (
            <>
              <button
                onClick={() => openAuth({ mode: "login" })}
                className="hidden rounded-full border border-line px-4 py-1.5 text-[13px] font-medium whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-canvas min-[480px]:inline-flex"
              >
                {t("Login", "เข้าสู่ระบบ")}
              </button>
              <button
                onClick={() => openAuth({ mode: "signup" })}
                className="flex items-center gap-1 rounded-full bg-ink px-2.5 py-2 text-[13px] font-medium whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_2px_6px_rgba(0,0,0,0.2)] transition-colors hover:bg-black sm:gap-1.5 sm:py-1.5 sm:pr-3 sm:pl-4"
              >
                {t("Join Now", "เริ่มต้นลงทุน")} <ChevronRight className="size-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
      {menu && (
        <nav className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-white px-4 py-2 lg:hidden">
          {nav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isNavActive(item) ? "page" : undefined}
              onClick={() => setMenu(false)}
              className={cn(
                "block rounded-xl px-3 py-2.5 text-[14px]",
                isNavActive(item) ? "bg-canvas font-medium text-ink" : "text-muted",
              )}
            >
              {t(item.en, item.th)}
            </Link>
          ))}
          {user ? (
            <div className="mt-2 border-t border-line pt-2">
              <p className="px-3 py-1 text-[10px] font-medium tracking-wider text-muted uppercase">{t("Account", "บัญชีผู้ใช้")}</p>
              <Link
                href="/portfolio"
                onClick={() => setMenu(false)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2.5 text-[14px]",
                  active === "portfolio" ? "bg-canvas font-medium text-ink" : "text-muted",
                )}
              >
                <Briefcase className="size-4" /> {t("My portfolio", "พอร์ตของฉัน")}
              </Link>
              <Link
                href="/portfolio#saved"
                onClick={() => setMenu(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[14px] text-muted"
              >
                <Heart className="size-4" /> {t("Saved properties", "ทรัพย์ที่บันทึกไว้")} ({saved.length})
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMenu(false);
                openAuth({ mode: "login" });
              }}
              className="mt-2 block w-full rounded-xl bg-canvas px-3 py-2.5 text-left text-[14px] font-medium min-[480px]:hidden"
            >
              {t("Login", "เข้าสู่ระบบ")}
            </button>
          )}
        </nav>
      )}
      {kycOpen && <KycDialog onClose={() => setKycOpen(false)} />}
    </header>
  );
}
