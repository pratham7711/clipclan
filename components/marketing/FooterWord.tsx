"use client";

import { useReveal } from "./useReveal";

export function FooterWord({ name }: { name: string }) {
  const { ref, reveal } = useReveal<HTMLParagraphElement>(0.35);
  return (
    <p ref={ref} className="mb-footer-word" data-reveal={reveal} aria-hidden>
      {Array.from(name.toLowerCase()).map((ch, i) => (
        <span key={i} style={{ transitionDelay: `${i * 45}ms` }}>
          {ch === " " ? " " : ch}
        </span>
      ))}
    </p>
  );
}
