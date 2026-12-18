"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { ChevronDown, Heart, Search, SlidersHorizontal, X } from "lucide-react";
import { AREA_LABELS_TH, AREAS, BUDGETS, properties, PROPERTY_TYPES, PROPERTY_TYPE_LABELS_TH, type Property, type PropertyType } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { live, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useUi } from "./app-provider";
import { ListingCard } from "./listing-card";
import { PropertyComparison } from "./property-comparison";
import { parse } from "./smart-match";

const SORTS = [
  { id: "recommended", label: "Recommended", thai: "แนะนำ" },
  { id: "yield", label: "Highest yield", thai: "ผลตอบแทนสูงสุด" },
  { id: "price-asc", label: "Price: low to high", thai: "ราคาต่ำไปสูง" },
  { id: "price-desc", label: "Price: high to low", thai: "ราคาสูงไปต่ำ" },
  { id: "funded", label: "Almost funded", thai: "ใกล้ครบยอดระดมทุน" },
  { id: "new", label: "Newest", thai: "ใหม่ล่าสุด" },
] as const;

function matchesQuery(p: Property, query: string, criteria: ReturnType<typeof parse>) {
  if ([p.title, p.location, p.type].some((value) => value.toLowerCase().includes(query))) return true;
  if (Object.keys(criteria).length === 0) return false;
  const c = criteria;
  return (
    (!c.type || p.type === c.type) &&
    (!c.beds || p.beds >= c.beds) &&
    (!c.maxPrice || p.price <= c.maxPrice) &&
    (!c.minYield || p.yield >= c.minYield) &&
    (!c.area || p.area === c.area)
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="relative min-w-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-11 w-full cursor-pointer appearance-none rounded-full bg-white pr-7 pl-3 text-base font-medium ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-[13px] md:w-auto",
          value ? "ring-ink" : "ring-line hover:ring-ink/30",
        )}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2" />
    </label>
  );
}

function readComparisonIds(value: string | null) {
  return [...new Set(value?.split(",") ?? [])]
    .filter((id) => properties.some((property) => property.id === id))
    .slice(0, 3);
}

export function Browse() {
  const pathname = usePathname();
  const params = useSearchParams();
  const s = useStore();
  const { t, isTh } = useLang();
  const filterId = useId();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const areaLabel = (area: string) => isTh ? AREA_LABELS_TH[area] ?? area : area;
  const typeLabel = (type: PropertyType) => isTh ? PROPERTY_TYPE_LABELS_TH[type] : type;
  const { toast } = useUi();
  const compareIds = readComparisonIds(params.get("compare"));
  const openSharedComparison = params.get("showCompare") === "1" && compareIds.length >= 2;

  const toggleCompare = (id: string) => {
    const current = readComparisonIds(new URLSearchParams(window.location.search).get("compare"));
    if (current.includes(id)) {
      const next = current.filter((value) => value !== id);
      update(next.length < 2 ? { compare: next.join(","), showCompare: "" } : { compare: next.join(",") });
    } else if (current.length < 3) {
      update({ compare: [...current, id].join(",") });
    } else {
      toast(t("Compare up to 3 properties at a time.", "เปรียบเทียบได้ครั้งละไม่เกิน 3 ทรัพย์"), "info");
    }
  };

  const q = params.get("q") ?? "";
  const area = params.get("area") ?? "";
  const type = PROPERTY_TYPES.find((item) => item === params.get("type")) ?? "";
  const budget = params.get("budget") ?? "";
  const minYield = params.get("yield") ?? "";
  const sort = params.get("sort") ?? "recommended";
  const savedOnly = params.get("saved") === "1";

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    window.history.replaceState(null, "", `${pathname}${next.size ? `?${next}` : ""}`);
  };

  const clearFilters = () => update({ q: "", area: "", type: "", budget: "", yield: "", sort: "", saved: "" });

  const list = useMemo(() => {
    const b = BUDGETS.find((x) => x.id === budget);
    const query = q.toLowerCase().trim();
    const criteria = parse(query, isTh ? "THB" : "USD");
    const out = properties.filter(
      (p) =>
        (!query || matchesQuery(p, query, criteria)) &&
        (!area || p.area === area) &&
        (!type || p.type === type) &&
        (!b || (p.price >= b.min && p.price < b.max)) &&
        (!minYield || p.yield >= +minYield) &&
        (!savedOnly || s.saved.includes(p.id)),
    );
    const by: Record<string, (a: Property, b: Property) => number> = {
      recommended: (a, b) => b.rating - a.rating || b.yield - a.yield,
      yield: (a, b) => b.yield - a.yield,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      funded: (a, b) => live(b, s).funded - live(a, s).funded,
      new: (a, b) => Number(!!b.isNew) - Number(!!a.isNew) || b.built - a.built,
    };
    return out.sort(by[sort] ?? by.recommended);
  }, [q, area, type, budget, minYield, sort, savedOnly, s, isTh]);

  const selectedFilters = [area, type, budget, minYield].filter(Boolean).length;
  const active = selectedFilters + Number(!!q) + Number(savedOnly);

  return (
    <>
      <div className="z-30 border-b border-line bg-canvas/90 backdrop-blur-xl md:sticky md:top-16">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          <form
            className="relative flex w-full min-w-0 gap-2 md:w-auto md:min-w-[175px] md:flex-1"
            onSubmit={(e) => {
              e.preventDefault();
              update({ q: new FormData(e.currentTarget).get("q")?.toString().trim() ?? "" });
            }}
          >
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
            <input
              key={q}
              name="q"
              defaultValue={q}
              type="search"
              enterKeyHint="search"
              aria-label={t("Search properties", "ค้นหาทรัพย์")}
              placeholder={t("Name, area or budget", "ชื่อทรัพย์ ทำเล หรืองบประมาณ")}
              className="h-11 min-w-0 flex-1 rounded-full bg-white pr-3 pl-10 text-base ring-1 ring-line outline-none focus:ring-ink/40 sm:text-[13px]"
            />
            <button type="submit" className="min-h-11 shrink-0 rounded-full bg-ink px-4 text-[13px] font-medium text-white hover:bg-black">
              {t("Search", "ค้นหา")}
            </button>
          </form>
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls={filterId}
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex min-h-11 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-medium ring-1 ring-line md:hidden"
          >
            <SlidersHorizontal className="size-4" /> {t("Filters", "ตัวกรอง")}{selectedFilters > 0 && ` (${selectedFilters})`}
          </button>
          <div id={filterId} className={cn("order-last w-full grid-cols-2 gap-2 md:contents", filtersOpen ? "grid" : "hidden")}>
            <Select label={t("Area", "ทำเล")} value={area} onChange={(value) => update({ area: value })} options={[["", t("All areas", "ทุกทำเล")], ...AREAS.map((item): [string, string] => [item, areaLabel(item)])]} />
            <Select label={t("Property type", "ประเภททรัพย์")} value={type} onChange={(value) => update({ type: value })} options={[["", t("All types", "ทุกประเภท")], ...PROPERTY_TYPES.map((item): [string, string] => [item, typeLabel(item)])]} />
            <Select label={t("Budget", "งบประมาณ")} value={budget} onChange={(value) => update({ budget: value })} options={[["", t("Any value", "ทุกราคา")], ...BUDGETS.map((item): [string, string] => [item.id, t(item.label, item.labelTh)])]} />
            <Select
              label={t("Minimum yield", "ผลตอบแทนขั้นต่ำ")}
              value={minYield}
              onChange={(value) => update({ yield: value })}
              options={[["", t("Any yield", "ทุกผลตอบแทน")], ["6.5", "6.5%+"], ["7", "7%+"], ["8", "8%+"]]}
            />
          </div>
          <button
            onClick={() => update({ saved: savedOnly ? "" : "1" })}
            aria-pressed={savedOnly}
            className={cn(
              "flex h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ring-1 transition-colors",
              savedOnly ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:ring-ink/30",
            )}
          >
            <Heart className={cn("size-3.5", savedOnly && "fill-accent text-accent")} /> {t("Saved", "บันทึกไว้")} ({s.saved.length})
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] leading-tight font-medium tracking-[-0.04em] sm:text-[40px]">
              {t(`${type ? `${type}s` : "Properties"} in ${area || "Bangkok"}`, `${type ? typeLabel(type) : "ทรัพย์ที่เปิดให้ลงทุน"} · ${area ? areaLabel(area) : "กรุงเทพฯ และปริมณฑล"}`)}
            </h1>
            <p className="mt-1 text-[13px] text-muted">
              <span role="status">
                {t(`${list.length} ${list.length === 1 ? "property" : "properties"} open for investment`, `พบ ${list.length} ทรัพย์ที่เปิดให้ลงทุน`)}
              </span>
              {active > 0 && (
                <>
                  {" · "}
                  <button onClick={clearFilters} className="inline-flex items-center gap-0.5 font-medium text-ink underline-offset-2 hover:underline">
                    <X className="size-3" /> {t("Clear filters", "ล้างตัวกรอง")}
                  </button>
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[12px] text-muted">
            <SlidersHorizontal className="size-3.5" /> {t("Sort", "เรียงตาม")}
            <Select label={t("Sort", "เรียงตาม")} value={sort === "recommended" ? "" : sort} onChange={(v) => update({ sort: v })} options={SORTS.map((o) => [o.id === "recommended" ? "" : o.id, t(o.label, o.thai)])} />
          </div>
        </div>

        {list.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((p, i) => (
              <ListingCard
                key={p.id}
                p={p}
                // The whole first row (four cards on wide screens) is above the fold.
                eager={i < 4}
                compared={compareIds.includes(p.id)}
                onToggleCompare={toggleCompare}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl bg-white px-6 py-20 text-center ring-1 ring-line">
            <p className="text-[18px] font-medium tracking-tight">{t("No matching properties", "ไม่พบทรัพย์ที่ตรงกับการค้นหา")}</p>
            <p className="mt-1.5 text-[13px] text-muted">
              {savedOnly && !s.saved.length
                ? t("Tap the heart on a property to save it.", "แตะไอคอนหัวใจบนทรัพย์เพื่อบันทึก")
                : t("Try removing a filter or changing your search.", "ลองล้างตัวกรองบางรายการหรือเปลี่ยนคำค้น") }
            </p>
            <button
              onClick={clearFilters}
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-white hover:bg-black"
            >
              {t("Clear filters", "ล้างตัวกรอง")}
            </button>
          </div>
        )}
      </div>

      <PropertyComparison
        key={openSharedComparison ? compareIds.join(",") : "browse"}
        ids={compareIds}
        onRemove={toggleCompare}
        onClear={() => update({ compare: "", showCompare: "" })}
        openFromLink={openSharedComparison}
        onCloseShared={() => update({ showCompare: "" })}
      />
    </>
  );
}
