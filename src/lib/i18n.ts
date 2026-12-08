"use client";

import { useCallback } from "react";
import { actions, useStore, type Lang } from "./store";
import { formatMoney } from "./utils";

export function useLang() {
  const { lang } = useStore();
  const isTh = lang === "th";
  const t = useCallback((en: string, th: string) => (isTh ? th : en), [isTh]);
  const setLang = useCallback((next: Lang) => actions.setLang(next), []);
  const toggleLang = useCallback(() => actions.setLang(isTh ? "en" : "th"), [isTh]);
  /** Format a THB amount: $ in English, ฿ in Thai. */
  const money = useCallback(
    (thb: number, options?: { short?: boolean; signed?: boolean }) => formatMoney(thb, lang, options),
    [lang],
  );
  return { lang, isTh, t, money, setLang, toggleLang };
}
