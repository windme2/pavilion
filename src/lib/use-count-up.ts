"use client";

import { useEffect, useRef, useState } from "react";

export function useCountUp() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const element = ref.current;
    if (!element || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const animate = (now: number) => {
        const elapsed = Math.min(1, Math.max(0, (now - start) / 1200));
        setProgress(1 - (1 - elapsed) ** 2);
        if (elapsed < 1) frame = requestAnimationFrame(animate);
      };
      setProgress(0);
      frame = requestAnimationFrame(animate);
    }, { threshold: 0.25 });
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return { ref, progress };
}
