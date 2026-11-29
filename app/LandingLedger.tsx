"use client";

import { useState } from "react";
import { m, type Transition, type Variants } from "framer-motion";
import { Receipt } from "lucide-react";
import { StatusBadge, type StatusTone } from "@/components/ds/StatusBadge";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { formatFull, formatFullCurrency } from "@/lib/format";
import { CLIP_STATUS, type Clip, type ClipStatus } from "./landingClips";
import { CountUp } from "./LandingMotion";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const TOTALS_DURATION = 1.2;

const TONE: Record<ClipStatus, StatusTone> = {
  live: "success",
  review: "warning",
  changes: "danger",
  paid: "success",
};

const VIEWPORT = { once: true, amount: 0.35 };
const BODY_VARIANTS: Variants = { rest: {}, shown: { transition: { staggerChildren: 0.09 } } };
const ROW_VARIANTS: Variants = { rest: { opacity: 0, y: 18 }, shown: { opacity: 1, y: 0 } };
const ROW_TRANSITION: Transition = { duration: 0.6, ease: EASE_OUT };
const STAMP_VARIANTS: Variants = {
  rest: { opacity: 0, scale: 1.4, rotate: -8 },
  shown: { opacity: 1, scale: 1, rotate: 0 },
};
const STAMP_TRANSITION: Transition = { delay: 1.1, duration: 0.42, ease: EASE_OUT };

type Row = Pick<Clip, "handle" | "platform" | "status"> & { label: string; posted: string | null; views: number | null; fee: number };

const ROWS: Row[] = [
  { handle: "@test.dances", platform: "TIKTOK", label: "TikTok", posted: "18 Nov", views: 2_412_800, fee: 18_000, status: "paid" },
  { handle: "@demo.creator", platform: "TIKTOK", label: "TikTok", posted: "18 Nov", views: 1_204_300, fee: 12_000, status: "paid" },
  { handle: "@front.row.fan", platform: "TIKTOK", label: "TikTok", posted: "19 Nov", views: 912_500, fee: 10_000, status: "live" },
  { handle: "@sample.sounds", platform: "INSTAGRAM", label: "Instagram", posted: "19 Nov", views: 486_200, fee: 8_000, status: "live" },
  { handle: "@night.owl.edits", platform: "TIKTOK", label: "TikTok", posted: "20 Nov", views: 731_900, fee: 10_000, status: "review" },
  { handle: "@studio.takes", platform: "INSTAGRAM", label: "Instagram", posted: null, views: null, fee: 8_000, status: "changes" },
];

const inr = (n: number) => formatFullCurrency(n, "INR");
const totalViews = ROWS.reduce((s, r) => s + (r.views ?? 0), 0);
const totalFees = ROWS.reduce((s, r) => s + r.fee, 0);
const paid = ROWS.filter((r) => r.status === "paid").reduce((s, r) => s + r.fee, 0);

function Status({ status }: { status: ClipStatus }) {
  const badge = <StatusBadge tone={TONE[status]}>{CLIP_STATUS[status]}</StatusBadge>;
  if (status !== "paid") return badge;
  return (
    <m.span className="mb-ledger-stamp" variants={STAMP_VARIANTS} transition={STAMP_TRANSITION}>
      {badge}
    </m.span>
  );
}

export function Ledger() {
  const [arrived, setArrived] = useState(false);
  return (
    <figure className="cc-section-card mb-app-card mb-ledger">
      <div className="cc-section-card-head">
        <div className="cc-section-card-heading">
          <Receipt aria-hidden="true" className="cc-section-card-icon" strokeWidth={2} />
          <div className="cc-section-card-headtext">
            <p className="cc-section-card-title">Night Shift · launch week</p>
            <p className="cc-section-card-desc">{ROWS.length} creators · one sound</p>
          </div>
        </div>
        <div className="cc-section-card-action">
          <StatusBadge tone="neutral">Demo data</StatusBadge>
        </div>
      </div>
      <table className="mb-ledger-table">
        <thead>
          <tr>
            <th scope="col">Creator</th>
            <th scope="col">Posted</th>
            <th scope="col" data-num>Views</th>
            <th scope="col" data-num>Fee</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <m.tbody
          initial="rest"
          whileInView="shown"
          viewport={VIEWPORT}
          variants={BODY_VARIANTS}
          onViewportEnter={() => setArrived(true)}
        >
          {ROWS.map((r) => (
            <m.tr key={r.handle} variants={ROW_VARIANTS} transition={ROW_TRANSITION}>
              <th scope="row">
                <span className="mb-ledger-who">
                  <span className="mb-ledger-glyph" title={r.label}>
                    <PlatformGlyph platform={r.platform} size="0.9375rem" />
                  </span>
                  {r.handle}
                </span>
              </th>
              <td data-label="Posted">{r.posted ?? "Not yet"}</td>
              <td data-num data-label="Views">{r.views == null ? "—" : formatFull(r.views)}</td>
              <td data-num data-label="Fee">{inr(r.fee)}</td>
              <td data-label="Status">
                <Status status={r.status} />
              </td>
            </m.tr>
          ))}
        </m.tbody>
        <tfoot>
          <tr>
            <th scope="row">{ROWS.length} posts</th>
            <td data-label="Posted" />
            <td data-num data-label="Views">
              <CountUp value={arrived ? totalViews : 0} format={formatFull} duration={TOTALS_DURATION} />
            </td>
            <td data-num data-label="Fee">
              <CountUp value={arrived ? totalFees : 0} format={inr} duration={TOTALS_DURATION} />
            </td>
            <td data-label="Status">
              <CountUp value={arrived ? paid : 0} format={inr} duration={TOTALS_DURATION} /> paid
            </td>
          </tr>
        </tfoot>
      </table>
    </figure>
  );
}
