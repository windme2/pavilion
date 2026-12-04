import Link from "next/link";
import type { ComponentProps } from "react";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 18" className={className} aria-hidden>
      <rect x="0" y="7" width="4" height="11" rx="0.5" fill="currentColor" />
      <rect x="5.5" y="3" width="4" height="15" rx="0.5" fill="currentColor" />
      <rect x="11" y="0" width="4" height="18" rx="0.5" fill="currentColor" />
      <rect x="16.5" y="9" width="3.5" height="9" rx="0.5" fill="currentColor" />
    </svg>
  );
}

export function Logo({ href = "/", onNavigate }: Partial<Pick<ComponentProps<typeof Link>, "href" | "onNavigate">>) {
  return (
    <Link href={href} onNavigate={onNavigate} className="flex items-center gap-1.5 text-[17px] font-semibold tracking-tight">
      <LogoMark className="h-[18px] w-5" />
      Pavilion
    </Link>
  );
}
