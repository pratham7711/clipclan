"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, FileText, ListChecks } from "lucide-react";
import { Skeleton } from "@/components/ds/Skeleton";
import { Card, IconTitle, SectionTitle } from "./ui";

/* Placeholders for the creator app, each drawn inside the element and class
   the loaded text sits in, so the line heights, paddings and borders are the
   loaded ones and nothing moves when the data arrives. */

const INLINE = { display: "inline-block", verticalAlign: "middle" } as const;
const pick = <T,>(list: T[], i: number) => list[i % list.length];

/** A CampaignRow while it loads: the 44px tile, title over agency, the status pill. */
export function CampaignRowSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div className="cc-portal-row" aria-hidden="true">
      <span className="cc-portal-tile" />
      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>
            <Skeleton width={pick(["64%", "52%", "58%"], index)} height={13} style={INLINE} />
          </div>
          <div style={{ fontSize: 13 }}>
            <Skeleton width={pick(["38%", "30%", "42%"], index)} height={10} style={INLINE} />
          </div>
        </div>
        <Skeleton width={68} height={22} radius="var(--cc-r-pill)" />
      </div>
      <ChevronRight size={18} style={{ flex: "none", color: "var(--cc-text-muted)" }} />
    </div>
  );
}

/** A list of campaign rows while it loads, at the list's own 10px gap. */
export function CampaignListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <CampaignRowSkeleton key={i} index={i} />
      ))}
    </div>
  );
}

/** The home hero's facts while they load: three of the white pills, a placeholder in each. */
export function HeroFactsSkeleton() {
  return (
    <ul className="cc-portal-facts" aria-hidden="true">
      {[48, 84, 128].map((w) => (
        <li key={w}>
          <Skeleton width={w} height={11} style={INLINE} />
        </li>
      ))}
    </ul>
  );
}

/** Home under the hero while it loads: the To do card with one row, then Your campaigns. */
export function HomeBodySkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }} aria-hidden="true">
      <Card>
        <SectionTitle>
          <IconTitle icon={ListChecks} tone="orange">To do</IconTitle>
        </SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 4px" }}>
          <span className="cc-portal-tile" data-size="sm" />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 15, fontWeight: 600 }}>
              <Skeleton width="44%" height={13} style={INLINE} />
            </span>
            <span style={{ display: "block", fontSize: 13 }}>
              <Skeleton width="68%" height={10} style={INLINE} />
            </span>
          </span>
        </div>
      </Card>
      <div>
        <SectionTitle>Your campaigns</SectionTitle>
        <CampaignListSkeleton rows={2} />
      </div>
    </div>
  );
}

/** A campaign's cover while it loads: the way back, the artwork, status, title and agency, the facts strip. */
export function CampaignCoverSkeleton() {
  return (
    <header className="portal-cover">
      <Link href="/portal/campaigns" className="portal-cover-back">
        <ChevronLeft size={16} aria-hidden="true" /> Campaigns
      </Link>
      <div className="portal-cover-main" aria-hidden="true">
        <span className="portal-cover-art" style={{ background: "none", boxShadow: "none" }}>
          <Skeleton width="100%" height="100%" radius="inherit" />
        </span>
        <div className="portal-cover-text" style={{ flex: 1 }}>
          <div className="portal-cover-badges">
            <Skeleton width={64} height={22} radius="var(--cc-r-pill)" />
            <Skeleton width={112} height={22} radius="var(--cc-r-pill)" />
          </div>
          <h1 className="portal-cover-title">
            <Skeleton width="72%" height="0.8em" style={INLINE} />
          </h1>
          <div className="portal-cover-org">
            <Skeleton width={120} height={11} style={INLINE} />
          </div>
        </div>
      </div>
      <ul className="portal-cover-facts" aria-hidden="true">
        {[0, 1].map((i) => (
          <li key={i}>
            <span className="portal-cover-fact">
              <Skeleton width={34} height={34} radius={10} style={{ flex: "none" }} />
              <span className="portal-cover-fact-text">
                <strong>
                  <Skeleton width={40} height={13} style={INLINE} />
                </strong>
                <span>
                  <Skeleton width={64} height={10} style={INLINE} />
                </span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </header>
  );
}

/**
 * A campaign's body while it loads, in the page's own grid: the action card
 * on the rail and the brief in the main column (on a phone the brief comes
 * first, as the loaded page orders it).
 */
export function CampaignBodySkeleton() {
  return (
    <div className="portal-campaign-grid" aria-hidden="true">
      <aside className="portal-campaign-rail">
        <div className="portal-slot portal-slot-action">
          <Card>
            <Skeleton width="56%" height={16} />
            <Skeleton width="100%" height={44} radius="var(--cc-r-control)" style={{ marginTop: 16 }} />
          </Card>
        </div>
      </aside>
      <div className="portal-campaign-main">
        <div className="portal-slot portal-slot-brief">
          <Card>
            <SectionTitle>
              <IconTitle icon={FileText} tone="violet">What to make</IconTitle>
            </SectionTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {["94%", "88%", "91%", "62%"].map((w) => (
                <Skeleton key={w} width={w} height={13} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
