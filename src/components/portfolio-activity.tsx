"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Building2, Download, PiggyBank, Plus } from "lucide-react";
import { getProperty } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import type { Txn, TxnType } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";

const TXN: Record<TxnType, { label: [string, string]; sign: 1 | -1; icon: typeof Plus; tone: string }> = {
  deposit: { label: ["Top-up", "เติมเงิน"], sign: 1, icon: Plus, tone: "bg-canvas text-ink" },
  invest: { label: ["Investment", "ลงทุน"], sign: -1, icon: Building2, tone: "bg-ink text-white" },
  sell: { label: ["Share sale", "ขายสัดส่วน"], sign: 1, icon: ArrowDownLeft, tone: "bg-accent/10 text-accent" },
  payout: { label: ["Rental payout", "รับรายได้ค่าเช่า"], sign: 1, icon: PiggyBank, tone: "bg-gain/10 text-gain" },
  withdraw: { label: ["Withdrawal", "ถอนเงิน"], sign: -1, icon: ArrowUpRight, tone: "bg-canvas text-ink" },
};

const PAGE_SIZE = 10;

export function PortfolioActivity({ transactions, locale }: { transactions: Txn[]; locale: string }) {
  const { t, money } = useLang();
  const [filter, setFilter] = useState<TxnType | "all">("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const matching = transactions.filter((item) => filter === "all" || item.type === filter);

  const download = () => {
    const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const headings = [t("Date (UTC)", "วันที่ (UTC)"), t("Type", "ประเภทรายการ"), t("Property", "ทรัพย์"), t("Amount (THB)", "จำนวนเงิน (บาท)")];
    const rows = matching.map((txn) => {
      const meta = TXN[txn.type];
      const property = txn.propertyId ? getProperty(txn.propertyId) : null;
      return [txn.date, t(...meta.label), property?.title ?? ""].map(quote).concat(String(meta.sign * txn.amount)).join(",");
    });
    const csv = [headings.map(quote).join(","), ...rows].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "pavilion-demo-activity.csv";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1_000);
  };

  return (
    <section id="activity" className="mt-14 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[22px] font-medium tracking-tight">{t("Activity", "ประวัติรายการ")}</h2>
        <button
          type="button"
          onClick={download}
          disabled={!matching.length}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-medium ring-1 ring-line hover:bg-canvas disabled:opacity-40"
        >
          <Download className="size-4" /> {t("Download CSV", "ดาวน์โหลด CSV")}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t("Filter transactions", "กรองประวัติรายการ")}>
        {(["all", "deposit", "invest", "payout", "sell", "withdraw"] as const).map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={filter === type}
            onClick={() => {
              setFilter(type);
              setLimit(PAGE_SIZE);
            }}
            className={cn("min-h-10 rounded-full px-3.5 text-[12px] font-medium ring-1",
              filter === type ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:bg-canvas")}
          >
            {type === "all" ? t("All", "ทั้งหมด") : t(...TXN[type].label)}
          </button>
        ))}
      </div>

      <ul className="mt-4 divide-y divide-line rounded-3xl bg-white ring-1 ring-line">
        {matching.slice(0, limit).map((txn) => {
          const meta = TXN[txn.type];
          const property = txn.propertyId ? getProperty(txn.propertyId) : null;
          return (
            <li key={txn.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", meta.tone)}>
                <meta.icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">{t(...meta.label)}</p>
                <p className="text-[11px] text-muted">
                  {property ? `${property.title} · ` : ""}
                  {formatDate(txn.date, locale)}
                </p>
              </div>
              <span className={cn("shrink-0 text-[13px] font-semibold", meta.sign > 0 ? "text-gain" : "text-ink")}>
                {meta.sign > 0 ? "+" : "−"}{money(txn.amount)}
              </span>
            </li>
          );
        })}
        {!matching.length && (
          <li className="px-5 py-8 text-center text-[13px] text-muted">{t("No matching transactions yet.", "ยังไม่มีรายการประเภทนี้")}</li>
        )}
      </ul>

      {matching.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((count) => count + PAGE_SIZE)}
          className="mt-4 min-h-10 rounded-full bg-white px-4 text-[13px] font-medium ring-1 ring-line hover:bg-canvas"
        >
          {t("Show more transactions", "ดูรายการเพิ่มเติม")}
        </button>
      )}
    </section>
  );
}
