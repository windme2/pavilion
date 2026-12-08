"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { inputCls } from "./modal";

export function ShareLink({ href, label }: { href: string; label: string }) {
  const { t } = useLang();
  const [result, setResult] = useState<{ href: string; url: string; copied: boolean } | null>(null);
  const current = result?.href === href ? result : null;

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={async () => {
          const url = new URL(href, window.location.origin).href;
          try {
            await navigator.clipboard.writeText(url);
            setResult({ href, url, copied: true });
          } catch {
            setResult({ href, url, copied: false });
          }
        }}
        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-medium text-ink ring-1 ring-line hover:bg-canvas whitespace-nowrap"
      >
        <Link2 className="size-4" /> {label}
      </button>
      <p role="status" className="text-[12px] text-muted empty:hidden mt-2">
        {current && (current.copied ? t("Link copied.", "คัดลอกลิงก์แล้ว") : t("Select and copy this link.", "เลือกแล้วคัดลอกลิงก์นี้"))}
      </p>
      {current && !current.copied && (
        <input
          readOnly
          aria-label={t("Share link", "ลิงก์สำหรับแชร์")}
          className={`${inputCls} mt-2`}
          value={current.url}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
