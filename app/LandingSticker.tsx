"use client";

import type { ReactNode } from "react";
import { useReveal } from "@/components/marketing/useReveal";

export type StickerHue = "amber" | "coral" | "pink" | "violet" | "cyan" | "paper";

export function Sticker({ hue, tilt, children }: { hue: StickerHue; tilt?: "right"; children: ReactNode }) {
  const { ref, reveal } = useReveal<HTMLSpanElement>(0.9);
  return (
    <span ref={ref} className="mb-sticker" data-hue={hue} data-tilt={tilt} data-reveal={reveal}>
      {children}
    </span>
  );
}
