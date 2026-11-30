"use client";

import { Flag, ListChecks, StickyNote, Tag, User } from "lucide-react";
import { Skeleton } from "@/components/ds/Skeleton";
import { PageHeaderSkeleton, SectionCardSkeleton, TileGridSkeleton } from "@/components/ui/PageSkeleton";
import { responsiveStyles } from "./creatorDetailStyles";

const INLINE = { display: "inline-block", verticalAlign: "middle" } as const;

/* A label card's body while it loads: a row of chips over its picker. */
function LabelBodySkeleton({ chips }: { chips: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {chips > 0 ? (
        <div style={{ display: "flex", gap: 8 }}>
          {Array.from({ length: chips }).map((_, i) => (
            <Skeleton key={i} width={[64, 56, 72][i % 3]} height={28} radius="var(--cc-r-control)" />
          ))}
        </div>
      ) : (
        <Skeleton width={72} height={12} />
      )}
      <Skeleton width={160} height={32} radius="var(--cc-r-control)" />
    </div>
  );
}

/* About's body while it loads: the bio line, then the 2x2 facts grid. */
function AboutBodySkeleton() {
  return (
    <>
      <div className="cd-bio">
        <Skeleton width="72%" height={12} style={INLINE} />
      </div>
      <dl className="cd-facts">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <dt>
              <Skeleton width={[84, 52, 60, 40][i]} height={10} style={INLINE} />
            </dt>
            <dd>
              <Skeleton width={[56, 28, 28, 44][i]} height={12} style={INLINE} />
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/**
 * A creator while it loads: the detail header (avatar, platform chip, the
 * handle line, Edit and the menu), the four tiles, then the section tabs and
 * the Profile tab's two columns -- About and Notes, then Tags, Flags and On
 * lists. Drawn by the route's loading screen and by the page's own wait.
 */
export function CreatorDetailSkeleton() {
  return (
    <div className="rsp-page" aria-busy="true">
      <style>{responsiveStyles}</style>
      <PageHeaderSkeleton back leading badges={1} meta subtitle={false} actions={[80, 36]} />
      <TileGridSkeleton count={4} footer={["line", null, null, "line"]} style={{ marginBottom: 24 }} />
      <div className="cc-tabs" data-variant="underline" role="tablist" aria-hidden="true" style={{ marginBottom: 24 }}>
        {["Profile", "Posts", "Campaigns", "Social accounts"].map((label, i) => (
          <span key={label} className="cc-tab" role="tab" aria-selected={i === 0}>
            {label}
          </span>
        ))}
      </div>
      <div className="cd-profile" aria-hidden="true">
        <div className="cd-profile-col">
          <SectionCardSkeleton title="About" icon={User}>
            <AboutBodySkeleton />
          </SectionCardSkeleton>
          <SectionCardSkeleton title="Notes" icon={StickyNote} lines={1} />
        </div>
        <div className="cd-profile-col">
          <SectionCardSkeleton title="Tags" icon={Tag}>
            <LabelBodySkeleton chips={2} />
          </SectionCardSkeleton>
          <SectionCardSkeleton title="Flags" icon={Flag}>
            <LabelBodySkeleton chips={0} />
          </SectionCardSkeleton>
          <SectionCardSkeleton title="On lists" icon={ListChecks}>
            <LabelBodySkeleton chips={1} />
          </SectionCardSkeleton>
        </div>
      </div>
    </div>
  );
}
