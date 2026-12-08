"use client";

import { cloneElement, useEffect, useId, useRef, type InputHTMLAttributes, type ReactElement } from "react";
import { X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Modal({
  open,
  onClose,
  children,
  className,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { t } = useLang();

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const previousFocus = document.activeElement;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none items-end justify-center overflow-clip bg-transparent text-ink open:flex backdrop:bg-black/45 backdrop:backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div
        className={cn(
          "relative max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-h-[92dvh] sm:max-w-[440px] sm:rounded-[24px] sm:p-7 sm:motion-safe:animate-[sheet-in_.3s_cubic-bezier(.2,1,.4,1)]",
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("Close", "ปิด")}
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | null;
  children: ReactElement<InputHTMLAttributes<HTMLInputElement>>;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="block text-[12px] font-medium text-ink/80">{label}</label>
      <div className="mt-1.5">
        {cloneElement(children, { id, "aria-invalid": !!error, "aria-describedby": error ? errorId : undefined })}
      </div>
      {error && <span id={errorId} className="mt-1 block text-[12px] text-accent">{error}</span>}
    </div>
  );
}

export const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-base outline-none transition-shadow placeholder:text-muted/70 focus:border-ink/50 sm:text-[14px]";
