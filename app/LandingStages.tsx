"use client";

import { memo, useCallback, useEffect, useState, type ReactNode } from "react";
import { animate, m, useMotionValue, useTransform } from "framer-motion";
import { Banknote, CalendarDays, Check, IndianRupee, Play, Send, type LucideIcon } from "lucide-react";
import { Sparkline } from "@/components/ds/Sparkline";
import { StatusBadge, type StatusTone } from "@/components/ds/StatusBadge";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { formatCompact, formatFull, formatFullCurrency } from "@/lib/format";
import { clipById, type ClipHue } from "./landingClips";
import { ClipCard } from "./LandingClip";
import { CountUp, useRun } from "./LandingMotion";

type StageKey = "pitch" | "brief" | "live" | "track" | "pay";

type Handoff = { at: number; id: string; label: string; icon: LucideIcon };

type Stage = {
  key: StageKey;
  name: string;
  lead: string;
  hue: ClipHue;
  last: number;
  stepMs: number;
  handoffs: Handoff[];
};

const STAGES: Stage[] = [
  {
    key: "pitch",
    name: "Pitch",
    lead: "Creators send their rate. The agency builds the shortlist.",
    hue: "amber",
    last: 3,
    stepMs: 1100,
    handoffs: [{ at: 1, id: "proposal", label: "Proposal · ₹12,000", icon: Send }],
  },
  {
    key: "brief",
    name: "Brief",
    lead: "One offer carries the deliverable, the rate and the date. The creator accepts or counters.",
    hue: "coral",
    last: 3,
    stepMs: 1100,
    handoffs: [
      { at: 1, id: "offer", label: "Offer · ₹12,000", icon: Send },
      { at: 3, id: "accept", label: "Accepted", icon: Check },
    ],
  },
  {
    key: "live",
    name: "Live",
    lead: "The creator posts from their own account. The post lands on the agency's board, no screenshots.",
    hue: "pink",
    last: 2,
    stepMs: 1200,
    handoffs: [{ at: 1, id: "post", label: "New post", icon: Play }],
  },
  {
    key: "track",
    name: "Track",
    lead: "Views, likes and comments come from the platform. Both sides read the same numbers.",
    hue: "violet",
    last: 1,
    stepMs: 700,
    handoffs: [],
  },
  {
    key: "pay",
    name: "Pay",
    lead: "One approval from the agency. Every creator sees it on their own screen.",
    hue: "cyan",
    last: 2,
    stepMs: 1200,
    handoffs: [{ at: 1, id: "pay", label: "Paid · ₹12,000", icon: Banknote }],
  },
];

const FLIGHT_S = 0.95;

const POSTED_CLIP = clipById("demo-drop");
const TREND = [3, 5, 9, 14, 22, 31, 38, 44, 48];
const PLATFORM_VIEWS = [
  { key: "TIKTOK", label: "TikTok", views: 5_261_500, tone: "a" },
  { key: "INSTAGRAM", label: "Instagram", views: 486_200, tone: "b" },
];
const VIEWS_TOTAL = PLATFORM_VIEWS.reduce((sum, p) => sum + p.views, 0);

const inr = (n: number) => formatFullCurrency(n, "INR");
const on = (yes: boolean) => (yes ? "" : undefined);

type Person = { initials: string; handle: string; hue: ClipHue };

const TD: Person = { initials: "TD", handle: "@test.dances", hue: "pink" };
const SS: Person = { initials: "SS", handle: "@sample.sounds", hue: "coral" };
const DC: Person = { initials: "DC", handle: "@demo.creator", hue: "amber" };
const FR: Person = { initials: "FR", handle: "@front.row.fan", hue: "cyan" };

type RowProps = {
  who: Person;
  sub: string;
  figure: string;
  badge: string;
  tone: StatusTone;
  waiting?: boolean;
  changed?: boolean;
  to?: string;
};

const Row = memo(function Row({ who, sub, figure, badge, tone, waiting = false, changed = false, to }: RowProps) {
  return (
    <li className="mb-mini-row" data-wait={on(waiting)} data-to={to}>
      <span className="mb-avatar" data-hue={who.hue}>
        {who.initials}
      </span>
      <span className="mb-mini-meta">
        <b>{who.handle}</b>
        <span>{sub}</span>
      </span>
      <span className="mb-mini-num">{figure}</span>
      <StatusBadge key={badge} tone={tone} className={changed ? "mb-pop" : undefined}>
        {badge}
      </StatusBadge>
    </li>
  );
});

function Desk({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-screen" data-side="agency">
      <span className="mb-who" data-side="agency">
        Agency
      </span>
      <div className="mb-desk">
        <p className="mb-pane-head">
          <span className="mb-pane-title">{title}</span>
          <StatusBadge tone="neutral">Demo data</StatusBadge>
        </p>
        {children}
      </div>
    </div>
  );
}

function Phone({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-screen" data-side="creator">
      <span className="mb-who" data-side="creator">
        Creator
      </span>
      <div className="mb-phone">
        <div className="mb-phone-screen">
          <p className="mb-pane-head">
            <span className="mb-pane-title">{title}</span>
          </p>
          {children}
        </div>
      </div>
    </div>
  );
}

function Terms() {
  return (
    <ul className="mb-terms">
      <li>
        <Check size={14} />1 TikTok video
      </li>
      <li>
        <IndianRupee size={14} />
        12,000
      </li>
      <li>
        <CalendarDays size={14} />
        Due 18 Nov
      </li>
    </ul>
  );
}

function PitchScreens({ step }: { step: number }) {
  const approved = 1 + (step >= 2 ? 1 : 0) + (step >= 3 ? 1 : 0);
  return (
    <>
      <Desk title="Shortlist">
        <p className="mb-tally-line">
          <b>{approved}</b> of 3 approved
        </p>
        <ul className="mb-mini">
          <Row who={TD} sub="TikTok · 410K followers" figure={inr(18_000)} badge="Approved" tone="success" />
          <Row
            who={SS}
            sub="Instagram · 64K followers"
            figure={inr(8_000)}
            badge={step >= 3 ? "Approved" : "Proposed"}
            tone={step >= 3 ? "success" : "neutral"}
            changed={step >= 3}
          />
          <Row
            who={DC}
            sub="TikTok · 182K followers"
            figure={inr(12_000)}
            badge={step >= 2 ? "Approved" : "Proposed"}
            tone={step >= 2 ? "success" : "neutral"}
            waiting={step < 1}
            changed={step >= 2}
            to="proposal"
          />
        </ul>
      </Desk>
      <Phone title="Discover">
        <div className="mb-phone-card">
          <p className="mb-phone-label">Night Shift · launch week</p>
          <p className="mb-phone-line">
            <PlatformGlyph platform="TIKTOK" size="0.875rem" />1 TikTok video
          </p>
          <p className="mb-field">
            <span>Your rate</span>
            <b>{inr(12_000)}</b>
          </p>
          <div className="mb-swap" data-from="proposal">
            <span className="mb-fake-btn" data-on={on(step < 1)}>
              Submit proposal
            </span>
            <span data-on={on(step >= 1)}>
              <StatusBadge tone="success">Proposal sent</StatusBadge>
            </span>
          </div>
        </div>
      </Phone>
    </>
  );
}

function BriefScreens({ step }: { step: number }) {
  return (
    <>
      <Desk title="Offer to @demo.creator">
        <Terms />
        <p className="mb-field">
          <span>Sound</span>
          <b>Night Shift · Demo Artist</b>
        </p>
        <div className="mb-swap" data-from="offer" data-to="accept">
          <span className="mb-fake-btn" data-on={on(step < 1)}>
            Send offer
          </span>
          <span data-on={on(step >= 1 && step < 3)}>
            <StatusBadge tone="info">Sent</StatusBadge>
          </span>
          <span data-on={on(step >= 3)}>
            <StatusBadge tone="success">Accepted</StatusBadge>
          </span>
        </div>
      </Desk>
      <Phone title="Offers">
        <div className="mb-swap mb-swap-fill" data-to="offer">
          <p className="mb-empty" data-on={on(step < 1)}>
            No offers yet
          </p>
          <div className="mb-phone-card" data-on={on(step >= 1)}>
            <p className="mb-phone-label">Demo Agency · Night Shift</p>
            <Terms />
            <div className="mb-swap" data-from="accept">
              <span className="mb-fake-pair" data-on={on(step < 3)}>
                <span className="mb-fake-btn" data-pressed={on(step === 2)}>
                  Accept
                </span>
                <span className="mb-fake-btn" data-variant="quiet">
                  Counter
                </span>
              </span>
              <span data-on={on(step >= 3)}>
                <StatusBadge tone="success">Accepted</StatusBadge>
              </span>
            </div>
          </div>
        </div>
      </Phone>
    </>
  );
}

function LiveScreens({ step }: { step: number }) {
  return (
    <>
      <Desk title="Posts">
        <p className="mb-tally-line">
          <b>{step >= 2 ? 3 : 2}</b> live
        </p>
        <ul className="mb-mini">
          <Row who={TD} sub="TikTok · 18 Nov" figure={formatFull(2_412_800)} badge="Live" tone="success" />
          <Row who={SS} sub="Instagram · 19 Nov" figure={formatFull(486_200)} badge="Live" tone="success" />
          <Row
            who={DC}
            sub="TikTok · just now"
            figure={formatFull(step >= 2 ? 12_480 : 0)}
            badge={step >= 2 ? "Live" : "In review"}
            tone={step >= 2 ? "success" : "warning"}
            waiting={step < 1}
            changed={step >= 2}
            to="post"
          />
        </ul>
      </Desk>
      <Phone title="Your post">
        <div className="mb-phone-clip" data-from="post">
          <ClipCard clip={POSTED_CLIP} views={formatCompact(step >= 2 ? 12_480 : 0)} status="live" />
        </div>
      </Phone>
    </>
  );
}

function TrackScreens({ step }: { step: number }) {
  const done = step >= 1;
  return (
    <>
      <Desk title="Views to date">
        <div className="mb-track-top">
          <p className="mb-big">
            <CountUp value={done ? VIEWS_TOTAL : 5_104_200} format={formatFull} duration={1.4} />
          </p>
          <span className="mb-draw" data-on={on(done)}>
            <Sparkline values={TREND} width={132} height={44} />
          </span>
        </div>
        <ul className="mb-bars">
          {PLATFORM_VIEWS.map((p) => (
            <li key={p.key} className="mb-bar" data-tone={p.tone}>
              <span className="mb-bar-name">
                <PlatformGlyph platform={p.key} size="0.875rem" />
                {p.label}
              </span>
              <span className="mb-bar-track">
                <span style={{ transform: `scaleX(${done ? p.views / VIEWS_TOTAL : 0.04})` }} />
              </span>
              <span className="mb-mini-num">{formatCompact(p.views)}</span>
            </li>
          ))}
        </ul>
      </Desk>
      <Phone title="Your post">
        <div className="mb-phone-card">
          <p className="mb-phone-label">Views</p>
          <p className="mb-phone-figure">
            <CountUp value={done ? 1_204_300 : 1_061_900} format={formatFull} duration={1.4} />
          </p>
        </div>
        <div className="mb-phone-card">
          <p className="mb-field">
            <span>Likes</span>
            <b>
              <CountUp value={done ? 96_400 : 84_100} format={formatFull} duration={1.4} />
            </b>
          </p>
          <p className="mb-field">
            <span>Comments</span>
            <b>
              <CountUp value={done ? 3_120 : 2_760} format={formatFull} duration={1.4} />
            </b>
          </p>
        </div>
      </Phone>
    </>
  );
}

function PayScreens({ step }: { step: number }) {
  const paid = step >= 1;
  const badge = paid ? "Paid" : "Pending";
  const tone: StatusTone = paid ? "success" : "warning";
  return (
    <>
      <Desk title="Payouts">
        <ul className="mb-mini mb-mini-stagger">
          <Row who={TD} sub="TikTok · 2.4M views" figure={inr(18_000)} badge={badge} tone={tone} changed={paid} />
          <Row who={DC} sub="TikTok · 1.2M views" figure={inr(12_000)} badge={badge} tone={tone} changed={paid} />
          <Row who={FR} sub="TikTok · 912K views" figure={inr(10_000)} badge={badge} tone={tone} changed={paid} />
        </ul>
        <div className="mb-swap" data-from="pay">
          <span className="mb-fake-btn" data-on={on(!paid)}>
            Approve 3 payouts
          </span>
          <p className="mb-tally-line" data-on={on(paid)}>
            <b>
              <CountUp value={paid ? 40_000 : 0} format={inr} duration={1} />
            </b>{" "}
            paid
          </p>
        </div>
      </Desk>
      <Phone title="Earnings">
        <div className="mb-phone-card" data-to="pay">
          <p className="mb-phone-label">Night Shift · launch week</p>
          <p className="mb-phone-figure">{inr(12_000)}</p>
          <StatusBadge
            key={step >= 2 ? "paid" : "pending"}
            tone={step >= 2 ? "success" : "warning"}
            className={step >= 2 ? "mb-pop" : undefined}
          >
            {step >= 2 ? "Paid" : "Pending"}
          </StatusBadge>
        </div>
        <p className="mb-phone-toast" data-wait={on(step < 2)}>
          <Check size={14} strokeWidth={2.5} />
          Payout approved
        </p>
      </Phone>
    </>
  );
}

function Screens({ stage, step }: { stage: StageKey; step: number }) {
  if (stage === "pitch") return <PitchScreens step={step} />;
  if (stage === "brief") return <BriefScreens step={step} />;
  if (stage === "live") return <LiveScreens step={step} />;
  if (stage === "track") return <TrackScreens step={step} />;
  return <PayScreens step={step} />;
}

type Flight = { key: number; label: string; icon: LucideIcon; from: Point; to: Point };
type Point = { x: number; y: number };

function centre(el: Element, box: DOMRect): Point {
  const r = el.getBoundingClientRect();
  return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
}

function bend(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (Math.abs(dy) > Math.abs(dx) ? nx > 0 : ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const lift = Math.min(110, len * 0.42);
  return { x: (from.x + to.x) / 2 + nx * lift, y: (from.y + to.y) / 2 + ny * lift };
}

const along = (t: number, a: number, c: number, b: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;

function HandoffFlight({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const { from, to } = flight;
  const via = bend(from, to);
  const t = useMotionValue(0);
  const x = useTransform(t, (v) => along(v, from.x, via.x, to.x));
  const y = useTransform(t, (v) => along(v, from.y, via.y, to.y));
  const opacity = useTransform(t, [0, 0.12, 0.86, 1], [0, 1, 1, 0]);
  const scale = useTransform(t, [0, 0.2, 0.86, 1], [0.55, 1, 1, 0.8]);
  const trail = useTransform(t, [0, 0.7, 1], [0.55, 0.55, 0]);
  const Icon = flight.icon;

  useEffect(() => {
    const controls = animate(t, 1, { duration: FLIGHT_S, ease: [0.65, 0, 0.35, 1], onComplete: onDone });
    return () => controls.stop();
  }, [t, onDone]);

  return (
    <>
      <svg className="mb-handoff-line">
        <m.path
          d={`M${from.x} ${from.y} Q${via.x} ${via.y} ${to.x} ${to.y}`}
          style={{ pathLength: t, opacity: trail }}
        />
      </svg>
      <m.span className="mb-handoff" style={{ x, y, opacity, scale }}>
        <span className="mb-handoff-pill">
          <Icon size={13} strokeWidth={2.5} />
          {flight.label}
        </span>
      </m.span>
    </>
  );
}

function StageCard({ stage, index }: { stage: Stage; index: number }) {
  const [flight, setFlight] = useState<Flight | null>(null);
  const launch = useCallback(
    (step: number, screens: HTMLDivElement) => {
      const handoff = stage.handoffs.find((h) => h.at === step);
      if (!handoff) return;
      const source = screens.querySelector(`[data-from="${handoff.id}"]`);
      const target = screens.querySelector(`[data-to="${handoff.id}"]`);
      if (!source || !target) return;
      const box = screens.getBoundingClientRect();
      setFlight({
        key: Date.now(),
        label: handoff.label,
        icon: handoff.icon,
        from: centre(source, box),
        to: centre(target, box),
      });
    },
    [stage],
  );
  const land = useCallback(() => setFlight(null), []);
  const { step, card, screens } = useRun<HTMLLIElement, HTMLDivElement>(stage.last, stage.stepMs, launch);
  return (
    <li ref={card} id={`stage-${stage.key}`} className="mb-stage" data-hue={stage.hue}>
      <div className="mb-stage-copy">
        <span className="mb-stage-n" aria-hidden>
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 className="mb-stage-name">{stage.name}</h3>
        <p className="mb-stage-lead">{stage.lead}</p>
      </div>
      <div ref={screens} className="mb-stage-screens" aria-hidden>
        <Screens stage={stage.key} step={step} />
        {flight && <HandoffFlight key={flight.key} flight={flight} onDone={land} />}
      </div>
    </li>
  );
}

export function LandingStages() {
  return (
    <ol className="mb-stages">
      {STAGES.map((stage, i) => (
        <StageCard key={stage.key} stage={stage} index={i} />
      ))}
    </ol>
  );
}
