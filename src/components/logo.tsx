import Link from "next/link";
import type { ComponentProps } from "react";

/** A house split into three equal shares: one property, many owners. */
export const LOGO_PATH =
  "M0 19L0 7.5L5.6 3.86L5.6 19ZM7.2 19L7.2 2.82L10 1L12.8 2.82L12.8 19ZM14.4 19L14.4 3.86L20 7.5L20 19Z";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <path d={LOGO_PATH} fill="currentColor" />
    </svg>
  );
}

export function Logo({ href = "/", onNavigate }: Partial<Pick<ComponentProps<typeof Link>, "href" | "onNavigate">>) {
  return (
    <Link href={href} onNavigate={onNavigate} className="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
      <LogoMark className="size-4.5 -translate-y-px" />
      Pavilion
    </Link>
  );
}
