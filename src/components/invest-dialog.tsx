"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Wallet } from "lucide-react";
import { getProperty } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { actions, DemoError, live, monthlyIncome, useStore } from "@/lib/store";
import { cn, THB_PER_USD } from "@/lib/utils";
import { Modal } from "./modal";

type Step = "amount" | "review" | "done";

export function InvestDialog({ propertyId, initialAmount, onClose }: { propertyId: string; initialAmount?: number; onClose: () => void }) {
  const p = getProperty(propertyId)!;
  const s = useStore();
  const l = live(p, s);
  const { t, money, isTh } = useLang();
  // Amounts are kept in baht. In English the field takes whole dollars, so every
  // amount is a multiple of the exchange rate and the minimum rounds up to a dollar.
  const rate = isTh ? 1 : THB_PER_USD;
  const toStep = (thb: number, round: (n: number) => number) => round(thb / rate) * rate;
  const minAmount = toStep(p.minInvest, Math.ceil);
  const [step, setStep] = useState<Step>("amount");
  const [amount, setAmount] = useState(() => (initialAmount ? Math.max(minAmount, toStep(initialAmount, Math.round)) : minAmount));
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<DemoError | Error | null>(null);
  const stageHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (step !== "amount") stageHeading.current?.focus();
  }, [step]);

  const max = toStep(Math.min(s.wallet, Math.floor(l.remaining)), Math.floor);
  const presets = isTh ? [minAmount, 50_000, 100_000, 250_000] : [minAmount, 1_500 * rate, 3_000 * rate, 7_500 * rate];
  const topUp = isTh ? 100_000 : 3_000 * rate;
  const shortfall = Number.isSafeInteger(amount) && amount <= l.remaining ? Math.max(0, amount - s.wallet) : 0;
  const monthly = monthlyIncome(amount, p);
  const futureValue = amount * (1 + p.appreciation / 100) ** p.holdYears + monthly * 12 * p.holdYears;

  const problem =
    (!Number.isSafeInteger(amount) || amount < p.minInvest)
      ? t(`Enter an amount of at least ${money(p.minInvest)}.`, `กรุณาระบุยอดลงทุนอย่างน้อย ${money(p.minInvest)}`)
      : amount > l.remaining
        ? t(`Only ${money(l.remaining)} left to fund.`, `เหลือยอดระดมทุนอีก ${money(l.remaining)}`)
        : amount > s.wallet
          ? t("Your wallet balance is too low.", "เงินในกระเป๋าไม่เพียงพอ")
          : null;

  const confirm = () => {
    if (!agree || problem) return;
    setError(null);
    try {
      actions.invest(p.id, amount);
      setStep("done");
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error());
    }
  };

  return (
    <Modal open onClose={onClose} label={t(`Invest in ${p.title}`, `ลงทุนใน ${p.title}`)} className="sm:max-w-[480px]">
      {step !== "done" && (
        <div className="flex items-center gap-3 pr-8">
          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
            <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-muted">{step === "amount" ? t("Amount", "จำนวนเงิน") : t("Review", "ตรวจสอบรายการ")}</p>
            <h2 ref={stageHeading} tabIndex={-1} className="text-[17px] font-semibold tracking-tight">{p.title}</h2>
          </div>
        </div>
      )}

      {step === "amount" && (
        <>
          <div className="mt-6 rounded-2xl bg-canvas p-4 focus-within:ring-2 focus-within:ring-ink">
            <label htmlFor="amount" className="text-[12px] text-muted">
              {t("Investment amount", "จำนวนเงินลงทุน")}
            </label>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-[28px] font-medium">{isTh ? "฿" : "$"}</span>
              <input
                id="amount"
                inputMode="numeric"
                value={amount ? Math.round(amount / rate).toLocaleString("en-US") : ""}
                onChange={(e) => setAmount((Number(e.target.value.replace(/[^\d]/g, "")) || 0) * rate)}
                placeholder="0"
                aria-invalid={!!problem}
                aria-describedby={problem ? "investment-amount-error" : undefined}
                className="w-full bg-transparent text-[32px] font-medium tracking-tight outline-none"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[...new Set(presets)].filter((value) => value >= minAmount && value <= max).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(v)}
                  aria-pressed={amount === v}
                  className={cn(
                    "min-h-9 rounded-full px-3 py-1 text-[12px] font-medium ring-1 transition-colors",
                    amount === v ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:ring-ink/30",
                  )}
                >
                  {money(v, { short: true })}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount(max)}
                disabled={max < minAmount}
                className="min-h-9 rounded-full bg-white px-3 py-1 text-[12px] font-medium ring-1 ring-line hover:ring-ink/30 disabled:opacity-40"
              >
                {t("Max", "สูงสุด")}
              </button>
            </div>
            {max > minAmount && <input
              type="range"
              aria-label={t("Adjust investment amount", "ปรับจำนวนเงินลงทุน")}
              min={minAmount}
              max={max}
              step={rate}
              value={Math.max(minAmount, Math.min(amount, max))}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-3 h-7 w-full accent-ink"
            />}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 rounded-xl px-1 text-[12px]">
            <span className="flex items-center gap-1.5 text-muted">
              <Wallet className="size-3.5" /> {t("Wallet balance", "ยอดเงินในกระเป๋า")} <span className="font-semibold text-ink">{money(s.wallet)}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                try {
                  actions.deposit(shortfall || topUp, s.user?.email);
                  setError(null);
                } catch (cause) {
                  setError(cause instanceof Error ? cause : new Error());
                }
              }}
              className="min-h-9 font-medium text-accent underline-offset-2 hover:underline"
            >
              {shortfall
                ? t(`+ Add ${money(shortfall)} to cover this amount`, `+ เติมเงินทดลอง ${money(shortfall)} ให้พอสำหรับรายการนี้`)
                : t(`+ Add ${money(topUp)} in demo funds`, `+ เติมเงินทดลอง ${money(topUp)}`)}
            </button>
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              [t("Monthly income", "รายได้ต่อเดือน"), money(monthly)],
              [t("Ownership", "สัดส่วนที่ถือ"), `${((amount / p.price) * 100).toFixed(3)}%`],
              [t(`Est. value in ${p.holdYears} yrs`, `มูลค่าคาดการณ์ใน ${p.holdYears} ปี`), money(futureValue, { short: true })],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0 rounded-xl px-1.5 py-3 ring-1 ring-line sm:px-2">
                <dt className="text-[10px] text-muted">{k}</dt>
                <dd className="mt-0.5 text-[15px] font-semibold tracking-tight">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[10px] text-muted">
            {t(`Estimate based on ${p.yield}% net yield and ${p.appreciation}% annual price growth. Returns may vary.`, `ประมาณจากผลตอบแทนสุทธิ ${p.yield}% และมูลค่าที่เพิ่มขึ้น ${p.appreciation}% ต่อปี ผลตอบแทนจริงอาจแตกต่าง`)}
          </p>

          {problem && <p id="investment-amount-error" aria-live="polite" className="mt-3 text-[12px] font-medium text-accent">{problem}</p>}
          {error && (
            <p role="alert" className="mt-3 text-[12px] font-medium text-accent">
              {error instanceof DemoError ? t(error.message, error.thai) : t("Please try again.", "กรุณาลองอีกครั้ง")}
            </p>
          )}

          <button
            disabled={!!problem}
            onClick={() => setStep("review")}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 text-[14px] font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("Continue", "ดำเนินการต่อ")} <ArrowRight className="size-4" />
          </button>
        </>
      )}

      {step === "review" && (
        <>
          <dl className="mt-6 divide-y divide-line rounded-2xl ring-1 ring-line">
            {[
              [t("Amount", "จำนวนเงิน"), money(amount)],
              [t("Paid from", "ชำระจาก"), t(`Demo wallet (${money(s.wallet)})`, `กระเป๋าเงินทดลอง (${money(s.wallet)})`)],
              [t("Platform fee", "ค่าธรรมเนียมแพลตฟอร์ม"), money(0)],
              [t("Est. monthly payout", "รายได้ต่อเดือนโดยประมาณ"), money(monthly)],
              [t("Recommended hold", "ระยะเวลาถือครองที่แนะนำ"), t(`${p.holdYears} years`, `${p.holdYears} ปี`)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-3 text-[13px]">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between px-4 py-3 text-[14px]">
              <dt className="font-semibold">{t("Total", "ยอดรวม")}</dt>
              <dd className="font-semibold">{money(amount)}</dd>
            </div>
          </dl>

          <label className="mt-4 flex items-start gap-2 text-[12px] text-muted">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-ink" />
            {t("I understand this is a simulated investment and the projected returns are illustrative.", "ฉันเข้าใจว่านี่คือการลงทุนจำลอง และตัวเลขผลตอบแทนเป็นเพียงตัวอย่าง")}
          </label>

          {(problem || error) && (
            <p role="alert" className="mt-3 text-[12px] font-medium text-accent">
              {problem ?? (error instanceof DemoError ? t(error.message, error.thai) : t("Please try again.", "กรุณาลองอีกครั้ง"))}
            </p>
          )}

          <div className="mt-5 flex gap-2">
            <button
              onClick={() => {
                setError(null);
                setStep("amount");
              }}
              className="flex items-center gap-1.5 rounded-full px-5 py-3 text-[13px] font-medium ring-1 ring-line hover:bg-canvas"
            >
              <ArrowLeft className="size-4" /> {t("Back", "ย้อนกลับ")}
            </button>
            <button
              disabled={!agree || !!problem}
              onClick={confirm}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink py-3 text-[14px] font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t("Confirm investment", "ยืนยันการลงทุน")}
            </button>
          </div>
        </>
      )}

      {step === "done" && (
        <div className="pt-4 text-center">
          <span className="mx-auto grid size-14 animate-[pop_.4s_cubic-bezier(.2,1.3,.4,1)] place-items-center rounded-full bg-gain text-white">
            <Check className="size-7" strokeWidth={2.5} />
          </span>
          <h2 ref={stageHeading} tabIndex={-1} className="mt-5 text-[24px] font-medium tracking-[-0.03em]">{t("Investment recorded", "บันทึกการลงทุนแล้ว")}</h2>
          <p className="mx-auto mt-2 max-w-[320px] text-[13px] leading-relaxed text-muted">
            {t(`You invested ${money(amount)} in ${p.title}. Estimated monthly income is ${money(monthly)}.`, `คุณทดลองลงทุน ${money(amount)} ใน ${p.title} รายได้ต่อเดือนโดยประมาณ ${money(monthly)}`)}
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button onClick={onClose} className="flex-1 rounded-full py-3 text-[13px] font-medium ring-1 ring-line hover:bg-canvas">
              {t("Keep browsing", "ดูทรัพย์ต่อ")}
            </button>
            <Link
              href="/portfolio"
              onClick={onClose}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink py-3 text-[13px] font-medium text-white hover:bg-black"
            >
              {t("View portfolio", "ดูพอร์ตของฉัน")} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </Modal>
  );
}
