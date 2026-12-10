"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { AREA_LABELS_TH, AREAS, properties, PROPERTY_TYPE_LABELS_TH, type Property, type PropertyType } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { THB_PER_USD } from "@/lib/utils";
import { LocalizedText } from "./localized-text";

type Criteria = { type?: PropertyType; beds?: number; maxPrice?: number; minYield?: number; area?: string };

/**
 * Tiny rule-based parser (EN + TH): good enough for a demo, swap for an LLM call later.
 * Prices without a currency sign are read in `currency` (dollars in English, baht in Thai).
 */
export function parse(q: string, currency: "THB" | "USD" = "THB"): Criteria {
  const s = q.toLowerCase();
  const c: Criteria = {};
  if (/teak|บ้านไม้สัก|ไม้สัก/.test(s)) c.type = "Teak House";
  else if (/villa|วิลล่า/.test(s)) c.type = "Villa";
  else if (/condo|apartment|flat|คอนโด/.test(s)) c.type = "Condo";
  else if (/house|home|townhouse|บ้าน|ทาวน์โฮม/.test(s)) c.type = "House";
  const beds = s.match(/(\d+)\s*-?\s*(?:bed|br|bedroom|ห้องนอน)/);
  if (beds) c.beds = +beds[1];
  const price = s.match(/(?:under|below|<|max|up to|ไม่เกิน|ต่ำกว่า)\s*(฿|\$)?\s*(\d[\d,]*(?:\.\d+)?)\s*(m\b|k\b|ล้าน|แสน|บาท)?/);
  if (price) {
    const [, sign, digits, unit] = price;
    const amount = Number(digits.replaceAll(",", ""));
    const inBaht = sign === "฿" || (sign !== "$" && (currency === "THB" || ["ล้าน", "แสน", "บาท"].includes(unit)));
    let value: number;
    if (unit === "m" || unit === "ล้าน") value = amount * 1e6;
    else if (unit === "k") value = amount * 1e3;
    else if (unit === "แสน") value = amount * 1e5;
    else value = sign || unit === "บาท" || amount >= 1_000 ? amount : amount * 1e6;
    c.maxPrice = inBaht ? value : value * THB_PER_USD;
  }
  const yld = s.match(/(\d+(?:\.\d+)?)\s*%/);
  if (yld) c.minYield = +yld[1];
  const area =
    AREAS.find((area) => new RegExp(`\\b${area.toLowerCase()}\\b`).test(s)) ??
    AREAS.find((area) => AREA_LABELS_TH[area] && s.includes(AREA_LABELS_TH[area]));
  if (area) c.area = area;
  return c;
}

function score(p: Property, c: Criteria) {
  const parts: number[] = [];
  if (c.type) parts.push(p.type === c.type ? 1 : 0.2);
  if (c.beds) parts.push(p.beds >= c.beds ? 1 : Math.max(0, 1 - (c.beds - p.beds) * 0.4));
  if (c.maxPrice) parts.push(p.price <= c.maxPrice ? 1 : Math.max(0, 1 - (p.price - c.maxPrice) / c.maxPrice));
  if (c.minYield) parts.push(p.yield >= c.minYield ? 1 : Math.max(0, 1 - (c.minYield - p.yield) / 2));
  if (c.area) parts.push(p.area === c.area ? 1 : 0.3);
  const avg = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0.6;
  // small yield bonus so ties are broken by return
  return Math.min(99, Math.round(58 + avg * 36 + p.yield * 0.6));
}

function chips(c: Criteria, money: (thb: number, options?: { short?: boolean }) => string, isTh: boolean) {
  const out: string[] = [];
  if (c.type) out.push(isTh ? PROPERTY_TYPE_LABELS_TH[c.type] : c.type);
  if (c.beds) out.push(isTh ? `${c.beds}+ ห้องนอน` : `${c.beds}+ beds`);
  if (c.maxPrice) out.push(`≤ ${money(c.maxPrice, { short: true })}`);
  if (c.minYield) out.push(isTh ? `ผลตอบแทน ${c.minYield}%+` : `${c.minYield}%+ yield`);
  if (c.area) out.push(isTh ? AREA_LABELS_TH[c.area] ?? c.area : c.area);
  return out;
}

export function SmartMatch() {
  const { t, money, isTh } = useLang();
  const [q, setQ] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsId = useId();
  const examples = [
    t("Condo under $450K", "คอนโด ไม่เกิน 15 ล้าน"),
    t("Villa with 7% yield", "วิลล่าผลตอบแทน 7%"),
    t("House in Ari", "บ้านอารีย์"),
  ];
  const query = q.trim().toLowerCase();
  const suggestions = examples.filter((example) => {
    const text = example.toLowerCase();
    return text !== query && text.includes(query);
  });
  const showSuggestions = suggestionsOpen && suggestions.length > 0;
  const criteria = useMemo(() => parse(q, isTh ? "THB" : "USD"), [q, isTh]);
  const tags = chips(criteria, money, isTh);
  const hasCriteria = tags.length > 0;
  const matches = useMemo(
    () =>
      properties
        .map((p) => ({ p, match: score(p, criteria) }))
        .sort((a, b) => b.match - a.match)
        .slice(0, 3),
    [criteria],
  );

  const closeSuggestions = () => {
    inputRef.current?.focus();
    setSuggestionsOpen(false);
  };

  return (
    <div className="relative mt-7 rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10">
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setSuggestionsOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !showSuggestions) return;
          event.stopPropagation();
          closeSuggestions();
        }}
      >
        <label className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-[12px] text-ink focus-within:ring-2 focus-within:ring-accent">
          <Sparkles aria-hidden className="size-3.5 shrink-0 text-accent" />
          <input
            ref={inputRef}
            value={q}
            autoComplete="off"
            onFocus={() => setSuggestionsOpen(true)}
            onClick={() => setSuggestionsOpen(true)}
            onChange={(event) => {
              setQ(event.target.value);
              setSuggestionsOpen(true);
            }}
            aria-controls={showSuggestions ? suggestionsId : undefined}
            aria-label={t("Describe the property you're looking for", "ระบุทรัพย์ที่คุณกำลังมองหา")}
            placeholder={`${t("e.g.", "เช่น")} ${examples[0]}`}
            className="h-7 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          />
        </label>
        {showSuggestions && (
          <ul id={suggestionsId} aria-label={t("Search suggestions", "คำค้นแนะนำ")} className="absolute inset-x-0 top-full z-10 mt-2 rounded-xl bg-white p-1 text-ink shadow-lg ring-1 ring-line">
            {suggestions.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  onClick={() => {
                    setQ(example);
                    closeSuggestions();
                  }}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-[12px] hover:bg-canvas focus-visible:bg-canvas"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {hasCriteria ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-medium text-white">
              {tag}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[11px] font-medium text-white/70"><LocalizedText en="Suggested properties" th="ทรัพย์แนะนำ" /></p>
      )}
      <ul className="mt-2 space-y-2">
        {matches.map(({ p, match }, i) => (
          <li key={p.id} style={{ animation: `fadeIn .4s ease ${i * 0.08}s both` }}>
            <Link
              href={`/properties/${p.id}`}
              className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-2 transition-colors hover:bg-white/10"
            >
              <Image src={p.images[0]} alt="" width={44} height={44} className="size-11 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{p.title}</p>
                <p className="truncate text-[11px] text-white/50">
                  {t(
                    `${p.type} · ${p.beds} bed · ${money(p.price, { short: true })} · ${p.yield}% yield`,
                    `${PROPERTY_TYPE_LABELS_TH[p.type]} · ${p.beds} นอน · ${money(p.price, { short: true })} · ${p.yield}%`,
                  )}
                </p>
              </div>
              {hasCriteria && (
                <div className="w-16 text-right">
                  <p className="text-[12px] font-semibold text-accent">{match}%</p>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${match}%` }} />
                  </div>
                </div>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={query ? { pathname: "/properties", query: { q: q.trim() } } : "/properties"}
        className="mt-3 flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-medium text-white/80 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-white"
      >
        {query
          ? t("View matching listings", "ดูทรัพย์ที่ตรงกับคำค้น")
          : t("Browse all properties", "ดูรายการทรัพย์ทั้งหมด")}
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}
