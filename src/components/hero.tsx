"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type TouchList } from "react";
import { ChevronDown, Layers, List, Map as MapIcon, Minus, Plus, Search, Star, TrendingUp, X } from "lucide-react";
import { AREA_LABELS_TH, AREAS, BUDGETS, clusters, MAP_CENTER, MAP_ZOOM, properties, PROPERTY_TYPE_LABELS_TH, PROPERTY_TYPES, toTile } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { cn, usd } from "@/lib/utils";
import { DemoLauncher } from "./demo-launcher";
import { LocalizedText } from "./localized-text";
import { PropertyCard } from "./property-card";

const TILE = 256;
const CENTER = toTile(MAP_CENTER.lat, MAP_CENTER.lon);
const COLS = Array.from({ length: 13 }, (_, i) => Math.floor(CENTER.x) - 6 + i);
const ROWS = Array.from({ length: 7 }, (_, i) => Math.floor(CENTER.y) - 4 + i);

const CARD_W = 288;
const CARD_H = 368;

const headlineHouses = ["/images/house-8.jpg", "/images/house-1.jpg", "/images/house-6.jpg", "/images/house-2.jpg"];

const activity = [
  { name: "Ploy", amount: 25_000, property: "Thonglor Garden Villa", avatar: "/images/avatar-6.jpg" },
  { name: "Krit", amount: 10_000, property: "Sathorn Sky Residence", avatar: "/images/avatar-2.jpg" },
  { name: "Mint", amount: 50_000, property: "Chao Phraya Riverside Estate", avatar: "/images/avatar-7.jpg" },
  { name: "Ton", amount: 15_000, property: "Ari Courtyard House", avatar: "/images/avatar-3.jpg" },
];

type Layout = { stageW: number; stageH: number; ax: number; ay: number; ready: boolean };

/** Map tiles positioned so centerTile sits at (ax, ay) in section coordinates. */
function MapBackground({ layout, zoom, centerTile }: { layout: Layout; zoom: number; centerTile: { x: number; y: number } }) {
  const ox = (centerTile.x - COLS[0]) * TILE;
  const oy = (centerTile.y - ROWS[0]) * TILE;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className={cn(
          "absolute grid transition-[left,top,transform,opacity] duration-700 ease-out",
          layout.ready ? "opacity-90" : "opacity-0",
        )}
        style={{
          left: layout.ax - ox,
          top: layout.ay - oy,
          gridTemplateColumns: `repeat(${COLS.length}, ${TILE}px)`,
          transform: `scale(${zoom})`,
          transformOrigin: `${ox}px ${oy}px`,
        }}
      >
        {ROWS.flatMap((y) =>
          COLS.map((x) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={`${x}-${y}`} src={`/map-bkk/${MAP_ZOOM}-${x}-${y}.png`} alt="" width={TILE} height={TILE} loading="lazy" decoding="async" className="block" />
          )),
        )}
      </div>
      <div className="absolute inset-x-0 top-0 h-[52%] bg-gradient-to-b from-white via-white/90 to-white/0" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/80 to-white/0" />
    </div>
  );
}

function HeadlineHouse({ index }: { index: number }) {
  return (
    <span className="headline-house relative mx-1 inline-block h-[0.78em] w-[1.35em] -rotate-6 overflow-hidden rounded-full align-[-0.05em] shadow-md ring-2 ring-white transition-transform duration-500 hover:rotate-0">
      {headlineHouses.map((src, idx) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="90px"
          preload={idx === 0}
          className={cn("object-cover transition-all duration-700", idx === index ? "scale-100 opacity-100" : "scale-110 opacity-0")}
        />
      ))}
    </span>
  );
}

function HeroHeading() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((value) => (value + 1) % headlineHouses.length), 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <h1 className="mx-auto max-w-[680px] animate-[fade-up_.7s_ease_both] text-[40px] leading-[1.06] font-medium tracking-[-0.035em] sm:text-[64px]">
      <LocalizedText
        en={<>Easily Invest in Real Estate to Grow <HeadlineHouse index={index} /> Your Future</>}
        th={<>ลงทุนอสังหาฯ ได้ง่ายๆ สร้าง <HeadlineHouse index={index} /> อนาคตที่มั่นคง</>}
      />
    </h1>
  );
}

function SearchField({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: ReactNode;
  options: [value: string, label: string][];
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <label className={cn("relative flex min-w-0 flex-1 flex-col px-3 py-1 text-left sm:px-4", className)}>
      <span className="text-[11px] text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-full cursor-pointer appearance-none bg-transparent pr-5 text-[13px] font-medium outline-none"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 bottom-2.5 size-3.5 text-ink sm:right-4" />
    </label>
  );
}

function SearchBar({
  area,
  type,
  budget,
  onArea,
  onType,
  onBudget,
}: {
  area: string;
  type: string;
  budget: string;
  onArea: (v: string) => void;
  onType: (v: string) => void;
  onBudget: (v: string) => void;
}) {
  const { t } = useLang();
  return (
    <form
      className="mx-auto mt-8 flex w-full max-w-[560px] items-center rounded-2xl border border-line bg-white p-2 pl-1 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.15)] transition-shadow focus-within:shadow-[0_14px_40px_-12px_rgba(0,0,0,0.25)]"
      onSubmit={(e) => {
        e.preventDefault();
        document.getElementById("map")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
    >
      <SearchField
        label={<LocalizedText en="Location" th="ทำเล" />}
        value={area}
        onChange={onArea}
        options={[["", t("All areas", "ทุกทำเล")], ...AREAS.map((a): [string, string] => [a, t(a, AREA_LABELS_TH[a] ?? a)])]}
      />
      <span className="h-8 w-px bg-line" />
      <SearchField
        label={<LocalizedText en="Property Type" th="ประเภททรัพย์" />}
        value={type}
        onChange={onType}
        options={[["", t("All types", "ทุกประเภท")], ...PROPERTY_TYPES.map((tp): [string, string] => [tp, t(tp, PROPERTY_TYPE_LABELS_TH[tp])])]}
      />
      <span className="hidden h-8 w-px bg-line sm:block" />
      <SearchField
        label={<LocalizedText en="Property value" th="มูลค่าทรัพย์" />}
        value={budget}
        onChange={onBudget}
        options={[["", t("Any value", "ทุกราคา")], ...BUDGETS.map((b): [string, string] => [b.id, t(b.label, b.labelTh)])]}
        className="hidden sm:flex"
      />
      <button
        type="submit"
        aria-label={t("Focus map", "ดูบนแผนที่")}
        title={t("Focus map", "ดูบนแผนที่")}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-all hover:scale-105 hover:bg-accent"
      >
        <Search className="size-4" />
      </button>
    </form>
  );
}

function LiveActivity() {
  const { money } = useLang();
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % activity.length), 3800);
    return () => clearInterval(t);
  }, []);
  const a = activity[i];
  return (
    <div
      key={i}
      className="flex animate-[toast-in_.45s_ease] items-center gap-3 rounded-2xl bg-white/95 py-2 pr-4 pl-2 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.3)] ring-1 ring-black/5 backdrop-blur"
    >
      <span className="relative">
        <Image src={a.avatar} alt="" width={32} height={32} className="size-8 rounded-full object-cover" />
        <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-gain ring-2 ring-white" />
      </span>
      <p className="text-[11px] leading-tight">
        <span className="font-semibold">{a.name}</span> invested <span className="font-semibold text-gain">{money(a.amount)}</span>
        <br />
        <span className="text-muted">in {a.property} · just now</span>
      </p>
    </div>
  );
}

function MarketPulse() {
  return (
    <div className="w-[210px] rounded-2xl bg-white/95 p-3.5 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.3)] ring-1 ring-black/5 backdrop-blur">
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-muted">Bangkok avg. rental yield</p>
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-gain opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-gain" />
        </span>
      </div>
      <div className="mt-1 flex items-end justify-between">
        <p className="text-[24px] leading-none font-medium tracking-tight">7.1%</p>
        <span className="flex items-center gap-0.5 text-[10px] font-semibold text-gain">
          <TrendingUp className="size-3" /> +0.4% QoQ
        </span>
      </div>
      <svg viewBox="0 0 180 36" className="mt-2 h-9 w-full" aria-hidden>
        <defs>
          <linearGradient id="pulse" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2f9e44" stopOpacity="0.22" />
            <stop offset="1" stopColor="#2f9e44" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 30 L18 27 L36 29 L54 22 L72 24 L90 17 L108 19 L126 12 L144 14 L162 7 L180 5 L180 36 L0 36Z" fill="url(#pulse)" />
        <path d="M0 30 L18 27 L36 29 L54 22 L72 24 L90 17 L108 19 L126 12 L144 14 L162 7 L180 5" fill="none" stroke="#2f9e44" strokeWidth="1.8" />
      </svg>
    </div>
  );
}

const clampZoom = (z: number) => Math.min(1.6, Math.max(0.7, +z.toFixed(2)));
const touchDistance = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

export function Hero() {
  const { t, money } = useLang();
  const { user } = useStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [view, setView] = useState<"map" | "list">("map");
  const [showClusters, setShowClusters] = useState(true);
  const [area, setArea] = useState("");
  const [type, setType] = useState("");
  const [budget, setBudget] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const [layout, setLayout] = useState<Layout>({ stageW: 1200, stageH: 560, ax: 720, ay: 820, ready: false });

  const hasFilter = Boolean(area || type || budget);
  const filtered = properties.filter((p) => {
    if (area && p.area !== area) return false;
    if (type && p.type !== type) return false;
    if (budget) {
      const b = BUDGETS.find((x) => x.id === budget);
      if (b && (p.price < b.min || p.price >= b.max)) return false;
    }
    return true;
  });

  const applyFilter = (next: { area?: string; type?: string; budget?: string }) => {
    const nextArea = next.area ?? area;
    const nextType = next.type ?? type;
    const nextBudget = next.budget ?? budget;
    if (next.area !== undefined) setArea(next.area);
    if (next.type !== undefined) setType(next.type);
    if (next.budget !== undefined) setBudget(next.budget);

    const nextList = properties.filter((p) => {
      if (nextArea && p.area !== nextArea) return false;
      if (nextType && p.type !== nextType) return false;
      if (nextBudget) {
        const b = BUDGETS.find((x) => x.id === nextBudget);
        if (b && (p.price < b.min || p.price >= b.max)) return false;
      }
      return true;
    });

    if (nextArea || nextType || nextBudget) {
      setActiveId(nextList[0]?.id ?? null);
      if (nextArea && nextList.length > 0) setZoom((z) => Math.max(z, 1.2));
    } else {
      setZoom(layout.stageW < 640 ? 0.7 : 1);
      setActiveId(layout.stageW >= 768 ? "p1" : null);
    }
  };

  const clearFilters = () => applyFilter({ area: "", type: "", budget: "" });

  const centerTile =
    hasFilter && filtered.length > 0
      ? toTile(
          filtered.reduce((s, p) => s + p.lat, 0) / filtered.length,
          filtered.reduce((s, p) => s + p.lon, 0) / filtered.length,
        )
      : CENTER;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    // open a property by default on wide screens only; on phones it would hide the other pins
    if (stage.clientWidth >= 768) setActiveId("p1");
    // phones show a narrow slice of the city, so start zoomed out a little
    if (stage.clientWidth < 640) setZoom(0.7);
    const measure = () =>
      setLayout({
        stageW: stage.clientWidth,
        stageH: stage.clientHeight,
        ax: stage.offsetLeft + stage.clientWidth / 2,
        ay: stage.offsetTop + stage.clientHeight / 2,
        ready: true,
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** lat/lon → pixel position inside the map stage */
  const project = (lat: number, lon: number) => {
    const t = toTile(lat, lon);
    return {
      x: layout.stageW / 2 + (t.x - centerTile.x) * TILE * zoom,
      y: layout.stageH / 2 + (t.y - centerTile.y) * TILE * zoom,
    };
  };
  const inView = ({ x, y }: { x: number; y: number }) => x > 24 && x < layout.stageW - 24 && y > 24 && y < layout.stageH - 24;

  const pins = filtered.map((p) => ({ p, pos: project(p.lat, p.lon) })).filter(({ pos }) => inView(pos));
  const clusterPins = (showClusters && !hasFilter ? clusters : []).map((c) => ({ c, pos: project(c.lat, c.lon) })).filter(({ pos }) => inView(pos));

  const active = pins.find(({ p }) => p.id === activeId) ?? null;

  // Anchor the card to the selected pin: above it if there is room, else below, else beside it.
  type Side = "above" | "below" | "left" | "right";
  let card: { left: number; top: number; side: Side; tail: number; w: number } | null = null;
  if (active) {
    const { stageW, stageH } = layout;
    const w = Math.min(CARD_W, stageW - 24);
    const { x: px, y: py } = active.pos;
    const gap = 30;
    const clampX = (v: number) => Math.max(12, Math.min(v, stageW - w - 12));
    const clampY = (v: number) => Math.max(12, Math.min(v, stageH - CARD_H - 12));
    if (py - CARD_H - gap >= 8) {
      const left = clampX(px - w / 2);
      card = { left, top: py - CARD_H - gap, side: "above", tail: px - left, w };
    } else if (py + gap + CARD_H <= stageH - 8) {
      const left = clampX(px - w / 2);
      card = { left, top: py + gap, side: "below", tail: px - left, w };
    } else {
      const top = clampY(py - CARD_H / 2);
      const right = px + gap + w <= stageW - 12;
      card = { left: right ? px + gap : Math.max(12, px - gap - w), top, side: right ? "right" : "left", tail: py - top, w };
    }
  }

  return (
    <section ref={sectionRef} className="relative isolate overflow-hidden">
      <MapBackground layout={layout} zoom={zoom} centerTile={centerTile} />

      <div className="relative mx-auto max-w-[1200px] px-6 pt-20 text-center">
        <HeroHeading />

        <p className="mx-auto mt-5 max-w-[460px] animate-[fade-up_.7s_ease_.1s_both] text-[15px] leading-relaxed text-muted">
          <LocalizedText
            en={`Own a share of Bangkok's most sought-after homes, from riverside villas to Thonglor townhouses, and earn rental income every month from just ${usd(10_000)}.`}
            th="เป็นเจ้าของร่วมอสังหาฯ ทำเลทองในกรุงเทพฯ ตั้งแต่วิลล่าริมแม่น้ำถึงบ้านย่านทองหล่อ รับรายได้ค่าเช่าทุกเดือน เริ่มต้นเพียง ฿10,000"
          />
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {user ? (
            <Link href="/portfolio" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-[13px] font-medium text-white hover:bg-black">
              {t("My portfolio", "พอร์ตของฉัน")}
            </Link>
          ) : (
            <DemoLauncher className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-white hover:bg-black" />
          )}
          {user ? (
            <DemoLauncher className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-[13px] font-medium ring-1 ring-line hover:bg-canvas" />
          ) : (
            <Link href="/properties" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[13px] font-medium ring-1 ring-line hover:bg-canvas">
              {t("Browse properties", "ดูรายการทรัพย์")}
            </Link>
          )}
        </div>

        <div className="animate-[fade-up_.7s_ease_.2s_both]">
          <SearchBar
            area={area}
            type={type}
            budget={budget}
            onArea={(v) => applyFilter({ area: v })}
            onType={(v) => applyFilter({ type: v })}
            onBudget={(v) => applyFilter({ budget: v })}
          />
        </div>

        <div className="mt-5 flex animate-[fade-up_.7s_ease_.3s_both] flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-muted">
          <span className="flex items-center gap-1.5">
            <span className="flex -space-x-1.5">
              {["/images/avatar-4.jpg", "/images/avatar-5.jpg", "/images/avatar-6.jpg"].map((s) => (
                <Image key={s} src={s} alt="" width={20} height={20} className="size-5 rounded-full object-cover ring-2 ring-white" />
              ))}
            </span>
            <LocalizedText en="Joined by 20K+ investors" th="นักลงทุนกว่า 20,000+ คน" />
          </span>
          <span className="flex items-center gap-1"><Star className="size-3.5 fill-amber-400 text-amber-400" /> <LocalizedText en="4.9 average rating" th="คะแนนเฉลี่ย 4.9" /></span>
          <span className="hidden sm:inline"><LocalizedText en="Title deeds held in trust" th="โฉนดถือครองผ่านทรัสต์อย่างปลอดภัย" /></span>
        </div>
      </div>

      {/* map stage */}
      <div
        id="map"
        ref={stageRef}
        className="relative mx-auto mt-4 h-[560px] max-w-[1400px] touch-pan-x touch-pan-y"
        onClick={(e) => e.target === e.currentTarget && setActiveId(null)}
        onTouchStart={(e) => {
          if (e.touches.length === 2) pinch.current = { dist: touchDistance(e.touches), zoom };
        }}
        onTouchMove={(e) => {
          if (e.touches.length !== 2 || !pinch.current) return;
          const next = pinch.current.zoom * (touchDistance(e.touches) / pinch.current.dist);
          setZoom(clampZoom(next));
        }}
        onTouchEnd={(e) => {
          if (e.touches.length < 2) pinch.current = null;
        }}
      >
        {hasFilter && (
          <div className="absolute top-4 left-4 z-40 flex flex-col items-start gap-2">
            <span className="rounded-full bg-white px-3 py-1.5 text-[12px] font-medium shadow-sm ring-1 ring-line">
              <LocalizedText en={`${filtered.length} ${filtered.length === 1 ? "match" : "matches"}`} th={`พบ ${filtered.length} รายการ`} />
            </span>
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-white shadow-sm hover:bg-black"
            >
              <X className="size-3" /> <LocalizedText en="Clear filter" th="ล้างตัวกรอง" />
            </button>
          </div>
        )}
        <div className="absolute top-4 right-4 z-40 flex flex-col items-end gap-2">
          <div role="group" aria-label={t("Property view", "มุมมองรายการทรัพย์")} className="flex rounded-full bg-white p-1 shadow-sm ring-1 ring-line">
            {([["map", MapIcon], ["list", List]] as const).map(([v, Icon]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors sm:px-3",
                  view === v ? "bg-ink text-white" : "text-muted hover:text-ink",
                )}
              >
                <Icon aria-hidden className="size-3" /> {v === "map" ? t("Map", "แผนที่") : t("List", "รายการ")}
              </button>
            ))}
          </div>
          {view === "map" && (
            <>
              <div className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-line">
                <button aria-label="Zoom in" onClick={() => setZoom((z) => clampZoom(z + 0.15))} className="grid size-10 place-items-center hover:bg-canvas sm:size-8">
                  <Plus className="size-3.5" />
                </button>
                <span className="h-px bg-line" />
                <button aria-label="Zoom out" onClick={() => setZoom((z) => clampZoom(z - 0.15))} className="grid size-10 place-items-center hover:bg-canvas sm:size-8">
                  <Minus className="size-3.5" />
                </button>
              </div>
              <button
                aria-label={showClusters ? "Hide area clusters" : "Show area clusters"}
                aria-pressed={showClusters}
                title={showClusters ? "Hide area clusters" : "Show area clusters"}
                onClick={() => setShowClusters((v) => !v)}
                className={cn(
                  "hidden size-8 place-items-center rounded-xl shadow-sm ring-1 ring-line sm:grid",
                  showClusters ? "bg-white hover:bg-canvas" : "bg-ink text-white",
                )}
              >
                <Layers className="size-3.5" />
              </button>
            </>
          )}
        </div>

        {view === "map" ? (
          <>
            {clusterPins.map(({ c, pos }) => (
              <button
                key={c.label}
                type="button"
                onClick={() => {
                  const nearest = [...properties].sort(
                    (a, b) =>
                      Math.hypot(a.lat - c.lat, a.lon - c.lon) -
                      Math.hypot(b.lat - c.lat, b.lon - c.lon),
                  )[0];
                  setZoom((z) => Math.min(1.3, Math.max(z, 1.15)));
                  if (nearest) setActiveId(nearest.id);
                }}
                aria-label={`Explore ${c.label} area`}
                className="pin-pulse group absolute z-0 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink text-[12px] font-semibold text-white ring-4 ring-white/70 transition-[left,top,transform] duration-700 ease-out hover:scale-110"
                style={{ left: pos.x, top: pos.y }}
              >
                {c.count}
                <span className="pointer-events-none absolute top-full mt-2 rounded-md bg-ink px-2 py-1 text-[10px] font-medium whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100">
                  {c.count} properties in {c.label} · Click to inspect
                </span>
              </button>
            ))}

            {pins.map(({ p, pos }, idx) => {
              const isActive = p.id === activeId;
              return (
                <button
                  key={p.id}
                  onClick={() => setActiveId(isActive ? null : p.id)}
                  aria-label={`Show ${p.title}`}
                  aria-pressed={isActive}
                  className={cn(
                    "group absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-700 ease-out",
                    isActive ? "z-20" : "z-10 hover:z-20",
                  )}
                  style={{ left: pos.x, top: pos.y }}
                >
                  <span className="block animate-[pin-drop_.6s_cubic-bezier(.2,1.4,.4,1)_both]" style={{ animationDelay: `${0.4 + idx * 0.08}s` }}>
                    <span
                      className={cn(
                        "relative block size-10 overflow-hidden rounded-full shadow-lg transition-all duration-300 group-hover:scale-110",
                        isActive ? "scale-125 ring-[3px] ring-ink" : "ring-[3px] ring-white",
                      )}
                    >
                      <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
                    </span>
                    <span
                      className={cn(
                        "pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded-full px-1.5 py-px text-[9px] font-bold whitespace-nowrap shadow transition-colors",
                        isActive ? "bg-ink text-white" : "bg-white text-ink",
                      )}
                    >
                      {p.yield}%
                    </span>
                  </span>
                  <span
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap shadow-md ring-1 ring-line transition-all",
                      isActive ? "opacity-0" : "translate-x-[-4px] opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                    )}
                  >
                    {p.area} · {money(p.price, { short: true })}
                  </span>
                </button>
              );
            })}

            {active && card && (
              <div
                key={active.p.id}
                className="absolute z-30 animate-[pop_.38s_cubic-bezier(.2,1.3,.4,1)]"
                style={{
                  left: card.left,
                  top: card.top,
                  width: card.w,
                  transformOrigin: {
                    above: `${card.tail}px 100%`,
                    below: `${card.tail}px 0%`,
                    right: `0% ${card.tail}px`,
                    left: `100% ${card.tail}px`,
                  }[card.side],
                }}
              >
                <PropertyCard p={active.p} onClose={() => setActiveId(null)} />
                <span
                  className={cn(
                    "absolute size-3.5 rotate-45 bg-white",
                    card.side === "above" && "-bottom-1.5 -translate-x-1/2",
                    card.side === "below" && "-top-1.5 -translate-x-1/2",
                    card.side === "right" && "-left-1.5 -translate-y-1/2",
                    card.side === "left" && "-right-1.5 -translate-y-1/2",
                  )}
                  style={card.side === "above" || card.side === "below" ? { left: card.tail } : { top: card.tail }}
                />
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-4 bottom-7 z-20 hidden items-end justify-between md:flex">
              <div className="pointer-events-auto">
                <LiveActivity />
              </div>
              <div className="pointer-events-auto hidden lg:block">
                <MarketPulse />
              </div>
            </div>
          </>
        ) : filtered.length > 0 ? (
          <ul
            aria-label={t("Properties", "รายการทรัพย์")}
            className={cn(
              "absolute inset-x-4 bottom-6 z-10 grid auto-rows-max grid-cols-1 gap-3 overflow-y-auto rounded-2xl bg-white/80 p-3 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-3",
              hasFilter ? "top-24" : "top-16",
            )}
          >
            {filtered.map((p) => (
              <li key={p.id} className="min-w-0">
                <Link href={`/properties/${p.id}`} className="flex items-center gap-3 rounded-xl bg-white p-2 text-left ring-1 ring-line transition-shadow hover:shadow-md">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg">
                    <Image src={p.images[0]} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold">{p.title}</span>
                    <span className="block text-[11px] text-muted">{p.location}</span>
                    <span className="mt-1 block text-[12px] font-semibold">
                      {money(p.price, { short: true })} <span className="text-gain">({p.yield}%)</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        {filtered.length === 0 && (
          <div className="absolute top-1/2 left-1/2 z-20 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white/95 px-6 py-5 text-center shadow-lg ring-1 ring-line backdrop-blur">
            <p className="text-[14px] font-semibold"><LocalizedText en="No properties match this filter" th="ไม่พบทรัพย์ที่ตรงกับตัวกรอง" /></p>
            <p className="mt-1 text-[12px] text-muted"><LocalizedText en="Try another area, property type or value range." th="ลองเปลี่ยนทำเล ประเภททรัพย์ หรือช่วงราคา" /></p>
            <button
              onClick={clearFilters}
              className="mt-3 rounded-full bg-ink px-4 py-1.5 text-[12px] font-medium text-white hover:bg-black"
            >
              <LocalizedText en={`Show all ${properties.length} properties`} th={`ดูทรัพย์ทั้งหมด ${properties.length} รายการ`} />
            </button>
          </div>
        )}

        <a href="https://www.openstreetmap.org/copyright" className="absolute right-3 bottom-1 z-20 inline-flex min-h-6 items-center rounded-sm bg-white/90 px-1.5 text-[10px] text-muted hover:underline">
          © OpenStreetMap
        </a>
      </div>
    </section>
  );
}
