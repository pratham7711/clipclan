import { Skeleton } from "@/components/ds/Skeleton";
import { PageHeaderSkeleton, SectionCardSkeleton, TileGridSkeleton } from "@/components/ui/PageSkeleton";

/* The Activity card's body: the note box and its Comment button, then the feed. */
function ActivityBodySkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Skeleton width="100%" height={88} radius="var(--cc-r-control)" />
      <Skeleton width={76} height={28} radius="var(--cc-r-pill)" style={{ alignSelf: "flex-end" }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: "flex", gap: 10, paddingTop: 8 }}>
          <Skeleton width={16} height={16} radius="50%" style={{ flex: "none" }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <Skeleton width={["92%", "84%", "88%"][i]} height={12} />
            <Skeleton width={["48%", "36%", "56%"][i]} height={12} />
            <Skeleton width={44} height={10} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * A campaign while it loads, in the Overview's own layout: the detail header
 * (title, status, the facts line, Share and the menu), then .cc-overview-grid
 * with the tiles across the top, Activity on the right, and the Tags, Brief
 * and checklist cards on the left. The route's loading screen and the page's
 * own wait both draw this, so the one never swaps for the other.
 */
export function CampaignDetailSkeleton() {
  return (
    <div className="cc-page-content rsp-page" aria-busy="true">
      <PageHeaderSkeleton back badges={1} meta subtitle={false} actions={[150, 36]} />
      <div className="cc-overview-grid" aria-hidden="true">
        <div className="cc-overview-main">
          <TileGridSkeleton count={3} footer />
        </div>
        <div className="cc-overview-side">
          <SectionCardSkeleton title="Activity">
            <ActivityBodySkeleton />
          </SectionCardSkeleton>
        </div>
        <div className="cc-overview-main">
          <SectionCardSkeleton title="Tags" lines={1} />
          <SectionCardSkeleton title="Creative brief" lines={3} />
          <SectionCardSkeleton title="Creator checklist & rules" lines={4} />
        </div>
      </div>
    </div>
  );
}
