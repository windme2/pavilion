"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { cn, formatCurrency, THB_PER_USD } from "@/lib/utils";

/**
 * Displays a THB base amount in USD ($) when lang="en" and THB (฿) when lang="th",
 * smoothly rolling the displayed number when switching languages or changing amounts.
 */
export function Money({
  amount,
  thb,
  short = false,
  signed = false,
  className,
}: {
  /** Base amount in THB */
  amount?: number;
  /** Alias for base amount in THB */
  thb?: number;
  short?: boolean;
  signed?: boolean;
  className?: string;
}) {
  const { lang } = useLang();
  const baseThb = amount ?? thb ?? 0;
  const currency = lang === "th" ? "THB" : "USD";
  const target = currency === "USD" ? baseThb / THB_PER_USD : baseThb;

  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const from = currentRef.current;
    const to = target;
    if (Math.abs(to - from) < 0.01) {
      currentRef.current = to;
      return;
    }

    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      currentRef.current = to;
      const frame = requestAnimationFrame(() => setDisplay(to));
      return () => cancelAnimationFrame(frame);
    }

    const duration = 420;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - p) ** 3; // easeOutCubic
      const next = from + (to - from) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (p < 1) raf = requestAnimationFrame(tick);
      else currentRef.current = to;
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span className={cn("tabular-nums", className)}>
      {formatCurrency(display, currency, short, signed)}
    </span>
  );
}
