"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { actions, useStore } from "@/lib/store";
import { getProperty } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AuthDialog, type AuthMode } from "./auth-dialog";
import { InvestDialog } from "./invest-dialog";

type AuthOpts = { mode?: AuthMode; email?: string; then?: () => void };
type Toast = { id: number; text: string; tone: "success" | "info" };

type Ui = {
  openAuth: (opts?: AuthOpts) => void;
  openInvest: (propertyId: string, initialAmount?: number) => void;
  toggleSave: (propertyId: string) => void;
  toast: (text: string, tone?: Toast["tone"]) => void;
};

const UiContext = createContext<Ui | null>(null);

export function useUi() {
  const ui = useContext(UiContext);
  if (!ui) throw new Error("useUi must be used inside <AppProvider>");
  return ui;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useStore();
  const { lang, t } = useLang();
  const [auth, setAuth] = useState<(AuthOpts & { key: number }) | null>(null);
  const [investment, setInvestment] = useState<{ propertyId: string; initialAmount?: number } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextToast = useRef(0);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = ++nextToast.current;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const openAuth = useCallback((opts: AuthOpts = {}) => setAuth({ ...opts, key: Date.now() }), []);

  const openInvest = useCallback(
    (propertyId: string, initialAmount?: number) => {
      const selection = { propertyId, initialAmount };
      if (user) return setInvestment(selection);
      openAuth({ mode: "signup", then: () => setInvestment(selection) });
    },
    [user, openAuth],
  );

  const toggleSave = useCallback(
    (id: string) => {
      const saved = actions.toggleSave(id);
      const title = getProperty(id)?.title ?? "Property";
      toast(
        saved ? t(`${title} saved`, `บันทึก ${title} แล้ว`) : t(`${title} removed from saved`, `นำ ${title} ออกจากรายการบันทึกแล้ว`),
        saved ? "success" : "info",
      );
    },
    [t, toast],
  );

  const ui = useMemo(() => ({ openAuth, openInvest, toggleSave, toast }), [openAuth, openInvest, toggleSave, toast]);

  return (
    <UiContext.Provider value={ui}>
      {children}
      {auth && (
        <AuthDialog
          key={auth.key}
          initialMode={auth.mode ?? "login"}
          initialEmail={auth.email}
          onClose={() => setAuth(null)}
          onDone={(name) => {
            const then = auth.then;
            setAuth(null);
            toast(t(`Welcome, ${name.split(" ")[0]}!`, `ยินดีต้อนรับ คุณ${name.split(" ")[0]}`));
            then?.();
          }}
        />
      )}
      {investment && <InvestDialog key={investment.propertyId} {...investment} onClose={() => setInvestment(null)} />}
      <div className="pointer-events-none fixed inset-x-0 top-[4.5rem] z-[200] flex flex-col items-center gap-2 px-4 lg:top-auto lg:bottom-5" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex animate-[toast-in_.3s_ease] items-center gap-2 rounded-full bg-ink py-2.5 pr-5 pl-3.5 text-[13px] font-medium text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)]"
          >
            {t.tone === "success" ? (
              <CheckCircle2 className={cn("size-4 text-gain")} />
            ) : (
              <Info className="size-4 text-white/70" />
            )}
            {t.text}
          </div>
        ))}
      </div>
    </UiContext.Provider>
  );
}
