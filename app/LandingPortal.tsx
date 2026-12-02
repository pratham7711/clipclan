"use client";

import { useState, type ReactNode } from "react";
import { CalendarDays, Check, IndianRupee } from "lucide-react";
import { Button } from "@/components/ds/Button";
import { StatusBadge } from "@/components/ds/StatusBadge";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { formatFull, formatFullCurrency } from "@/lib/format";

type Tab = "discover" | "offers" | "posts";

const TABS: { key: Tab; label: string; line: string }[] = [
  {
    key: "discover",
    label: "Discover",
    line: "Open campaigns, with your rate.",
  },
  { key: "offers", label: "Offers", line: "Accept the terms or counter." },
  {
    key: "posts",
    label: "Posts",
    line: "The views on every post you made.",
  },
];

const OPEN: {
  id: string;
  name: string;
  platform: string;
  ask: string;
  rate: number;
}[] = [
  {
    id: "night-shift",
    name: "Night Shift · launch week",
    platform: "TIKTOK",
    ask: "1 TikTok video",
    rate: 12_000,
  },
  {
    id: "summer-single",
    name: "Summer single launch",
    platform: "INSTAGRAM",
    ask: "1 Instagram reel",
    rate: 8_000,
  },
];

const POSTED: { name: string; views: number | null; live: boolean }[] = [
  { name: "Night Shift · launch week", views: 1_204_300, live: true },
  { name: "Summer single launch", views: null, live: false },
];

const inr = (n: number) => formatFullCurrency(n, "INR");
const viewsTotal = POSTED.reduce((sum, p) => sum + (p.views ?? 0), 0);

export function PortalDemo({
  intro,
  actions,
}: {
  intro: ReactNode;
  actions: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("discover");
  const [proposed, setProposed] = useState<Record<string, boolean>>({});
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="mb-creators">
      <figure className="mb-portal">
        <div className="mb-phone" data-size="lg">
          <div className="mb-phone-screen">
            <p className="mb-phone-user">
              <span className="mb-avatar" data-hue="amber" aria-hidden>
                DC
              </span>
              @demo.creator
              <StatusBadge tone="neutral">Demo data</StatusBadge>
            </p>

            <div className="cc-segmented mb-seg mb-portal-tabs" aria-hidden>
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  tabIndex={-1}
                  className="cc-segmented-btn"
                  aria-pressed={tab === t.key}
                  onClick={() => setTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "discover" &&
              OPEN.map((c) => (
                <div key={c.id} className="mb-phone-card">
                  <p className="mb-phone-label">{c.name}</p>
                  <p className="mb-phone-line">
                    <PlatformGlyph platform={c.platform} size="0.9375rem" />
                    {c.ask}
                  </p>
                  <p className="mb-field">
                    <span>Your rate</span>
                    <b>{inr(c.rate)}</b>
                  </p>
                  <Button
                    size="sm"
                    variant={proposed[c.id] ? "secondary" : "primary"}
                    aria-pressed={Boolean(proposed[c.id])}
                    iconLeft={
                      proposed[c.id] ? (
                        <Check size={15} aria-hidden="true" />
                      ) : undefined
                    }
                    onClick={() =>
                      setProposed((p) => ({ ...p, [c.id]: !p[c.id] }))
                    }
                  >
                    {proposed[c.id] ? "Proposal sent" : "Submit proposal"}
                    <span className="sr-only"> for {c.name}</span>
                  </Button>
                </div>
              ))}

            {tab === "offers" && (
              <div className="mb-phone-card">
                <p className="mb-phone-label">Demo Agency · Night Shift</p>
                <ul className="mb-terms">
                  <li>
                    <Check size={14} aria-hidden />1 TikTok video
                  </li>
                  <li>
                    <IndianRupee size={14} aria-hidden />
                    12,000
                  </li>
                  <li>
                    <CalendarDays size={14} aria-hidden />
                    Due 18 Nov
                  </li>
                </ul>
                <Button
                  size="sm"
                  variant={accepted ? "secondary" : "primary"}
                  aria-pressed={accepted}
                  iconLeft={
                    accepted ? (
                      <Check size={15} aria-hidden="true" />
                    ) : undefined
                  }
                  onClick={() => setAccepted((a) => !a)}
                >
                  {accepted ? "Accepted" : "Accept"}
                  <span className="sr-only"> the offer</span>
                </Button>
              </div>
            )}

            {tab === "posts" && (
              <>
                <div className="mb-phone-card">
                  <p className="mb-phone-label">Views to date</p>
                  <p className="mb-phone-figure">{formatFull(viewsTotal)}</p>
                </div>
                <div className="mb-phone-card">
                  {POSTED.map((p) => (
                    <p key={p.name} className="mb-earned">
                      <span>{p.name}</span>
                      <b>{p.views == null ? "—" : formatFull(p.views)}</b>
                      <StatusBadge tone={p.live ? "success" : "warning"}>
                        {p.live ? "Live" : "Not posted"}
                      </StatusBadge>
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </figure>
      <div className="mb-creators-copy">
        {intro}
        <ul className="mb-points" aria-label="Creator portal screen">
          {TABS.map((t) => (
            <li key={t.key}>
              <button
                type="button"
                className="mb-point"
                aria-pressed={tab === t.key}
                onClick={() => setTab(t.key)}
              >
                <span className="mb-point-name">{t.label}</span>
                <span className="mb-point-line">{t.line}</span>
              </button>
            </li>
          ))}
        </ul>
        {actions}
      </div>
    </div>
  );
}
