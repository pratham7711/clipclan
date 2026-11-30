"use client";

import { Calendar } from "lucide-react";
import { Skeleton } from "@/components/ds/Skeleton";
import { SectionCard } from "@/components/ds/SectionCard";
import { TileGridSkeleton } from "@/components/ui/PageSkeleton";
import { RANGE_PRESETS } from "./shared";

/* The overview while it loads: the five tiles in the tiles' own grid with the
   caption lines the loaded ones carry, then the Campaigns launched card with
   its Monthly / Cumulative switch, at its chart's height, so nothing moves
   when the figures arrive. */
export function AnalyticsOverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <TileGridSkeleton count={5} footer={["lines", "line", null, null, "line"]} />
      <SectionCard
        icon={Calendar}
        title="Campaigns launched"
        action={<Skeleton width={162} height={32} radius="var(--cc-r-pill)" />}
      >
        <div className="h-[220px] md:h-[300px]">
          <Skeleton width="100%" height="100%" radius="var(--cc-r-control)" />
        </div>
      </SectionCard>
    </div>
  );
}

/* The Date range row as the page first draws it, on 30D. The Platform row
   beside it appears only for an account that posts on two or more
   platforms, so it is left out. */
export function AnalyticsFiltersSkeleton() {
  return (
    <div className="cc-toolbar cc-filter-rows" aria-hidden="true">
      <div className="cc-filter-row flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-sm text-[var(--cc-text-muted)]">Date range</span>
        <div className="cc-segmented">
          {RANGE_PRESETS.map((o) => (
            <button key={o.key} type="button" tabIndex={-1} className="cc-segmented-btn" aria-pressed={o.key === "30d"}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
