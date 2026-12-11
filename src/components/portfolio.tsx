"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Heart,
  Play,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AREA_LABELS_TH, getProperty, properties } from "@/lib/data";
import { addDemoMonths, bangkokDate } from "@/lib/demo-clock";
import { useLang } from "@/lib/i18n";
import {
  actions,
  holdingValue,
  monthlyIncome,
  portfolioSummary,
  saleQuote,
  demoDate,
  STARTING_WALLET,
  useStore,
  type Holding,
  type State,
  type User,
} from "@/lib/store";
import { cn, formatDate, usd } from "@/lib/utils";
import { useUi } from "./app-provider";
import { DemoLauncher } from "./demo-launcher";
import { ListingCard } from "./listing-card";
import { Modal } from "./modal";
import { Money } from "./money";
import { PortfolioActivity } from "./portfolio-activity";
import { WalletDialog } from "./wallet-dialog";

const PALETTE = ["#121212", "#f0522d", "#2f9e44", "#c9a227", "#5b6cff", "#8c8c8c", "#b5651d", "#00897b", "#a23b72"];

function SignedOut() {
  const { openAuth } = useUi();
  const { saved } = useStore();
  const { t, money } = useLang();
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-16">
      <div className="rounded-[28px] bg-ink bg-[radial-gradient(circle_13rem_at_right_3rem_top_3rem,color-mix(in_srgb,var(--color-accent)_30%,transparent)_15%,transparent)] px-6 py-16 text-center text-white sm:px-12">
        <h1 className="relative text-[32px] leading-tight font-medium tracking-[-0.04em] sm:text-[44px]">{t("Your portfolio", "พอร์ตการลงทุนของคุณ")}</h1>
        <p className="relative mx-auto mt-3 max-w-[420px] text-[14px] text-white/70">
          {t(`Log in to see your investments and simulated rental income. New accounts start with ${money(STARTING_WALLET)} in demo funds.`, `เข้าสู่ระบบเพื่อดูทรัพย์ที่ลงทุนและรายได้ค่าเช่าจำลอง บัญชีใหม่เริ่มต้นด้วยเงินทดลอง ${money(STARTING_WALLET)}`)}
        </p>
        <div className="relative mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <DemoLauncher className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-[13px] font-medium text-ink hover:bg-cream" />
          <button
            onClick={() => openAuth({ mode: "login" })}
            className="flex items-center justify-center gap-1.5 rounded-full px-6 py-3 text-[13px] font-medium ring-1 ring-white/30 hover:bg-white/10"
          >
            {t("Log in", "เข้าสู่ระบบ")}
          </button>
        </div>
      </div>
      {saved.length > 0 && <SavedSection />}
    </div>
  );
}

function SavedSection() {
  const { saved } = useStore();
  const { t } = useLang();
  const list = properties.filter((p) => saved.includes(p.id));
  return (
    <section id="saved" className="mt-14 scroll-mt-24">
      <div className="flex items-end justify-between">
        <h2 className="flex items-center gap-2 text-[22px] font-medium tracking-tight">
          <Heart className="size-5 fill-accent text-accent" /> {t("Saved properties", "ทรัพย์ที่บันทึกไว้")}
        </h2>
        <Link href="/properties" className="inline-flex min-h-6 items-center text-[13px] font-medium underline-offset-4 hover:underline">
          {t("View all", "ดูทรัพย์ทั้งหมด")}
        </Link>
      </div>
      {list.length ? (
        <div className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {list.map((p) => (
            <div key={p.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <ListingCard p={p} />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-white px-5 py-8 text-center text-[13px] text-muted ring-1 ring-line">
          {t("Nothing saved yet. Tap the heart on a property to save it here.", "ยังไม่มีทรัพย์ที่บันทึกไว้ แตะไอคอนหัวใจเพื่อบันทึกทรัพย์")}
        </p>
      )}
    </section>
  );
}

function SellDialog({ h, now, email, onClose }: { h: Holding; now: number; email: string; onClose: () => void }) {
  const { toast } = useUi();
  const { t, money } = useLang();
  const p = getProperty(h.propertyId)!;
  const [percentage, setPercentage] = useState(100);
  const [mode, setMode] = useState<"order" | "instant">("order");
  const [pricePct, setPricePct] = useState(0); // -10% to +15% vs estimated value
  const [error, setError] = useState(false);

  const { principal, proceeds } = saleQuote(h, now, percentage);
  const askPrice = Math.max(100, Math.round((proceeds * (1 + pricePct / 100)) / 100) * 100);
  const left = h.amount - principal;
  const gain = (mode === "order" ? askPrice : proceeds) - principal;

  // Illustrative secondary market order book around estimated value
  const topBid = Math.round((proceeds * 0.985) / 100) * 100;
  const secondBid = Math.round((proceeds * 0.96) / 100) * 100;
  const lowestAsk = Math.round((proceeds * 1.02) / 100) * 100;

  return (
    <Modal open onClose={onClose} label={t(`Sell ${p.title}`, `ขายสัดส่วนใน ${p.title}`)} className="sm:max-w-[480px]">
      <h2 className="pr-8 text-[22px] font-medium tracking-[-0.03em]">{t("Sell shares", "ขายสัดส่วนที่ถืออยู่")}</h2>
      <p className="mt-1 text-[13px] text-muted">{p.title}</p>

      {/* Mode switch: Secondary Market Order vs Instant Exit (Demo) */}
      <div className="mt-4 grid grid-cols-2 rounded-full bg-canvas p-1 text-[12px]">
        {(
          [
            ["order", t("Secondary Market", "ตั้งขายในตลาดรอง")],
            ["instant", t("Instant Exit (Demo)", "ขายทันที (เดโม)")],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setMode(k)}
            aria-pressed={mode === k}
            className={cn(
              "min-h-9 rounded-full px-3 font-medium transition-colors",
              mode === k ? "bg-ink text-white" : "text-muted hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <fieldset className="mt-4">
        <legend className="text-[12px] font-medium text-muted">{t("Share of this holding to sell", "สัดส่วนที่ต้องการขายจากทรัพย์นี้")}</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {[25, 50, 75, 100].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={percentage === option}
              onClick={() => {
                setPercentage(option);
                setError(false);
              }}
              className={cn(
                "min-h-9 rounded-full text-[13px] font-medium ring-1",
                percentage === option ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:bg-canvas",
              )}
            >
              {option}%
            </button>
          ))}
        </div>
      </fieldset>

      {mode === "order" && (
        <div className="mt-4 rounded-2xl bg-canvas p-4">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="ask-price-slider" className="text-[12px] font-medium">
              {t("Your asking price", "ตั้งราคาเสนอขาย")}
            </label>
            <span className="text-[15px] font-semibold">
              {money(askPrice)}{" "}
              <span className={cn("text-[11px] font-medium", pricePct > 0 ? "text-gain" : pricePct < 0 ? "text-accent" : "text-muted")}>
                ({pricePct > 0 ? "+" : ""}{pricePct}%)
              </span>
            </span>
          </div>
          <input
            id="ask-price-slider"
            type="range"
            min={-10}
            max={15}
            step={1}
            value={pricePct}
            onChange={(e) => setPricePct(Number(e.target.value))}
            className="mt-2.5 h-7 w-full accent-ink"
          />
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-[11px]">
            <div>
              <p className="text-muted">{t("Top buyer bid", "ราคารับซื้อสูงสุด")}</p>
              <p className="font-semibold text-gain">{money(topBid)}</p>
            </div>
            <div>
              <p className="text-muted">{t("Next bid", "ราคารับซื้อรอง")}</p>
              <p className="font-medium">{money(secondBid)}</p>
            </div>
            <div className="text-right">
              <p className="text-muted">{t("Lowest ask", "ราคาตั้งขายต่ำสุด")}</p>
              <p className="font-medium">{money(lowestAsk)}</p>
            </div>
          </div>
        </div>
      )}

      <dl className="mt-4 divide-y divide-line rounded-2xl ring-1 ring-line">
        {[
          [
            mode === "order" ? t("Listed ask price", "ราคาตั้งขายในตลาดรอง") : t("Amount to wallet", "ยอดเงินเข้ากระเป๋า"),
            money(mode === "order" ? askPrice : proceeds),
          ],
          [t("Estimated gain or loss", "กำไรหรือขาดทุนโดยประมาณ"), `${gain >= 0 ? "+" : ""}${money(gain)}`],
          [t("Remaining invested", "เงินลงทุนที่เหลือในทรัพย์"), money(left)],
          [t("Remaining monthly rent", "ค่าเช่าต่อเดือนจากสัดส่วนที่เหลือ"), money(monthlyIncome(left, p))],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between px-4 py-2.5 text-[13px]">
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      {error && (
        <p role="alert" className="mt-3 text-[13px] text-accent">
          {t("This holding changed. Reopen the sale to try again.", "รายการถือครองมีการเปลี่ยนแปลง กรุณาเปิดหน้าขายใหม่")}
        </p>
      )}

      <div className="mt-5 flex gap-2">
        <button onClick={onClose} className="flex-1 rounded-full py-3 text-[13px] font-medium ring-1 ring-line hover:bg-canvas">
          {t("Keep holding", "ถือต่อ")}
        </button>
        {mode === "order" ? (
          <button
            disabled={principal <= 0}
            onClick={() => {
              const order = actions.placeSellOrder(h.propertyId, percentage, askPrice, email);
              if (!order) {
                setError(true);
                return;
              }
              onClose();
              toast(t(`Listed ${percentage}% on secondary market for ${money(askPrice)}`, `ตั้งขาย ${percentage}% ในตลาดรองที่ ${money(askPrice)} แล้ว`));
            }}
            className="flex-1 rounded-full bg-ink px-3 py-3 text-[13px] font-medium text-white hover:bg-black disabled:opacity-40"
          >
            {t("List sell order", "ตั้งขายในตลาดรอง")}
          </button>
        ) : (
          <button
            disabled={principal <= 0}
            onClick={() => {
              const received = actions.sell(h.propertyId, percentage, email);
              if (received === undefined) {
                setError(true);
                return;
              }
              onClose();
              toast(t(`Sale proceeds of ${money(received)} added to your wallet`, `เพิ่มเงินจากการขาย ${money(received)} เข้ากระเป๋าแล้ว`));
            }}
            className="flex-1 rounded-full bg-accent px-3 py-3 text-[13px] font-medium text-white hover:brightness-95 disabled:opacity-40"
          >
            {t(`Sell for ${money(proceeds)}`, `ขายทันทีที่ ${money(proceeds)}`)}
          </button>
        )}
      </div>
    </Modal>
  );
}

function monthKey(time: number) {
  const date = bangkokDate(time);
  return `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`;
}

function PerformanceChart({ s, now, locale }: { s: State; now: number; locale: string }) {
  const { t, money } = useLang();
  const [mode, setMode] = useState<"value" | "income">("income");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const points = useMemo(() => {
    const rentByMonth = new Map<string, number>();
    for (const txn of s.txns) {
      if (txn.type !== "payout") continue;
      const key = monthKey(Date.parse(txn.date));
      rentByMonth.set(key, (rentByMonth.get(key) ?? 0) + txn.amount);
    }
    return Array.from({ length: 6 }, (_, i) => {
      const time = addDemoMonths(now, i - 5);
      const label = new Date(time).toLocaleDateString(locale, { month: "short", timeZone: "Asia/Bangkok" });
      const value = s.holdings.reduce((total, holding) =>
        Date.parse(holding.since) <= time ? total + holdingValue(holding, time) : total, 0);
      return { label, value: Math.round(value), income: rentByMonth.get(monthKey(time)) ?? 0 };
    });
  }, [s.holdings, s.txns, now, locale]);

  const maxVal = Math.max(1, ...points.map((p) => (mode === "value" ? p.value : p.income)));
  const minVal = mode === "value" ? Math.min(...points.map((p) => p.value)) * 0.92 : 0;
  const span = Math.max(1, maxVal - minVal);

  const activePoint = points[hoverIdx ?? points.length - 1];
  // SVG coordinates for value line
  const W = 520;
  const H = 160;
  const padX = 24;
  const padY = 18;
  const coords = points.map((pt, i) => ({
    x: padX + (i / (points.length - 1)) * (W - padX * 2),
    y: H - padY - ((pt.value - minVal) / span) * (H - padY * 2),
  }));
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)} ${H} L${coords[0].x.toFixed(1)} ${H} Z`;

  return (
    <div className="min-w-0 rounded-3xl bg-white p-4 ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[12px] text-muted">
            {mode === "value" ? t("Estimated value of current holdings", "มูลค่าโดยประมาณของทรัพย์ที่ถืออยู่") : t("Rent received by month", "ค่าเช่าที่ได้รับในแต่ละเดือน")}
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <p className="text-[26px] font-medium tracking-tight">
              {money(mode === "value" ? activePoint.value : activePoint.income)}
            </p>
            <span className="text-[12px] text-muted">{activePoint.label}</span>
          </div>
        </div>
        <div className="flex rounded-full bg-canvas p-1 text-[12px]">
          {(
            [
              ["value", t("Value", "มูลค่า")],
              ["income", t("Monthly rent", "ค่าเช่ารายเดือน")],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setMode(k)}
              aria-pressed={mode === k}
              className={cn(
                "min-h-9 rounded-full px-3 font-medium transition-colors",
                mode === k ? "bg-ink text-white" : "text-muted hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === "value" ? (
        <div className="mt-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-44 w-full overflow-visible" role="img" aria-label={t("Portfolio value chart", "กราฟมูลค่าพอร์ต")}>
            <defs>
              <linearGradient id="portValGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#2f9e44" stopOpacity="0.22" />
                <stop offset="1" stopColor="#2f9e44" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#portValGrad)" />
            <path d={linePath} fill="none" stroke="#2f9e44" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {coords.map((c, i) => {
              const isActive = (hoverIdx ?? points.length - 1) === i;
              return (
                <g
                  key={points[i].label}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  <circle cx={c.x} cy={c.y} r={14} fill="transparent" />
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isActive ? 5 : 3.5}
                    fill={isActive ? "#121212" : "#2f9e44"}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>
          <div className="mt-1 grid grid-cols-6 text-[11px] text-muted">
            {points.map((pt, i) => (
              <button
                key={pt.label}
                type="button"
                onClick={() => setHoverIdx(i)}
                aria-pressed={(hoverIdx ?? points.length - 1) === i}
                aria-label={`${pt.label} · ${money(pt.value)}`}
                className={cn("min-h-10 rounded-lg hover:bg-canvas", (hoverIdx ?? points.length - 1) === i && "bg-canvas font-semibold text-ink")}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid h-44 grid-cols-6 items-end gap-1.5 sm:gap-3 sm:px-2">
          {points.map((pt, i) => {
            const pct = (pt.income / maxVal) * 78;
            const isActive = (hoverIdx ?? points.length - 1) === i;
            return (
              <button
                key={pt.label}
                type="button"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                onClick={() => setHoverIdx(i)}
                aria-pressed={isActive}
                aria-label={`${pt.label} · ${money(pt.income)}`}
                className="flex h-full min-w-0 flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[10px] font-medium text-muted">{money(pt.income, { short: true })}</span>
                <span
                  className={cn(
                    "w-full rounded-t-xl transition-colors",
                    isActive ? "bg-gain" : "bg-ink/15 hover:bg-ink/30",
                  )}
                  style={{ height: `${pct}%` }}
                />
                <span className={cn("text-[11px]", isActive ? "font-semibold text-ink" : "text-muted")}>{pt.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DemoTimeline({ s, now, locale, email }: { s: State; now: number; locale: string; email: string }) {
  const { t, money } = useLang();
  const { toast } = useUi();
  const today = new Date(now).toISOString();
  const next = new Date(demoDate(s, 1)).toISOString();
  const lastPayouts = s.demoMonths > 0 ? s.txns.filter((txn) => txn.type === "payout" && txn.date === today) : [];
  const projected = s.holdings.reduce((total, holding) => {
    const property = getProperty(holding.propertyId);
    return total + (property ? Math.round(monthlyIncome(holding.amount, property)) : 0);
  }, 0);

  return (
    <section className="rounded-3xl bg-cream p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-[17px] font-semibold">
        <Calendar className="size-4 text-accent" /> {t("Demo timeline", "เวลาในเดโม")}
      </h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
        <div>
          <dt className="text-muted">{t("Current demo date", "วันที่ปัจจุบันในเดโม")}</dt>
          <dd className="mt-1 font-semibold">{formatDate(today, locale)}</dd>
        </div>
        <div>
          <dt className="text-muted">{t("Next demo date", "วันที่รอบถัดไป")}</dt>
          <dd className="mt-1 font-semibold">{formatDate(next, locale)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-[13px] text-muted">
        {projected > 0
          ? t(`Estimated next rent: ${money(projected)}`, `ค่าเช่ารอบถัดไปโดยประมาณ ${money(projected)}`)
          : t("Advance the calendar now, or invest to receive rent next month.", "เลื่อนวันในเดโมได้ หรือเริ่มลงทุนเพื่อรับค่าเช่าในเดือนถัดไป")}
      </p>
      <button
        type="button"
        onClick={() => {
          const result = actions.advanceDemoMonth(email, now);
          if (!result) return;
          const date = formatDate(result.date, locale);
          toast(result.total
            ? t(`${date} · ${money(result.total)} rent added to wallet`, `${date} · รับค่าเช่าเข้ากระเป๋า ${money(result.total)}`)
            : t(`Demo date moved to ${date}`, `เลื่อนวันที่ในเดโมเป็น ${date} แล้ว`));
        }}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-[13px] font-medium text-white hover:bg-black"
      >
        <Play className="size-3.5 fill-current" /> {t("Advance one month", "เดินเวลา 1 เดือน")}
      </button>
      {s.demoMonths > 0 && (
        <div className="mt-5 border-t border-line pt-4" aria-live="polite">
          <h3 className="text-[13px] font-semibold">{t("Rent received this month", "ค่าเช่าที่ได้รับในเดือนนี้")}</h3>
          {lastPayouts.length > 0 ? (
            <ul className="mt-2 divide-y divide-line">
              {lastPayouts.map((txn) => (
                <li key={txn.id} className="flex justify-between gap-3 py-2 text-[12px]">
                  <span>{getProperty(txn.propertyId ?? "")?.title}</span>
                  <span className="shrink-0 font-semibold text-gain">+{money(txn.amount)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[12px] text-muted">{t("No rent was paid this month.", "เดือนนี้ไม่มีรายการรับค่าเช่า")}</p>
          )}
        </div>
      )}
    </section>
  );
}

export function Portfolio() {
  const s = useStore();
  return s.user ? <SignedInPortfolio key={s.user.email} s={s} user={s.user} /> : <SignedOut />;
}

function SignedInPortfolio({ s, user }: { s: State; user: User }) {
  const now = demoDate(s);
  const { openInvest, toast } = useUi();
  const { isTh, t, money } = useLang();
  const locale = isTh ? "th-TH" : "en-GB";
  const [sellingId, setSellingId] = useState<string | null>(null);
  const [walletAction, setWalletAction] = useState<"deposit" | "withdraw" | null>(null);
  const { email, name } = user;
  const saleHolding = s.holdings.find((holding) => holding.propertyId === sellingId);
  const sum = portfolioSummary(s, now);
  const gain = sum.value - sum.invested;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] text-muted">{t("Welcome back,", "ยินดีต้อนรับกลับ,")} {name.split(" ")[0]}</p>
          <h1 className="mt-1 text-[32px] leading-tight font-medium tracking-[-0.04em] sm:text-[40px]">{t("Your portfolio", "พอร์ตการลงทุนของคุณ")}</h1>
        </div>
        <Link href="/properties" className="flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-white hover:bg-black">
          {t("Find properties", "ดูทรัพย์ที่เปิดให้ลงทุน")} <ArrowRight className="size-4" />
        </Link>
      </div>

      <nav aria-label={t("Portfolio sections", "เมนูภายในพอร์ต")} className="mt-5 flex flex-wrap gap-2">
        {[
          ["#holdings", t("Holdings", "ทรัพย์ที่ลงทุน")],
          ["#saved", t("Saved properties", "ทรัพย์ที่บันทึกไว้")],
          ["#activity", t("Activity", "ประวัติรายการ")],
        ].map(([href, label]) => (
          <a key={href} href={href} className="inline-flex min-h-10 items-center rounded-full bg-white px-4 text-[12px] font-medium ring-1 ring-line hover:ring-ink/30">
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-5 grid gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-3xl bg-ink p-5 text-white">
          <p className="text-[12px] text-white/60">{t("Portfolio value", "มูลค่าพอร์ต")}</p>
          <p className="mt-1 text-[23px] font-medium tracking-tight sm:text-[28px]"><Money amount={sum.value} /></p>
          <p className={cn("mt-1 flex items-center gap-1 text-[12px] font-medium", gain >= 0 ? "text-[#6ee38a]" : "text-accent")}>
            <TrendingUp className="size-3.5" /> <Money amount={gain} signed /> {t("appreciation", "มูลค่าที่เพิ่มขึ้น")}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-line">
          <p className="text-[12px] text-muted">{t("Monthly income", "รายได้ต่อเดือน")}</p>
          <p className="mt-1 text-[23px] font-medium tracking-tight sm:text-[28px]"><Money amount={sum.monthly} /></p>
          <p className="mt-1 text-[12px] text-muted">
            {t(`${sum.avgYield.toFixed(1)}% avg. yield`, `ผลตอบแทนเฉลี่ย ${sum.avgYield.toFixed(1)}%`)} · <Money amount={sum.invested} />
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-line">
          <p className="text-[12px] text-muted">{t("Rental income earned", "ค่าเช่าที่ได้รับ")}</p>
          <p className="mt-1 text-[23px] font-medium tracking-tight sm:text-[28px] text-gain"><Money amount={sum.earned} /></p>
          <p className="mt-1 text-[12px] text-muted">{t("Paid monthly to your wallet", "จ่ายเข้ากระเป๋าทุกเดือน")}</p>
        </div>
        <div id="wallet" className="scroll-mt-24 rounded-3xl bg-cream p-5">
          <p className="flex items-center gap-1.5 text-[12px] text-muted"><Wallet className="size-3.5" /> {t("Demo wallet", "กระเป๋าเงินทดลอง")}</p>
          <p className="mt-1 text-[23px] font-medium tracking-tight sm:text-[28px]"><Money amount={s.wallet} /></p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setWalletAction("deposit")}
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-ink px-3 text-[12px] font-medium text-white hover:bg-black"
            >
              <Plus className="size-3.5" /> {t("Top up", "เติมเงิน")}
            </button>
            <button
              type="button"
              onClick={() => setWalletAction("withdraw")}
              disabled={!s.wallet}
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-white px-3 text-[12px] font-medium ring-1 ring-line hover:bg-canvas disabled:opacity-40"
            >
              <ArrowUpRight className="size-3.5" /> {t("Withdraw", "ถอนเงิน")}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <DemoTimeline s={s} now={now} locale={locale} email={email} />
        <PerformanceChart s={s} now={now} locale={locale} />
      </div>

      {/* holdings */}
      <section id="holdings" className="mt-12 scroll-mt-24">
        <h2 className="text-[22px] font-medium tracking-tight">{t("Holdings", "ทรัพย์ที่ลงทุน")}</h2>
        {s.holdings.length === 0 ? (
          <div className="mt-5 rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-line">
            <p className="text-[17px] font-medium">{t("You don't own any properties yet", "ยังไม่มีทรัพย์ที่ลงทุน")}</p>
            <p className="mt-1 text-[13px] text-muted">{t(`Start with as little as ${usd(10_000)} and earn rent every month.`, "เริ่มทดลองลงทุนได้ตั้งแต่ ฿10,000")}</p>
            <Link href="/properties" className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-white hover:bg-black">
              {t("Browse properties", "ดูทรัพย์ที่เปิดให้ลงทุน")} <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* allocation */}
            <div className="mt-5 flex h-2.5 overflow-hidden rounded-full" aria-hidden>
              {s.holdings.map((h, i) => (
                <span key={h.propertyId} style={{ flexGrow: Math.round(h.amount), background: PALETTE[i % PALETTE.length] }} />
              ))}
            </div>
            <ul className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0">
              {s.holdings.map((h, i) => {
                const p = getProperty(h.propertyId);
                if (!p) return null;
                const value = holdingValue(h, now);
                const growth = ((value - h.amount) / h.amount) * 100;
                return (
                  <li key={p.id} className="grid w-[85%] shrink-0 snap-start items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-line sm:w-auto sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)_auto]">
                    <Link href={`/properties/${p.id}`} className="flex min-w-0 items-center gap-3 hover:underline">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                        <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
                      </span>
                      <span>
                        <span className="flex items-center gap-1.5 text-[14px] font-semibold">
                          <span className="size-2 shrink-0 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                          {p.title}
                        </span>
                        <span className="block text-[11px] text-muted">{t(p.location, AREA_LABELS_TH[p.area] ?? p.area)}</span>
                      </span>
                    </Link>
                    <dl className="grid grid-cols-2 gap-3 border-y border-line py-3 text-[13px] sm:grid-cols-4 lg:border-0 lg:py-0">
                      <div>
                        <dt className="text-[11px] text-muted">{t("Invested", "เงินลงทุน")}</dt>
                        <dd className="font-medium">{money(h.amount)}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">{t("Current value", "มูลค่าปัจจุบัน")}</dt>
                        <dd className="font-medium">
                          {money(value)} <span className="whitespace-nowrap text-[11px] text-gain">+{growth.toFixed(2)}%</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">{t("Monthly income", "รายได้ต่อเดือน")}</dt>
                        <dd className="font-medium text-gain">{money(monthlyIncome(h.amount, p))}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">{t("Since", "เริ่มลงทุน")}</dt>
                        <dd>{formatDate(h.since, locale)}</dd>
                      </div>
                    </dl>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => openInvest(p.id)} className="min-h-10 flex-1 rounded-full bg-ink px-4 text-[12px] font-medium text-white hover:bg-black lg:flex-none">
                        {t("Invest more", "ลงทุนเพิ่ม")}
                      </button>
                      <button onClick={() => setSellingId(h.propertyId)} className="min-h-10 flex-1 rounded-full px-4 text-[12px] font-medium ring-1 ring-line hover:bg-canvas lg:flex-none">
                        {t("Sell", "ขาย")}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {s.orders.length > 0 && (
          <div className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15px] font-semibold">
                {t("Open secondary market orders", "คำสั่งตั้งขายในตลาดรองที่รอจับคู่")} ({s.orders.length})
              </h3>
              <span className="text-[11px] text-muted">{t("Waiting for buyer match", "รอผู้ซื้อจับคู่ราคา")}</span>
            </div>
            <ul className="mt-3 divide-y divide-line">
              {s.orders.map((order) => {
                const p = getProperty(order.propertyId);
                if (!p) return null;
                return (
                  <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-[13px] font-semibold">{p.title}</p>
                      <p className="text-[11px] text-muted">
                        {t("Principal", "เงินต้น")}: <Money amount={order.principal} /> · {t("Ask", "ราคาตั้งขาย")}:{" "}
                        <span className="font-semibold text-ink"><Money amount={order.askPrice} /></span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const filled = actions.fillSellOrder(order.id, email);
                          if (filled) toast(t(`Buyer matched! ${money(filled)} added to wallet`, `จับคู่ผู้ซื้อสำเร็จ! รับเงิน ${money(filled)} เข้ากระเป๋าแล้ว`));
                        }}
                        className="min-h-9 rounded-full bg-gain px-3.5 text-[12px] font-medium text-white hover:brightness-95"
                      >
                        {t("Simulate buyer match", "จำลองผู้ซื้อจับคู่")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          actions.cancelSellOrder(order.id, email);
                          toast(t("Order cancelled, shares returned", "ยกเลิกคำสั่งขายและคืนสัดส่วนแล้ว"), "info");
                        }}
                        className="min-h-9 rounded-full px-3 text-[12px] font-medium ring-1 ring-line hover:bg-canvas"
                      >
                        {t("Cancel", "ยกเลิก")}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      <SavedSection />

      <PortfolioActivity transactions={s.txns} locale={locale} />

      {saleHolding && <SellDialog h={saleHolding} now={now} email={email} onClose={() => setSellingId(null)} />}
      {walletAction && (
        <WalletDialog kind={walletAction} email={email} onClose={() => setWalletAction(null)} />
      )}
    </div>
  );
}
