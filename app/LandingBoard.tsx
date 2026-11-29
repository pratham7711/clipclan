"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Check, Pause, Play } from "lucide-react";
import { StatusBadge } from "@/components/ds/StatusBadge";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { formatCompact, formatFull, formatFullCurrency } from "@/lib/format";
import { clipById, type ClipStatus } from "./landingClips";
import { ClipCard } from "./LandingClip";
import { CountUp } from "./LandingMotion";

const STAGES = ["Pitch", "Brief", "Live", "Track", "Pay"];
const STAGE_HUES = ["amber", "coral", "pink", "violet", "cyan"];
const BOARD = ["demo-drop", "test-dances", "night-owl", "sample-hook"].map(clipById);
const CREATOR = "demo-drop";
const POSTS = 6;
const POSTS_OFF_BOARD_LIVE = 1;
const VIEWS_OFF_BOARD = 912_500;
const PAID_BEFORE = 18_000;
const FEE = 12_000;

const TICK_MS = 2200;
const NOTE_MS = 2600;
const AMBIENT_MS = 3600;
const GROWTH_MIN = 0.0015;
const GROWTH_MAX = 0.004;
const STEP_MS = [2400, 2600, 900];
const LAST_STEP = STEP_MS.length;
type Note = { text: string; stage: number; platform?: string };

const NOTES: Note[] = [
  { text: "@night.owl.edits is live", stage: 2, platform: "TIKTOK" },
  { text: `${formatFullCurrency(FEE, "INR")} paid to @demo.creator`, stage: 4 },
  { text: "Proposal from @placeholder.vlogs", stage: 0, platform: "YOUTUBE" },
  { text: "Offer sent to @studio.takes", stage: 1, platform: "INSTAGRAM" },
  { text: "@front.row.fan passed 900K views", stage: 3, platform: "TIKTOK" },
];
const AMBIENT = [2, 3, 4];

const FLIPS: { id: string; to: ClipStatus; note: number }[] = [
  { id: "night-owl", to: "live", note: 0 },
  { id: CREATOR, to: "paid", note: 1 },
];

type Card = { views: number; status: ClipStatus; moved: boolean; flipped: boolean };
type BoardState = {
  cards: Record<string, Card>;
  step: number;
  note: number | null;
  noteId: number;
  ambient: number;
};
type BoardAction =
  | { type: "grow"; factors: Record<string, number> }
  | { type: "step" }
  | { type: "finish" }
  | { type: "ambient" }
  | { type: "quiet"; id: number };

const INITIAL: BoardState = {
  cards: Object.fromEntries(
    BOARD.map((clip) => [clip.id, { views: clip.views, status: clip.status, moved: false, flipped: false }]),
  ),
  step: 0,
  note: null,
  noteId: 0,
  ambient: 0,
};

function advance(state: BoardState): BoardState {
  if (state.step >= LAST_STEP) return state;
  const flip = FLIPS[state.step];
  if (!flip) return { ...state, step: state.step + 1 };
  return {
    ...state,
    cards: { ...state.cards, [flip.id]: { ...state.cards[flip.id], status: flip.to, flipped: true } },
    step: state.step + 1,
    note: flip.note,
    noteId: state.noteId + 1,
  };
}

function boardReducer(state: BoardState, action: BoardAction): BoardState {
  if (action.type === "step") return advance(state);
  if (action.type === "finish") {
    let next = state;
    while (next.step < LAST_STEP) next = advance(next);
    return { ...next, note: null };
  }
  if (action.type === "ambient") {
    return {
      ...state,
      note: AMBIENT[state.ambient % AMBIENT.length],
      noteId: state.noteId + 1,
      ambient: state.ambient + 1,
    };
  }
  if (action.type === "quiet") return action.id === state.noteId ? { ...state, note: null } : state;
  const cards: Record<string, Card> = {};
  for (const [id, card] of Object.entries(state.cards)) {
    const views = card.views + Math.round(card.views * (action.factors[id] ?? 0));
    cards[id] = { ...card, views, moved: card.moved || formatCompact(views) !== formatCompact(card.views) };
  }
  return { ...state, cards };
}

function growthFactors(): Record<string, number> {
  return Object.fromEntries(
    BOARD.map((clip) => [clip.id, GROWTH_MIN + Math.random() * (GROWTH_MAX - GROWTH_MIN)]),
  );
}

const inr = (n: number) => formatFullCurrency(n, "INR");

export function LandingBoard() {
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [state, dispatch] = useReducer(boardReducer, INITIAL);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const running = onScreen && !paused && !reduced;

  useEffect(() => {
    if (!reduced) return;
    const id = window.setTimeout(() => dispatch({ type: "finish" }), 0);
    return () => window.clearTimeout(id);
  }, [reduced]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (!document.hidden) dispatch({ type: "grow", factors: growthFactors() });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running || state.step >= LAST_STEP) return;
    const id = window.setTimeout(() => dispatch({ type: "step" }), STEP_MS[state.step]);
    return () => window.clearTimeout(id);
  }, [running, state.step]);

  const landed = state.step >= LAST_STEP;

  useEffect(() => {
    if (!running || !landed) return;
    const id = window.setInterval(() => {
      if (!document.hidden) dispatch({ type: "ambient" });
    }, AMBIENT_MS);
    return () => window.clearInterval(id);
  }, [running, landed]);

  useEffect(() => {
    if (!running || state.note === null) return;
    const shown = state.noteId;
    const id = window.setTimeout(() => dispatch({ type: "quiet", id: shown }), NOTE_MS);
    return () => window.clearTimeout(id);
  }, [running, state.note, state.noteId]);

  const note = !reduced && state.note !== null ? NOTES[state.note] : null;

  const cards = Object.values(state.cards);
  const views = VIEWS_OFF_BOARD + cards.reduce((sum, c) => sum + c.views, 0);
  const live = POSTS_OFF_BOARD_LIVE + cards.filter((c) => c.status === "live" || c.status === "paid").length;
  const paid = PAID_BEFORE + (state.step >= 2 ? FEE : 0);

  return (
    <div ref={root} className="mb-set">
      <div className="mb-stripes" aria-hidden>
        {STAGES.map((s, i) => (
          <span key={s} data-now={note?.stage === i ? "" : undefined}>
            <b>{s}</b>
          </span>
        ))}
      </div>

      <div className="mb-set-screens" aria-hidden>
        <div className="mb-set-desk">
          <span className="mb-who" data-side="agency">
            Agency
          </span>
          <figure className="cc-section-card mb-app-card mb-board">
            <div className="cc-section-card-head">
              <div className="cc-section-card-heading">
                <div className="cc-section-card-headtext">
                  <p className="cc-section-card-title">Night Shift · launch week</p>
                  <p className="cc-section-card-desc">{POSTS} creators · one sound</p>
                </div>
              </div>
              <div className="cc-section-card-action">
                <StatusBadge tone="neutral">Demo data</StatusBadge>
              </div>
            </div>
            <div className="mb-board-body">
              <dl className="mb-kpis">
                <div>
                  <dt className="cc-metric-label">Views</dt>
                  <dd className="mb-kpi-value">
                    <CountUp value={views} format={formatFull} />
                  </dd>
                </div>
                <div>
                  <dt className="cc-metric-label">Posts live</dt>
                  <dd className="mb-kpi-value">
                    <CountUp value={live} format={String} /> <span className="mb-kpi-of">of {POSTS}</span>
                  </dd>
                </div>
                <div>
                  <dt className="cc-metric-label">Paid out</dt>
                  <dd className="mb-kpi-value">
                    <CountUp value={paid} format={inr} />
                  </dd>
                </div>
              </dl>
              <div className="mb-board-clips">
                {BOARD.map((clip) => {
                  const card = state.cards[clip.id];
                  return (
                    <ClipCard
                      key={clip.id}
                      clip={clip}
                      views={formatCompact(card.views)}
                      status={card.status}
                      moved={card.moved}
                      flipped={card.flipped}
                    />
                  );
                })}
              </div>
            </div>
          </figure>
        </div>

        <div className="mb-set-phone">
          <span className="mb-who" data-side="creator">
            Creator
          </span>
          <div className="mb-phone">
            <div className="mb-phone-screen">
              <p className="mb-phone-user">
                <span className="mb-avatar" data-hue="amber">
                  DC
                </span>
                @demo.creator
              </p>
              <div className="mb-phone-card">
                <p className="mb-phone-label">Night Shift · launch week</p>
                <p className="mb-phone-line">
                  <PlatformGlyph platform="TIKTOK" size="0.875rem" />
                  1 TikTok video
                </p>
                <StatusBadge tone="success">Live</StatusBadge>
              </div>
              <div className="mb-phone-card">
                <p className="mb-phone-label">Views</p>
                <p className="mb-phone-figure">
                  <CountUp value={state.cards[CREATOR].views} format={formatFull} />
                </p>
              </div>
              <div className="mb-phone-card">
                <p className="mb-phone-label">Your fee</p>
                <p className="mb-phone-figure">{inr(FEE)}</p>
                <StatusBadge
                  key={landed ? "paid" : "due"}
                  tone={landed ? "success" : "warning"}
                  className={landed ? "mb-pop" : undefined}
                >
                  {landed ? "Paid" : "Awaiting approval"}
                </StatusBadge>
              </div>
              <p className="mb-phone-toast" data-wait={landed ? undefined : ""}>
                <Check size={14} strokeWidth={2.5} />
                Payout approved
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-set-feed" aria-hidden>
        <AnimatePresence mode="wait">
          {note && (
            <m.p
              key={state.noteId}
              className="mb-feed-note"
              initial={{ opacity: 0, y: 16, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="mb-feed-stage" data-hue={STAGE_HUES[note.stage]}>
                {STAGES[note.stage]}
              </span>
              {note.platform ? (
                <PlatformGlyph platform={note.platform} size="0.8125rem" />
              ) : (
                <Check size={13} strokeWidth={2.5} aria-hidden />
              )}
              <span className="mb-feed-text">{note.text}</span>
            </m.p>
          )}
        </AnimatePresence>
      </div>

      <p className="sr-only">
        Demo: an agency&apos;s campaign board with views, live posts and payouts, beside the creator&apos;s phone
        showing the same campaign, its views and the fee once it is paid.
      </p>

      <button type="button" className="mb-motion-toggle" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
        {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
