"use client";

import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Building2, CheckCircle2, Loader2, QrCode, Wallet } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { actions, DemoError, useStore } from "@/lib/store";
import { cn, formatCurrency, THB_PER_USD } from "@/lib/utils";
import { useUi } from "./app-provider";
import { Field, inputCls, Modal } from "./modal";
import { Money } from "./money";

const BANKS = [
  { id: "kbank", en: "Kasikornbank (KBank)", th: "ธนาคารกสิกรไทย (KBank)", acct: "xxx-x-x8421-x" },
  { id: "scb", en: "Siam Commercial Bank (SCB)", th: "ธนาคารไทยพาณิชย์ (SCB)", acct: "xxx-x-x3109-x" },
  { id: "bbl", en: "Bangkok Bank (BBL)", th: "ธนาคารกรุงเทพ (BBL)", acct: "xxx-x-x5520-x" },
  { id: "bay", en: "Bank of Ayudhya (Krungsri)", th: "ธนาคารกรุงศรีอยุธยา (Krungsri)", acct: "xxx-x-x1947-x" },
] as const;

/** Crisp deterministic SVG QR visual that updates slightly with the deposit amount. */
function PromptPayQr({ amount }: { amount: number }) {
  const cells = useMemo(() => {
    const size = 21;
    const seed = (amount || 10000) * 2654435761;
    const out: [number, number][] = [];
    const inFinder = (r: number, c: number) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (inFinder(r, c)) continue;
        if (r === 7 || c === 7) continue;
        const hash = Math.abs((seed ^ (r * 73856093) ^ (c * 19349663)) % 100);
        if (hash < 46) out.push([c, r]);
      }
    }
    return out;
  }, [amount]);

  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x},${y})`}>
      <rect width="7" height="7" rx="1.2" fill="#121212" />
      <rect x="1" y="1" width="5" height="5" rx="0.6" fill="#ffffff" />
      <rect x="2" y="2" width="3" height="3" rx="0.4" fill="#121212" />
    </g>
  );

  return (
    <svg viewBox="0 0 21 21" className="size-36 shrink-0" role="img" aria-label="Demo PromptPay QR code">
      <rect width="21" height="21" fill="#ffffff" />
      {finder(0, 0)}
      {finder(14, 0)}
      {finder(0, 14)}
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="0.92" height="0.92" rx="0.18" fill="#121212" />
      ))}
    </svg>
  );
}

export function WalletDialog({ kind, email, onClose }: { kind: "deposit" | "withdraw"; email: string; onClose: () => void }) {
  const { wallet } = useStore();
  const { t, money, isTh } = useLang();
  const { toast } = useUi();
  const withdrawing = kind === "withdraw";
  // Amounts are kept in baht. In English the field takes whole dollars (multiples of ฿35);
  // PromptPay still moves baht, which the QR card shows alongside.
  const rate = isTh ? 1 : THB_PER_USD;
  const [amount, setAmount] = useState(() =>
    withdrawing ? Math.min(isTh ? 10_000 : 300 * THB_PER_USD, wallet) : isTh ? 100_000 : 3_000 * THB_PER_USD,
  );
  const [bankId, setBankId] = useState<(typeof BANKS)[number]["id"]>("kbank");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<DemoError | null>(null);

  const after = withdrawing ? wallet - amount : wallet + amount;
  const valid = Number.isSafeInteger(amount) && amount > 0 && Number.isSafeInteger(after);
  const problem = !valid
    ? t("Enter a whole number of dollars greater than zero within the available limit.", "กรุณากรอกจำนวนเต็มมากกว่า 0 บาทภายในวงเงิน")
    : after < 0
      ? t("The amount exceeds your wallet balance.", "จำนวนเงินเกินยอดคงเหลือในกระเป๋า")
      : null;

  const title = withdrawing
    ? t("Withdraw to bank account", "ถอนเงินเข้าบัญชีธนาคาร")
    : t("Top up via PromptPay QR", "เติมเงินผ่าน PromptPay QR");

  const presets = (
    isTh
      ? withdrawing ? [1_000, 5_000, 10_000] : [25_000, 50_000, 100_000, 250_000]
      : (withdrawing ? [50, 100, 300] : [500, 1_000, 3_000, 7_500]).map((dollars) => dollars * rate)
  ).filter((value) => !withdrawing || value < wallet);
  if (withdrawing && wallet > 0) presets.push(wallet);

  const selectedBank = BANKS.find((b) => b.id === bankId) ?? BANKS[0];
  const refCode = `PVL-${String(amount || 0).slice(0, 4).padStart(4, "0")}`;

  const updateAmount = (next: number) => {
    setAmount(next);
    setError(null);
  };

  return (
    <Modal open onClose={onClose} label={title} className="sm:max-w-[460px]">
      <span className="grid size-10 place-items-center rounded-full bg-cream">
        {withdrawing ? <Wallet className="size-5 text-accent" /> : <QrCode className="size-5 text-accent" />}
      </span>
      <h2 className="mt-3 pr-8 text-[24px] font-medium tracking-tight">{title}</h2>
      <p className="mt-1 text-[13px] text-muted">
        {withdrawing
          ? t("Demo withdrawal — settles instantly to your linked account.", "การถอนเงินจำลอง — บันทึกรายการเข้าบัญชีที่ผูกไว้ทันที")
          : t("Scan with any Thai banking app or confirm below to credit demo funds.", "สแกนด้วยแอปธนาคารไทย หรือกดยืนยันด้านล่างเพื่อเติมเงินทดลองทันที")}
      </p>

      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (problem || busy) return;
          setBusy(true);
          setTimeout(() => {
            try {
              actions[kind](amount, email);
              onClose();
              toast(
                withdrawing
                  ? t(`Withdrew ${money(amount)} to ${selectedBank.en}`, `ถอนเงิน ${money(amount)} เข้า${selectedBank.th}แล้ว`)
                  : t(`PromptPay deposit of ${money(amount)} confirmed`, `ยืนยันเติมเงิน PromptPay ${money(amount)} เรียบร้อยแล้ว`),
              );
            } catch (cause) {
              setBusy(false);
              if (cause instanceof DemoError) setError(cause);
              else throw cause;
            }
          }, 420);
        }}
      >
        <Field
          label={t("Amount in US dollars (USD)", "จำนวนเงิน (บาท)")}
          error={(submitted ? problem : null) ?? (error ? t(error.message, error.thai) : null)}
        >
          <input
            className={inputCls}
            type="text"
            inputMode="numeric"
            value={amount ? String(Math.round(amount / rate)) : ""}
            onChange={(event) => {
              const value = event.target.value.replace(/[,\s]/g, "");
              if (!/^\d*$/.test(value)) return;
              const next = Number(value) * rate;
              // Typing the rounded full balance in dollars withdraws the exact balance.
              updateAmount(withdrawing && next > wallet && Math.round(wallet / rate) === Number(value) ? wallet : next);
            }}
          />
        </Field>

        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === amount}
              onClick={() => updateAmount(value)}
              className={cn(
                "min-h-9 rounded-full px-3 text-[12px] font-medium ring-1 transition-colors",
                value === amount ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:bg-canvas",
              )}
            >
              {withdrawing && value === wallet ? t("Full balance", "เต็มยอด") : money(value)}
            </button>
          ))}
        </div>

        {/* PromptPay QR card for Deposit */}
        {!withdrawing && valid && (
          <div className="mt-5 overflow-hidden rounded-2xl bg-white ring-1 ring-line">
            <div className="flex items-center justify-between bg-[#113566] px-4 py-2 text-white">
              <span className="text-[11px] font-semibold tracking-wider uppercase">Thai QR Payment · PromptPay</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium">Demo</span>
            </div>
            <div className="flex flex-col items-center gap-4 p-4 sm:flex-row">
              <div className="rounded-xl bg-white p-2 ring-1 ring-line">
                <PromptPayQr amount={amount} />
              </div>
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="text-[11px] text-muted">{t("Recipient", "ผู้รับเงิน")}</p>
                <p className="text-[13px] font-semibold">Pavilion Escrow Trust Co., Ltd.</p>
                <p className="mt-2 text-[11px] text-muted">{t("Amount due", "ยอดโอน")}</p>
                <p className="text-[20px] font-semibold text-gain">{money(amount)}</p>
                {!isTh && <p className="text-[11px] text-muted">{formatCurrency(amount, "THB")} by PromptPay</p>}
                <p className="mt-1.5 flex items-center justify-center gap-1 text-[11px] text-muted sm:justify-start">
                  <CheckCircle2 className="size-3.5 text-gain" /> Ref: {refCode}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Thai bank selector for Withdrawal */}
        {withdrawing && (
          <div className="mt-5">
            <label className="block">
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink/80">
                <Building2 className="size-3.5 text-muted" /> {t("Destination bank account", "บัญชีธนาคารปลายทาง")}
              </span>
              <select
                value={bankId}
                onChange={(e) => setBankId(e.target.value as (typeof BANKS)[number]["id"])}
                className={cn(inputCls, "mt-1.5 cursor-pointer")}
              >
                {BANKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {t(b.en, b.th)} · {b.acct}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        <dl className="mt-5 divide-y divide-line rounded-2xl bg-canvas px-4 text-[13px]">
          <div className="flex justify-between gap-3 py-3">
            <dt className="text-muted">{t("Current balance", "ยอดคงเหลือปัจจุบัน")}</dt>
            <dd className="font-medium"><Money amount={wallet} /></dd>
          </div>
          <div className="flex justify-between gap-3 py-3">
            <dt className="text-muted">{t("Balance after transaction", "ยอดหลังทำรายการ")}</dt>
            <dd className="font-semibold">{problem ? "—" : <Money amount={after} />}</dd>
          </div>
        </dl>

        <button
          type="submit"
          disabled={busy}
          className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-[14px] font-medium text-white hover:bg-black disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : withdrawing ? (
            <ArrowUpRight className="size-4" />
          ) : (
            <ArrowDownLeft className="size-4" />
          )}
          {busy
            ? t("Verifying...", "กำลังตรวจสอบรายการ...")
            : withdrawing
              ? t("Confirm withdrawal", "ยืนยันการถอนเงิน")
              : t("Confirm PromptPay transfer", "ยืนยันการโอน PromptPay")}
        </button>
      </form>
    </Modal>
  );
}
