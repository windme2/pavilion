import type { ReactNode } from "react";

export function LocalizedText({ en, th }: { en: ReactNode; th: ReactNode }) {
  return (
    <span className="localized-text inline-grid min-w-0 max-w-full align-baseline">
      <span lang="en" className="col-start-1 row-start-1 min-w-0">{en}</span>
      <span lang="th" className="col-start-1 row-start-1 min-w-0">{th}</span>
    </span>
  );
}
