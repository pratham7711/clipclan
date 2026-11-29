"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LazyMotion,
  MotionConfig,
  animate,
  domAnimation,
  m,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const START_AT = 0.75;

/** The homepage's motion features, loaded once; a reduced-motion setting drops movement. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

/** A figure that runs from its old value to its new one when a control changes it. */
export function CountUp({
  value,
  format,
  duration = 0.65,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => format(Math.round(v)));

  useEffect(() => {
    if (reduced) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration, ease: EASE_OUT });
    return () => controls.stop();
  }, [value, reduced, mv, duration]);

  return <m.span>{text}</m.span>;
}

/** A short scripted run: it starts once its screens are in view, steps to `last`, and rewinds when the whole card has left. */
export function useRun<Card extends Element, Screens extends Element>(
  last: number,
  stepMs: number,
  onStep?: (step: number, screens: Screens) => void,
) {
  const reduced = useReducedMotion();
  const card = useRef<Card>(null);
  const screens = useRef<Screens>(null);
  const [run, setRun] = useState({ on: false, step: 0 });

  useEffect(() => {
    const whole = card.current;
    const inner = screens.current;
    if (!whole || !inner) return;
    const tall = inner.getBoundingClientRect().height;
    const start = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setRun((r) => (r.on ? r : { on: true, step: r.step }));
      },
      { threshold: Math.min(START_AT, (0.8 * window.innerHeight) / Math.max(tall, 1)) },
    );
    const rewind = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setRun((r) => (r.on || r.step > 0 ? { on: false, step: 0 } : r));
    });
    start.observe(inner);
    rewind.observe(whole);
    return () => {
      start.disconnect();
      rewind.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!run.on || run.step >= last) return;
    const id = window.setTimeout(
      () => {
        const next = reduced ? last : Math.min(last, run.step + 1);
        setRun({ on: true, step: next });
        if (!reduced && onStep && screens.current) onStep(next, screens.current);
      },
      reduced ? 0 : stepMs,
    );
    return () => window.clearTimeout(id);
  }, [run, last, stepMs, reduced, onStep]);

  return { step: run.step, card, screens };
}
