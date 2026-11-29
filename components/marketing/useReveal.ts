"use client";

import { useEffect, useRef, useState } from "react";

type Reveal = "armed" | "in";

/** Marks an element "armed" while it is below the fold and "in" once it has been seen, so CSS can play its entrance once. */
export function useReveal<T extends Element>(threshold = 0.6) {
  const ref = useRef<T>(null);
  const [reveal, setReveal] = useState<Reveal | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReveal("in");
          observer.disconnect();
        } else {
          setReveal((r) => r ?? "armed");
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, reveal };
}
