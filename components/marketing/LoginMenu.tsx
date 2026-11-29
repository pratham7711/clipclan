"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export function LoginMenu() {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onPointer = (e: PointerEvent) => {
      if (el.open && !el.contains(e.target as Node)) el.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!el.open || e.key !== "Escape") return;
      el.open = false;
      el.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <details ref={ref} className="mb-login">
      <summary className="mb-nav-link mb-nav-signin">
        Sign in
        <ChevronDown size={14} aria-hidden />
      </summary>
      <div className="mb-login-menu">
        <Link href="/login">Agency sign in</Link>
        <Link href="/portal/login">Creator sign in</Link>
      </div>
    </details>
  );
}
