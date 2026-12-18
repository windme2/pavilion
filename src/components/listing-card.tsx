"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bath, BedDouble, Heart, MapPin, Maximize, Scale, Star } from "lucide-react";
import { AREA_LABELS_TH, PROPERTY_TYPE_LABELS_TH, type Property } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { live, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useUi } from "./app-provider";
import { Money } from "./money";

export function ListingCard({
  p,
  compared,
  onToggleCompare,
  eager,
}: {
  p: Property;
  eager?: boolean;
  compared?: boolean;
  onToggleCompare?: (id: string) => void;
}) {
  const s = useStore();
  const { isTh, t } = useLang();
  const { toggleSave, openInvest } = useUi();
  const l = live(p, s);
  const saved = s.saved.includes(p.id);

  return (
    <article
      className={cn(
        "group relative animate-[fadeIn_.4s_ease] rounded-2xl bg-white p-2 ring-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgba(0,0,0,0.2)]",
        compared ? "ring-2 ring-ink" : "ring-black/[0.04]",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <Image
          src={p.images[0]}
          alt={p.title}
          fill
          sizes="(min-width:1024px) 280px, (min-width:640px) 45vw, 90vw"
          loading={eager ? "eager" : undefined}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-x-2 top-2 z-10 flex items-center justify-between">
          <span className="rounded-md bg-white/90 px-2 py-0.5 text-[10px] leading-4 font-semibold backdrop-blur">
            {l.mine > 0 ? t("Owned", "ลงทุนแล้ว") : p.isNew ? t("New", "ใหม่") : t(p.type, PROPERTY_TYPE_LABELS_TH[p.type])}
          </span>
          <div className="flex items-center gap-1.5">
            {onToggleCompare && (
              <button
                onClick={() => onToggleCompare(p.id)}
                aria-label={compared ? t("Remove from comparison", "นำออกจากรายการเปรียบเทียบ") : t("Compare property", "เปรียบเทียบทรัพย์")}
                aria-pressed={compared}
                title={compared ? t("Remove from comparison", "นำออกจากรายการเปรียบเทียบ") : t("Compare", "เปรียบเทียบ")}
                className={cn(
                  "grid size-11 place-items-center sm:size-9 rounded-full backdrop-blur transition-transform hover:scale-110",
                  compared ? "bg-ink text-white" : "bg-white/90 text-ink",
                )}
              >
                <Scale className="size-3.5" />
              </button>
            )}
            <button
              onClick={() => toggleSave(p.id)}
              aria-label={saved ? t("Remove from saved", "นำออกจากรายการบันทึก") : t("Save property", "บันทึกทรัพย์")}
              aria-pressed={saved}
              className="grid size-11 place-items-center sm:size-9 rounded-full bg-white/90 backdrop-blur transition-transform hover:scale-110"
            >
              <Heart className={cn("size-3.5", saved && "fill-accent text-accent")} />
            </button>
          </div>
        </div>
        <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
          {t(`${p.yield}% est. yield`, `ผลตอบแทนประมาณ ${p.yield}%`)}
        </span>
      </div>

      <div className="px-1.5 pt-3 pb-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[14px] leading-snug font-semibold tracking-tight">
            {/* stretched link: the whole card opens the detail page */}
            <Link href={`/properties/${p.id}`} className="after:absolute after:inset-0">
              {p.title}
            </Link>
          </h3>
          <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-medium">
            <Star className="size-3 fill-amber-400 text-amber-400" /> {p.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
          <MapPin className="size-3" /> {isTh ? AREA_LABELS_TH[p.area] ?? p.area : p.location}
        </p>
        <div className="mt-2.5 flex items-center gap-2 text-[10px] text-ink/80">
          <span className="flex items-center gap-1"><Maximize className="size-3" />{p.sqm} {t("m²", "ตร.ม.")}</span>
          <span className="h-3 w-px bg-line" />
          <span className="flex items-center gap-1"><BedDouble className="size-3" />{p.beds} {t("bed", "ห้องนอน")}</span>
          <span className="h-3 w-px bg-line" />
          <span className="flex items-center gap-1"><Bath className="size-3" />{p.baths} {t("bath", "ห้องน้ำ")}</span>
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-[10px] text-muted">
            <span>{t(`${Math.round(l.funded)}% funded`, `ระดมทุนแล้ว ${Math.round(l.funded)}%`)}</span>
            <span>{t(`${l.investors} investors`, `นักลงทุน ${l.investors} คน`)}</span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-canvas">
            <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${l.funded}%` }} />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <div>
            <p className="text-[10px] text-muted">{t("Property value", "มูลค่าทรัพย์")}</p>
            <p className="text-[14px] font-semibold"><Money amount={p.price} short /></p>
          </div>
          <button
            onClick={() => openInvest(p.id)}
            aria-label={t(`Invest in ${p.title}`, `ลงทุนใน ${p.title}`)}
            className="relative z-10 flex min-h-11 items-center gap-1 rounded-full bg-canvas px-4 text-[13px] font-medium transition-colors group-hover:bg-ink group-hover:text-white"
          >
            {t("Invest", "ลงทุน")} <ArrowUpRight className="size-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
