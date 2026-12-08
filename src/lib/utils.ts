import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const THB_PER_USD = 35;

/** Format an already-converted value in USD ($) or THB (฿). */
export function formatCurrency(value: number, currency: "USD" | "THB", short = false, signed = false) {
  const sym = currency === "USD" ? "$" : "฿";
  const sign = value < 0 ? "−" : signed && value > 0 ? "+" : "";
  const abs = Math.abs(value);
  // Small dollar amounts (monthly rent on a small stake) keep their cents; whole dollars stay whole.
  if (currency === "USD" && abs > 0 && abs < 100 && !short && Math.round(abs * 100) % 100 !== 0) return `${sign}${sym}${abs.toFixed(2)}`;
  if (short) {
    if (abs >= 1_000_000) return `${sign}${sym}${+(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}${sym}${+(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`;
  }
  return `${sign}${sym}${numFmt.format(Math.round(abs))}`;
}

/** Format a THB amount in the currency for this language: US dollars in English, baht in Thai. */
export function formatMoney(thb: number, lang: "en" | "th", { short = false, signed = false } = {}) {
  return lang === "th" ? formatCurrency(thb, "THB", short, signed) : formatCurrency(thb / THB_PER_USD, "USD", short, signed);
}

/** A THB amount in dollars, for English copy that never shows Thai. */
export function usd(thb: number, short = false) {
  return formatCurrency(thb / THB_PER_USD, "USD", short);
}

export function formatDate(iso: string, locale = "en-GB") {
  return new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" });
}
