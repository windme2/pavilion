"use client";

import { useCallback } from "react";
import { actions, useStore, type Lang } from "./store";

export function useLang() {
  const { lang } = useStore();
  const isTh = lang === "th";
  const t = useCallback((en: string, th: string) => (isTh ? th : en), [isTh]);
  const setLang = useCallback((next: Lang) => actions.setLang(next), []);
  const toggleLang = useCallback(() => actions.setLang(isTh ? "en" : "th"), [isTh]);
  return { lang, isTh, t, setLang, toggleLang };
}
