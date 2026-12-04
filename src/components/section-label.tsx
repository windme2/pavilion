export function SectionLabel({ n, children, dark }: { n: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase ${dark ? "text-white/70" : "text-ink/60"}`}
    >
      <span className="grid h-5 min-w-5 place-items-center rounded-md bg-accent px-1 text-[10px] tracking-normal text-white">{n}</span>
      {children}
    </span>
  );
}
