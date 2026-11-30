import { Skeleton } from "@/components/ds/Skeleton";
import { PageHeaderSkeleton, SectionCardSkeleton, TileGridSkeleton } from "@/components/ui/PageSkeleton";

/* A song while it loads, in SongDashboard's layout: artwork, title and
   artist; the two tiles (Total views, Campaigns) with their captions; the
   platform bars; Campaigns with its attach picker and rows; then Posts with
   its two tabs. Row heights and gaps are the loaded ones, measured. */
export default function SongDetailLoading() {
  return (
    <div className="rsp-page" aria-busy="true">
      <PageHeaderSkeleton leading="thumb" hasAction={false} />
      <div className="flex flex-col gap-6" aria-hidden="true">
        <TileGridSkeleton count={2} footer={["lines", "line"]} />
        <SectionCardSkeleton title="Views by platform">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {["86%", "32%"].map((w) => (
              <div key={w} style={{ display: "flex", alignItems: "center", gap: 16, height: 32 }}>
                <Skeleton width={64} height={12} style={{ flex: "none" }} />
                <Skeleton width={w} height={6} radius="var(--cc-r-pill)" />
              </div>
            ))}
          </div>
        </SectionCardSkeleton>
        <SectionCardSkeleton title="Campaigns">
          <Skeleton width="100%" height={36} radius="var(--cc-r-control)" style={{ marginBottom: 16 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {["44%", "36%", "52%"].map((w) => (
              <div key={w} style={{ display: "flex", alignItems: "center", height: 41 }}>
                <Skeleton width={w} height={14} />
              </div>
            ))}
          </div>
        </SectionCardSkeleton>
        <SectionCardSkeleton title="Posts">
          <div className="cc-tabs" data-variant="underline" role="tablist" style={{ marginBottom: 20 }}>
            {["All posts", "When to post"].map((label, i) => (
              <span key={label} className="cc-tab" role="tab" aria-selected={i === 0}>
                {label}
              </span>
            ))}
          </div>
          <Skeleton width="100%" height={240} radius="var(--cc-r-control)" />
        </SectionCardSkeleton>
      </div>
    </div>
  );
}
