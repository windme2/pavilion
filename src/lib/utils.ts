import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const THB_PER_USD = 35;

/** ฿12,345 */
export function baht(n: number) {
  return `${n < 0 ? "-" : ""}฿${numFmt.format(Math.abs(Math.round(n)))}`;
}

/** ฿38.5M / ฿250K */
export function bahtShort(n: number) {
  if (n >= 1_000_000) return `฿${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `฿${+(n / 1_000).toFixed(1)}K`;
  return baht(n);
}

/** Format an already-converted value in USD ($) or THB (฿). */
export function formatCurrency(value: number, currency: "USD" | "THB", short = false, signed = false) {
  const sym = currency === "USD" ? "$" : "฿";
  const sign = value < 0 ? "−" : signed && value > 0 ? "+" : "";
  const abs = Math.abs(value);
  if (short) {
    if (abs >= 1_000_000) return `${sign}${sym}${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}${sym}${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`;
  }
  return `${sign}${sym}${numFmt.format(Math.round(abs))}`;
}

export function formatDate(iso: string, locale = "en-GB") {
  return new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" });
}
