"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Bath, BedDouble, Heart, MapPin, Maximize, Star, Users, X } from "lucide-react";
import { AREA_LABELS_TH, PROPERTY_TYPE_LABELS_TH, type Property } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { live, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useUi } from "./app-provider";

export function PropertyCard({ p, onClose }: { p: Property; onClose: () => void }) {
  const [slide, setSlide] = useState(0);
  const s = useStore();
  const { isTh, money, t } = useLang();
  const { toggleSave, openInvest } = useUi();
  const l = live(p, s);
  const liked = s.saved.includes(p.id);

  return (
    <div className="w-full rounded-2xl bg-white p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
      <div className="group relative h-[160px] overflow-hidden rounded-xl">
        {p.images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={p.title}
            fill
            sizes="290px"
            className={cn("object-cover transition-opacity duration-500", i === slide ? "opacity-100" : "opacity-0")}
          />
        ))}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2">
          <div className="flex gap-1">
            {p.isNew && <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold">{t("New", "ใหม่")}</span>}
            <span className="rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">{t(p.type, PROPERTY_TYPE_LABELS_TH[p.type])}</span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => toggleSave(p.id)}
              aria-label={liked ? t("Remove from saved", "นำออกจากรายการบันทึก") : t("Save property", "บันทึกทรัพย์")}
              className="grid size-7 place-items-center rounded-full bg-white/90 backdrop-blur transition-transform hover:scale-110"
            >
              <Heart className={cn("size-3.5", liked && "fill-accent text-accent")} />
            </button>
            <button
              onClick={onClose}
              aria-label={t("Close", "ปิด")}
              className="grid size-7 place-items-center rounded-full bg-white/90 backdrop-blur transition-transform hover:scale-110"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0.5 flex justify-center">
          {p.images.map((src, i) => (
            <button
              key={src}
              aria-label={t(`Photo ${i + 1}`, `ภาพที่ ${i + 1}`)}
              aria-pressed={i === slide}
              onClick={() => setSlide(i)}
              className="grid h-6 min-w-6 place-items-center px-0.5"
            >
              <span className={cn("h-1.5 rounded-full bg-white transition-all", i === slide ? "w-4" : "w-1.5 opacity-60")} />
            </button>
          ))}
        </div>
      </div>

      <div className="px-1.5 pt-3 pb-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[14px] leading-snug font-semibold tracking-tight">
            <Link href={`/properties/${p.id}`} className="hover:underline">{p.title}</Link>
          </h3>
          <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-medium">
            <Star className="size-3 fill-amber-400 text-amber-400" />
            {p.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
          <MapPin className="size-3" /> {isTh ? AREA_LABELS_TH[p.area] ?? p.area : p.location}
        </p>
        <div className="mt-2 flex items-center gap-2 text-[10px] text-ink/80">
          <span className="flex items-center gap-1"><Maximize className="size-3" />{p.sqm} {t("m²", "ตร.ม.")}</span>
          <span className="h-3 w-px bg-line" />
          <span className="flex items-center gap-1"><BedDouble className="size-3" />{p.beds} {t("bed", "ห้องนอน")}</span>
          <span className="h-3 w-px bg-line" />
          <span className="flex items-center gap-1"><Bath className="size-3" />{p.baths} {t("bath", "ห้องน้ำ")}</span>
        </div>

        <div className="mt-3 rounded-lg bg-canvas px-2.5 py-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-medium">{t(`${Math.round(l.funded)}% funded`, `ระดมทุนแล้ว ${Math.round(l.funded)}%`)}</span>
            <span className="flex items-center gap-1 text-muted"><Users className="size-3" />{t(`${l.investors} investors`, `นักลงทุน ${l.investors} คน`)}</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-black/10">
            <div className="h-full origin-left animate-[grow_.8s_ease-out] rounded-full bg-ink" style={{ width: `${l.funded}%` }} />
          </div>
          <p className="mt-1.5 text-[10px] text-muted">{t("Min. investment", "ลงทุนขั้นต่ำ")} <span className="font-medium text-ink">{money(p.minInvest)}</span></p>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-[15px] font-semibold">
            {money(p.price, { short: true })} <span className="text-[11px] font-medium text-gain">({p.yield}%)</span>
          </p>
          <button
            onClick={() => openInvest(p.id)}
            className="rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-black"
          >
            {t("Invest now", "ลงทุนเลย")}
          </button>
        </div>
      </div>
    </div>
  );
}
