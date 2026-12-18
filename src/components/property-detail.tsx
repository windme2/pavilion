"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  MapPin,
  Maximize,
  Share2,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { AREA_LABELS_TH, getProperty, locationLabel, MAP_ZOOM, properties, PROPERTY_TYPE_LABELS_TH, toTile, type Property } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { live, monthlyIncome, useStore } from "@/lib/store";
import { cn, THB_PER_USD } from "@/lib/utils";
import { useUi } from "./app-provider";
import { ListingCard } from "./listing-card";
import { Modal } from "./modal";

type DocType = "Offering memorandum" | "Inspection report" | "Valuation report" | "Lease agreement";

const DOC_TYPES: DocType[] = ["Offering memorandum", "Inspection report", "Valuation report", "Lease agreement"];

const DOC_LABELS_TH: Record<DocType, string> = {
  "Offering memorandum": "หนังสือชี้ชวน",
  "Inspection report": "รายงานตรวจสภาพ",
  "Valuation report": "รายงานประเมินมูลค่า",
  "Lease agreement": "สัญญาเช่า",
};

function DocumentModal({ p, doc, onClose }: { p: Property; doc: DocType; onClose: () => void }) {
  const { money, t } = useLang();
  const grossMonthly = Math.round((p.price * (p.yield + 1.5)) / 100 / 12);
  const pricePerSqm = Math.round(p.price / p.sqm);
  const area = t(p.area, AREA_LABELS_TH[p.area] ?? p.area);
  const docLabel = t(doc, DOC_LABELS_TH[doc]);

  const content: Record<DocType, { subtitle: string; rows: [string, string][]; summary: string }> = {
    "Offering memorandum": {
      subtitle: `SPV Series ${p.id.toUpperCase()} · Bangkok Fractional Trust`,
      rows: [
        [t("Acquisition price", "ราคาซื้อทรัพย์"), money(p.price)],
        [t("Minimum ticket", "ลงทุนขั้นต่ำ"), money(p.minInvest)],
        [t("Target net rental yield", "เป้าหมายผลตอบแทนค่าเช่าสุทธิ"), t(`${p.yield}% / year`, `${p.yield}% ต่อปี`)],
        [t("Projected appreciation", "มูลค่าเพิ่มโดยประมาณ"), t(`${p.appreciation}% / year`, `${p.appreciation}% ต่อปี`)],
        [t("Recommended hold", "ระยะเวลาถือครองที่แนะนำ"), t(`${p.holdYears} years`, `${p.holdYears} ปี`)],
        [t("Custody structure", "โครงสร้างการถือครอง"), t("Ring-fenced Thai SPV", "นิติบุคคลเฉพาะกิจไทย แยกทรัพย์ชัดเจน")],
      ],
      summary: t(
        `Investors hold proportional beneficial shares in the SPV owning ${p.title}. Rental income is collected into an escrow account and distributed monthly net of 1% platform fee and upkeep reserve.`,
        `ผู้ลงทุนถือสิทธิประโยชน์ตามสัดส่วนในนิติบุคคลเฉพาะกิจที่เป็นเจ้าของ ${p.title} ค่าเช่าจะเข้าบัญชีเอสโครว์ และจ่ายให้ทุกเดือนหลังหักค่าธรรมเนียมแพลตฟอร์ม 1% และเงินสำรองค่าดูแลรักษา`,
      ),
    },
    "Inspection report": {
      subtitle: t("120-point independent structural & MEP review", "ตรวจโครงสร้างและงานระบบ 120 จุดโดยผู้ตรวจอิสระ"),
      rows: [
        [t("Overall score", "คะแนนรวม"), t("96 / 100 (Grade A)", "96 / 100 (เกรด A)")],
        [t("Structure & roof", "โครงสร้างและหลังคา"), t("Passed, no defects", "ผ่าน ไม่พบความเสียหาย")],
        [t("Electrical & plumbing", "ระบบไฟฟ้าและประปา"), t("Passed, updated 2024", "ผ่าน ปรับปรุงปี 2567")],
        [t("Year built", "ปีที่สร้าง"), String(p.built)],
        [t("Usable area", "พื้นที่ใช้สอย"), t(`${p.sqm} m² (${p.beds} bed / ${p.baths} bath)`, `${p.sqm} ตร.ม. (${p.beds} ห้องนอน / ${p.baths} ห้องน้ำ)`)],
        [t("CapEx reserve", "เงินสำรองปรับปรุง"), t("1.5% of gross rent", "1.5% ของค่าเช่ารวม")],
      ],
      summary: t(
        "Inspected on-site by an independent engineering firm prior to listing. Only 2% of reviewed Bangkok properties meet Pavilion's condition and yield standards.",
        "บริษัทวิศวกรรมอิสระเข้าตรวจหน้างานก่อนเปิดระดมทุน มีเพียง 2% ของทรัพย์ในกรุงเทพฯ ที่ผ่านการพิจารณาตามเกณฑ์สภาพและผลตอบแทนของ Pavilion",
      ),
    },
    "Valuation report": {
      subtitle: t("Independent RICS-aligned appraisal summary", "สรุปผลประเมินมูลค่าอิสระตามแนวทาง RICS"),
      rows: [
        [t("Appraised market value", "มูลค่าตลาดที่ประเมินได้"), money(Math.round(p.price * 1.03))],
        [t("Pavilion acquisition price", "ราคาที่ Pavilion ซื้อ"), money(p.price)],
        [t("Price per m²", "ราคาต่อ ตร.ม."), t(`${money(pricePerSqm)} / m²`, `${money(pricePerSqm)} / ตร.ม.`)],
        [t("Submarket", "ทำเล"), t(`${area}, Bangkok`, `${area} กรุงเทพฯ`)],
        [t("3-yr area growth", "ราคาย่านเติบโต 3 ปี"), `+${(p.appreciation * 3).toFixed(1)}%`],
        [t("Valuation discount", "ส่วนลดจากราคาตลาด"), t("3.0% below market comp", "ต่ำกว่าราคาเทียบเคียง 3.0%")],
      ],
      summary: t(
        `Acquired off-market slightly below comparable transactions in ${area}, creating built-in equity buffer from day one.`,
        `ซื้อนอกตลาดในราคาต่ำกว่ารายการซื้อขายเทียบเคียงในย่าน${area}เล็กน้อย จึงมีส่วนต่างมูลค่ารองรับตั้งแต่วันแรก`,
      ),
    },
    "Lease agreement": {
      subtitle: t("Verified tenancy & rental cashflow terms", "ข้อมูลผู้เช่าและกระแสค่าเช่าที่ตรวจสอบแล้ว"),
      rows: [
        [t("Occupancy rate", "อัตราเข้าพัก"), `${p.occupancy}%`],
        [t("Tenant profile", "ประเภทผู้เช่า"), t(p.tenantType, p.th.tenantType)],
        [t("Lease remaining", "สัญญาเช่าคงเหลือ"), t(p.leaseRemaining, p.th.leaseRemaining)],
        [t("Est. gross monthly rent", "ค่าเช่ารวมต่อเดือนโดยประมาณ"), money(grossMonthly)],
        [t("Security deposit", "เงินประกัน"), t("2 months held in escrow", "2 เดือน เก็บในบัญชีเอสโครว์")],
        [t("Rent payout schedule", "รอบจ่ายค่าเช่า"), t("1st of every month", "ทุกวันที่ 1 ของเดือน")],
      ],
      summary: t(
        "Active tenancy verified with rent paid into a dedicated collection account. Property management handles renewals, maintenance, and tenant screening.",
        "ตรวจสอบแล้วว่ามีผู้เช่าอยู่จริง และค่าเช่าเข้าบัญชีรับเงินเฉพาะ ฝ่ายบริหารทรัพย์ดูแลการต่อสัญญา การซ่อมบำรุง และการคัดกรองผู้เช่า",
      ),
    },
  };

  const c = content[doc];

  return (
    <Modal open onClose={onClose} label={docLabel} className="sm:max-w-[520px]">
      <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-accent uppercase">
        <FileText className="size-3.5" /> {t("Document preview · Demo", "ตัวอย่างเอกสาร · เดโม")}
      </div>
      <h2 className="mt-1.5 pr-8 text-[22px] font-medium tracking-[-0.03em]">{docLabel}</h2>
      <p className="mt-0.5 text-[12px] text-muted">{c.subtitle}</p>

      <dl className="mt-5 divide-y divide-line rounded-2xl bg-canvas/60 px-4 ring-1 ring-line">
        {c.rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5 text-[13px]">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-[12px] leading-relaxed text-muted">{c.summary}</p>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <span className="flex items-center gap-1.5 text-[11px] text-muted">
          <ShieldCheck className="size-3.5 text-gain" /> {t(`Verified for ${p.title}`, `ตรวจสอบแล้วสำหรับ ${p.title}`)}
        </span>
        <button
          onClick={onClose}
          className="rounded-full bg-ink px-4 py-2 text-[12px] font-medium text-white hover:bg-black"
        >
          {t("Close preview", "ปิดตัวอย่าง")}
        </button>
      </div>
    </Modal>
  );
}

function Gallery({ p }: { p: Property }) {
  const [i, setI] = useState(0);
  const { t } = useLang();
  const n = p.images.length;
  return (
    <div className="grid gap-2 sm:grid-cols-[2fr_1fr] sm:grid-rows-2">
      <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl sm:row-span-2 sm:aspect-auto sm:h-[440px]">
        {p.images.map((src, idx) => (
          <Image
            key={src}
            src={src}
            alt={idx === i ? t(`${p.title}, photo ${idx + 1}`, `${p.title} ภาพที่ ${idx + 1}`) : ""}
            aria-hidden={idx !== i}
            fill
            priority={idx === 0}
            sizes="(min-width:640px) 760px, 100vw"
            className={cn("object-cover transition-opacity duration-500", idx === i ? "opacity-100" : "opacity-0")}
          />
        ))}
        {[
          [ChevronLeft, -1, "left-3", t("Previous photo", "ภาพก่อนหน้า")],
          [ChevronRight, 1, "right-3", t("Next photo", "ภาพถัดไป")],
        ].map(([Icon, d, pos, label]) => {
          const I = Icon as typeof ChevronLeft;
          return (
            <button
              key={label as string}
              aria-label={label as string}
              onClick={() => setI((v) => (v + (d as number) + n) % n)}
              className={cn(
                "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow transition-colors hover:bg-white",
                pos as string,
              )}
            >
              <I className="size-4" />
            </button>
          );
        })}
        <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
          {i + 1} / {n}
        </span>
      </div>
      {p.images.slice(1, 3).map((src, k) => (
        <button
          key={src}
          onClick={() => setI(k + 1)}
          className={cn(
            "relative hidden overflow-hidden rounded-2xl ring-2 transition-all sm:block",
            i === k + 1 ? "ring-ink" : "ring-transparent hover:opacity-90",
          )}
          aria-label={t(`Show photo ${k + 2}`, `ดูภาพที่ ${k + 2}`)}
          aria-pressed={i === k + 1}
        >
          <Image src={src} alt="" fill sizes="380px" className="object-cover" />
        </button>
      ))}
    </div>
  );
}

function LocationMap({ p }: { p: Property }) {
  const { isTh } = useLang();
  const t = toTile(p.lat, p.lon);
  const tx = Math.floor(t.x);
  const ty = Math.floor(t.y);
  const tiles = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ x: tx + dx, y: ty + dy, dx, dy })));
  // pixel position of the property inside the 3x3 grid
  const px = (t.x - tx + 1) * 256;
  const py = (t.y - ty + 1) * 256;
  return (
    <div className="relative h-[260px] overflow-hidden rounded-2xl bg-[#eef0ec] ring-1 ring-line">
      <div className="absolute" style={{ left: `calc(50% - ${px}px)`, top: `calc(50% - ${py}px)`, width: 768, height: 768 }}>
        {tiles.map(({ x, y, dx, dy }) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${x}-${y}`}
            src={`/map-bkk/${MAP_ZOOM}-${x}-${y}.webp`}
            alt=""
            width={256}
            height={256}
            loading="lazy"
            decoding="async"
            className="absolute"
            style={{ left: (dx + 1) * 256, top: (dy + 1) * 256 }}
            onError={(e) => (e.currentTarget.style.visibility = "hidden")}
          />
        ))}
      </div>
      <span className="pin-pulse absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-white ring-4 ring-white">
        <MapPin className="size-4" />
      </span>
      <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-[12px] font-medium shadow-sm">{locationLabel(p, isTh)}</span>
      <a href="https://www.openstreetmap.org/copyright" className="absolute right-2 bottom-1 inline-flex min-h-6 items-center rounded-sm bg-white/90 px-1.5 text-[10px] text-muted hover:underline">
        © OpenStreetMap
      </a>
    </div>
  );
}

function ReturnsCalculator({ p }: { p: Property }) {
  const { t, money, isTh } = useLang();
  // Baht steps in Thai, $500 steps in English.
  const step = isTh ? 10_000 : 500 * THB_PER_USD;
  const min = isTh ? p.minInvest : Math.ceil(p.minInvest / step) * step;
  const max = isTh ? 1_000_000 : 30_000 * THB_PER_USD;
  const [chosen, setAmount] = useState<number | null>(null);
  const amount = Math.min(max, Math.max(min, chosen ?? (isTh ? 100_000 : 3_000 * THB_PER_USD)));
  const income = monthlyIncome(amount, p) * 12;
  const years = Array.from({ length: p.holdYears }, (_, k) => k + 1);
  const rows = years.map((y) => {
    const value = amount * (1 + p.appreciation / 100) ** y;
    return { y, value, income: income * y, total: value + income * y };
  });
  const maxTotal = rows[rows.length - 1].total;
  return (
    <div className="rounded-2xl bg-canvas p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] text-muted">{t("If you invest", "หากลงทุน")}</p>
          <p className="text-[28px] font-medium tracking-tight">{money(amount)}</p>
        </div>
        <div className="text-right">
          <p className="text-[12px] text-muted">{t(`Estimated total after ${p.holdYears} years`, `มูลค่ารวมโดยประมาณหลัง ${p.holdYears} ปี`)}</p>
          <p className="text-[28px] font-medium tracking-tight text-gain">{money(maxTotal)}</p>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={amount}
        onChange={(e) => setAmount(+e.target.value)}
        aria-label={t("Investment amount", "จำนวนเงินลงทุน")}
        className="mt-3 h-7 w-full accent-ink"
      />
      <div className="mt-5 flex h-36 items-end gap-2" aria-hidden>
        {rows.map((r) => (
          <div key={r.y} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[10px] font-medium">{money(r.total, { short: true })}</span>
            <div className="flex w-full flex-col overflow-hidden rounded-t-md" style={{ height: `${((r.total / maxTotal) * 100).toFixed(2)}%` }}>
              <span className="bg-gain/80" style={{ flexGrow: Math.round(r.income) }} />
              <span className="bg-ink" style={{ flexGrow: Math.round(r.value) }} />
            </div>
            <span className="text-[10px] text-muted">{t(`Yr ${r.y}`, `ปี ${r.y}`)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-ink" /> {t(`Share value (${p.appreciation}%/yr)`, `มูลค่าสัดส่วน (${p.appreciation}% ต่อปี)`)}</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-gain/80" /> {t(`Rental income (${p.yield}%/yr)`, `รายได้ค่าเช่า (${p.yield}% ต่อปี)`)}</span>
      </div>
    </div>
  );
}

export function PropertyDetail({ id }: { id: string }) {
  const p = getProperty(id)!;
  const s = useStore();
  const { openInvest, toggleSave, toast } = useUi();
  const { t, money, isTh } = useLang();
  const incomeBase = isTh ? 100_000 : 3_000 * THB_PER_USD;
  const area = t(p.area, AREA_LABELS_TH[p.area] ?? p.area);
  const type = t(p.type, PROPERTY_TYPE_LABELS_TH[p.type]);
  const [activeDoc, setActiveDoc] = useState<DocType | null>(null);
  const l = live(p, s);
  const saved = s.saved.includes(p.id);
  const similar = properties
    .filter((x) => x.id !== p.id)
    .sort((a, b) => Number(b.type === p.type) - Number(a.type === p.type) || Math.abs(a.yield - p.yield) - Math.abs(b.yield - p.yield))
    .slice(0, 4);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast(t("Property link copied", "คัดลอกลิงก์ทรัพย์แล้ว"));
    } catch {
      toast(t("Could not copy the link", "คัดลอกลิงก์ไม่สำเร็จ"), "info");
    }
  };

  return (
    <>
      <div className="mx-auto max-w-[1200px] px-4 pt-5 pb-12 sm:px-6 sm:pt-6 sm:pb-16">
        <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted" aria-label={t("Breadcrumb", "เส้นทางหน้าเว็บ")}>
          <Link href="/properties" className="inline-flex min-h-6 items-center hover:text-ink">{t("Properties", "รายการทรัพย์")}</Link>
          <ChevronRight className="size-3" />
          <Link href={`/properties?area=${encodeURIComponent(p.area)}`} className="inline-flex min-h-6 items-center hover:text-ink">{area}</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">{p.title}</span>
        </nav>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {p.isNew && <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold text-white">{t("New", "ใหม่")}</span>}
              <span className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-medium">{type}</span>
              {l.mine > 0 && <span className="rounded-md bg-gain/10 px-2 py-0.5 text-[11px] font-semibold text-gain">{t(`You own ${money(l.mine)}`, `ลงทุนแล้ว ${money(l.mine)}`)}</span>}
            </div>
            <h1 className="mt-2 text-[32px] leading-tight font-medium tracking-[-0.04em] sm:text-[44px]">{p.title}</h1>
            <p className="mt-1 flex items-center gap-3 text-[13px] text-muted">
              <span className="flex items-center gap-1"><MapPin className="size-3.5" /> {locationLabel(p, isTh)}</span>
              <span className="flex items-center gap-1 text-ink"><Star className="size-3.5 fill-amber-400 text-amber-400" /> {p.rating.toFixed(1)}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={share} className="flex items-center gap-1.5 min-h-11 rounded-full px-4 text-[13px] font-medium ring-1 ring-line hover:bg-canvas">
              <Share2 className="size-3.5" /> {t("Share", "แชร์")}
            </button>
            <button
              onClick={() => toggleSave(p.id)}
              aria-pressed={saved}
              className="flex items-center gap-1.5 min-h-11 rounded-full px-4 text-[13px] font-medium ring-1 ring-line hover:bg-canvas"
            >
              <Heart className={cn("size-3.5", saved && "fill-accent text-accent")} /> {saved ? t("Saved", "บันทึกแล้ว") : t("Save", "บันทึก")}
            </button>
          </div>
        </div>

        <div className="mt-6">
          <Gallery p={p} />
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-10">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                [Maximize, t("Area", "พื้นที่"), t(`${p.sqm} m²`, `${p.sqm} ตร.ม.`)],
                [BedDouble, t("Bedrooms", "ห้องนอน"), p.beds],
                [Bath, t("Bathrooms", "ห้องน้ำ"), p.baths],
                [Building2, t("Type", "ประเภท"), type],
                [CalendarDays, t("Built", "ปีที่สร้าง"), p.built],
              ].map(([Icon, k, v]) => {
                const I = Icon as typeof Maximize;
                return (
                  <div key={k as string} className="rounded-2xl p-4 ring-1 ring-line">
                    <I className="size-4 text-muted" />
                    <dt className="mt-3 text-[11px] text-muted">{k as string}</dt>
                    <dd className="text-[15px] font-semibold">{v as string}</dd>
                  </div>
                );
              })}
            </dl>

            <section>
              <h2 className="text-[20px] font-medium tracking-tight">{t("About this property", "เกี่ยวกับทรัพย์นี้")}</h2>
              <p className="mt-3 max-w-[640px] text-[14px] leading-relaxed text-ink/75">{t(p.description, p.th.description)}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {(isTh ? p.th.highlights : p.highlights).map((h) => (
                  <li key={h} className="rounded-full bg-cream px-3 py-1.5 text-[12px] font-medium">{h}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-[20px] font-medium tracking-tight">{t("Financials & tenancy", "ข้อมูลการเงินและการเช่า")}</h2>
              <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {[
                  [t("Property value", "มูลค่าทรัพย์"), money(p.price)],
                  [t("Est. gross rent / month", "ค่าเช่ารวมต่อเดือนโดยประมาณ"), money((p.price * (p.yield + 1.5)) / 100 / 12)],
                  [t("Net rental yield", "ผลตอบแทนค่าเช่าสุทธิ"), t(`${p.yield}% per year`, `${p.yield}% ต่อปี`)],
                  [t("Projected appreciation", "มูลค่าเพิ่มโดยประมาณ"), t(`${p.appreciation}% per year`, `${p.appreciation}% ต่อปี`)],
                  [t("Occupancy rate", "อัตราเข้าพัก"), `${p.occupancy}%`],
                  [t("Lease remaining", "สัญญาเช่าคงเหลือ"), t(p.leaseRemaining, p.th.leaseRemaining)],
                  [t("Tenant profile", "ประเภทผู้เช่า"), t(p.tenantType, p.th.tenantType)],
                  [t("Recommended hold", "ระยะเวลาถือครองที่แนะนำ"), t(`${p.holdYears} years`, `${p.holdYears} ปี`)],
                  [t("Minimum investment", "ลงทุนขั้นต่ำ"), money(p.minInvest)],
                  [t("Platform fee", "ค่าธรรมเนียมแพลตฟอร์ม"), t("1% of annual rent", "1% ของค่าเช่าต่อปี")],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-line py-3 text-[13px]">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section>
              <h2 className="text-[20px] font-medium tracking-tight">{t("Funding & payout timeline", "ขั้นตอนการระดมทุนและจ่ายรายได้")}</h2>
              <ol className="mt-4 grid gap-3 sm:grid-cols-4">
                {[
                  { step: "01", title: t("Open funding", "เปิดระดมทุน"), desc: t(`${Math.round(l.funded)}% funded · min ${money(p.minInvest)}`, `ระดมทุนแล้ว ${Math.round(l.funded)}% · ขั้นต่ำ ${money(p.minInvest)}`), done: true },
                  { step: "02", title: t("Deed in trust", "โอนโฉนด"), desc: t("Title held by a dedicated company", "ถือกรรมสิทธิ์ผ่านบริษัทเฉพาะกิจ"), done: l.funded >= 100 },
                  { step: "03", title: t("Active lease", "มีสัญญาเช่า"), desc: t(`${p.occupancy}% occupied · ${p.leaseRemaining}`, `อัตราเข้าพัก ${p.occupancy}% · ${p.th.leaseRemaining}`), done: false },
                  { step: "04", title: t("Monthly rent", "ค่าเช่ารายเดือน"), desc: t("Simulated payout to your wallet", "จำลองรายได้เข้ากระเป๋าเงิน"), done: false },
                ].map((t) => (
                  <li key={t.step} className="rounded-2xl bg-canvas p-4 ring-1 ring-line">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-muted">{t.step}</span>
                      {t.done ? (
                        <CheckCircle2 className="size-4 text-gain" />
                      ) : (
                        <span className="size-2 rounded-full bg-ink/20" />
                      )}
                    </div>
                    <p className="mt-2.5 text-[13px] font-semibold">{t.title}</p>
                    <p className="mt-1 text-[11px] leading-snug text-muted">{t.desc}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <h2 className="text-[20px] font-medium tracking-tight">{t("Returns calculator", "คำนวณผลตอบแทน")}</h2>
              <div className="mt-4">
                <ReturnsCalculator p={p} />
              </div>
            </section>

            <section>
              <h2 className="text-[20px] font-medium tracking-tight">{t("Location", "ทำเล")}</h2>
              <div className="mt-4">
                <LocationMap p={p} />
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.25)] ring-1 ring-line">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[12px] text-muted">{t("Property value", "มูลค่าทรัพย์")}</p>
                  <p className="text-[26px] font-medium tracking-tight">{money(p.price, { short: true })}</p>
                </div>
                <span className="rounded-full bg-gain/10 px-2.5 py-1 text-[12px] font-semibold text-gain">{t(`${p.yield}% yield`, `ผลตอบแทน ${p.yield}%`)}</span>
              </div>
              <div className="mt-5">
                <div className="flex justify-between text-[12px]">
                  <span className="font-medium">{t(`${l.funded.toFixed(1)}% funded`, `ระดมทุนแล้ว ${l.funded.toFixed(1)}%`)}</span>
                  <span className="flex items-center gap-1 text-muted"><Users className="size-3.5" /> {t(`${l.investors} investors`, `นักลงทุน ${l.investors} คน`)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas">
                  <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${l.funded}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-muted">{t(`${money(l.remaining)} left to fund`, `เหลือยอดระดมทุน ${money(l.remaining)}`)}</p>
              </div>
              <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[13px]">
                <div className="flex justify-between"><dt className="text-muted">{t("Min. investment", "ลงทุนขั้นต่ำ")}</dt><dd className="font-medium">{money(p.minInvest)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">{t(`Income on ${money(incomeBase)}`, "รายได้จากเงินลงทุน ฿100,000")}</dt><dd className="font-medium text-gain">{t(`${money(monthlyIncome(incomeBase, p))}/mo`, `${money(monthlyIncome(incomeBase, p))} ต่อเดือน`)}</dd></div>
                {l.mine > 0 && (
                  <div className="flex justify-between"><dt className="text-muted">{t("Your stake", "สัดส่วนของคุณ")}</dt><dd className="font-semibold">{money(l.mine)}</dd></div>
                )}
              </dl>
              <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-white px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_0_rgba(0,0,0,0.06)] lg:static lg:mt-5 lg:block lg:border-0 lg:p-0 lg:shadow-none">
                <div className="lg:hidden">
                  <p className="text-[11px] text-muted">{t("Min. investment", "ลงทุนขั้นต่ำ")}</p>
                  <p className="text-[16px] font-semibold">{money(p.minInvest)}</p>
                </div>
                <button
                  onClick={() => openInvest(p.id)}
                  disabled={l.remaining < p.minInvest}
                  className="min-h-12 rounded-full bg-ink px-7 text-[14px] font-medium text-white transition-colors hover:bg-black disabled:opacity-50 lg:w-full"
                >
                  {l.remaining < p.minInvest ? t("Funding closed", "ปิดรับเงินลงทุน") : l.mine > 0 ? t("Invest more", "ลงทุนเพิ่ม") : t("Invest now", "ลงทุนเลย")}
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-3xl p-5 ring-1 ring-line">
              <p className="text-[13px] font-semibold">{t("Documents", "เอกสารตัวอย่าง")}</p>
              <ul className="mt-3 space-y-1">
                {DOC_TYPES.map((d) => (
                  <li key={d}>
                    <button
                      onClick={() => setActiveDoc(d)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-[13px] hover:bg-canvas"
                    >
                      <FileText className="size-4 text-muted" /> {t(d, DOC_LABELS_TH[d])}
                      <span className="ml-auto text-[11px] font-medium text-muted">{t("Preview", "ดูตัวอย่าง")}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {activeDoc && <DocumentModal p={p} doc={activeDoc} onClose={() => setActiveDoc(null)} />}

      <section className="bg-canvas py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="text-[28px] font-medium tracking-[-0.03em]">{t("Similar properties", "ทรัพย์ที่คล้ายกัน")}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((x) => (
              <ListingCard key={x.id} p={x} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
