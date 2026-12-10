"use client";

import { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { actions, useStore, type RiskLevel } from "@/lib/store";
import { cn, usd } from "@/lib/utils";
import { useUi } from "./app-provider";
import { Field, inputCls, Modal } from "./modal";

const RISK_LEVELS: { id: RiskLevel; en: string; th: string; limitEn: string; limitTh: string }[] = [
  {
    id: "Moderate",
    en: "Moderate",
    th: "เสี่ยงปานกลาง (Moderate)",
    limitEn: `Up to ${usd(500_000)} per property`,
    limitTh: "ลงทุนสูงสุด ฿500,000 ต่อทรัพย์",
  },
  {
    id: "Balanced",
    en: "Balanced",
    th: "สมดุล (Balanced)",
    limitEn: `Up to ${usd(2_000_000)} per property`,
    limitTh: "ลงทุนสูงสุด ฿2,000,000 ต่อทรัพย์",
  },
  {
    id: "Growth",
    en: "Growth",
    th: "เน้นเติบโต (Growth)",
    limitEn: "No demo cap (Accredited)",
    limitTh: "ไม่จำกัดเพดานในโหมดตัวอย่าง",
  },
];

export function KycDialog({ onClose }: { onClose: () => void }) {
  const { kyc } = useStore();
  const { t } = useLang();
  const { toast } = useUi();
  const [risk, setRisk] = useState<RiskLevel>(kyc.riskLevel);
  const [idLast4, setIdLast4] = useState(kyc.idLast4 || "4821");

  return (
    <Modal open onClose={onClose} label={t("Identity & Risk Profile", "ยืนยันตัวตนและระดับความเสี่ยง")} className="sm:max-w-[460px]">
      <div className="flex items-center gap-2">
        <span className="grid size-10 place-items-center rounded-full bg-gain/10 text-gain">
          <ShieldCheck className="size-5" />
        </span>
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
            {t("SEC Compliance · Demo", "เกณฑ์ ก.ล.ต. · ตัวอย่าง")}
          </p>
          <h2 className="text-[20px] font-medium tracking-tight">
            {t("e-KYC & Risk Suitability", "ยืนยันตัวตน (e-KYC) และประเมินความเสี่ยง")}
          </h2>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-canvas p-4">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium">{t("Thai National ID / NDID", "บัตรประชาชนไทย / NDID")}</span>
          {kyc.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-gain/10 px-2.5 py-0.5 text-[11px] font-semibold text-gain">
              <CheckCircle2 className="size-3.5" /> {t("Verified", "ยืนยันแล้ว")}
            </span>
          ) : (
            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
              {t("Pending demo check", "รอยืนยันตัวอย่าง")}
            </span>
          )}
        </div>
        <div className="mt-3">
          <Field label={t("National ID (last 4 digits, demo)", "เลขท้ายบัตรประชาชน 4 หลัก (ตัวอย่าง)")}>
            <input
              className={inputCls}
              maxLength={4}
              inputMode="numeric"
              value={idLast4}
              onChange={(e) => setIdLast4(e.target.value.replace(/\D/g, ""))}
              placeholder="4821"
            />
          </Field>
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className="text-[13px] font-semibold">
          {t("Investor suitability level", "ระดับความเสี่ยงที่รับได้ (Suitability Test)")}
        </legend>
        <div className="mt-2.5 space-y-2">
          {RISK_LEVELS.map((item) => {
            const active = risk === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setRisk(item.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left ring-1 transition-colors",
                  active ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:bg-canvas",
                )}
              >
                <span>
                  <span className="block text-[13px] font-semibold">{t(item.en, item.th)}</span>
                  <span className={cn("block text-[11px]", active ? "text-white/70" : "text-muted")}>
                    {t(item.limitEn, item.limitTh)}
                  </span>
                </span>
                {active && <CheckCircle2 className="size-4 shrink-0 text-[#6ee38a]" />}
              </button>
            );
          })}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={() => {
          actions.updateKyc(risk, idLast4);
          onClose();
          toast(t("KYC verified & suitability saved", "ยืนยันตัวตนและบันทึกผลประเมินความเสี่ยงแล้ว"));
        }}
        className="mt-5 min-h-11 w-full rounded-full bg-ink px-4 text-[13px] font-medium text-white hover:bg-black"
      >
        {kyc.verified
          ? t("Update KYC & risk profile", "อัปเดตข้อมูล KYC และความเสี่ยง")
          : t("Verify identity now (Demo)", "ยืนยันตัวตนทันที (เดโม)")}
      </button>
    </Modal>
  );
}
