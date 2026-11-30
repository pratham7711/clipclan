import { PageHeaderSkeleton } from "@/components/ui/PageSkeleton";
import { AnalyticsFiltersSkeleton, AnalyticsOverviewSkeleton } from "./AnalyticsSkeleton";

export default function AnalyticsLoading() {
  return (
    <div className="rsp-page" aria-busy="true">
      <PageHeaderSkeleton
        title="Analytics"
        subtitle={false}
        hasAction={false}
        tabs={["Overview", "Compare campaigns", "Creators & platforms", "Timing"].map((label) => ({ label, icon: true }))}
      />
      <AnalyticsFiltersSkeleton />
      <AnalyticsOverviewSkeleton />
    </div>
  );
}
