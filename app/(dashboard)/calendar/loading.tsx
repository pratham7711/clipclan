import { PageHeaderSkeleton } from "@/components/ui/PageSkeleton";
import { CalendarGridSkeleton, CalendarLegend, CalendarToolbarSkeleton } from "./CalendarParts";

export default function CalendarLoading() {
  return (
    <div className="rsp-page cc-bleed-page cc-cal-page" aria-busy="true">
      <PageHeaderSkeleton title="Calendar" subtitle="Campaign schedule and deadlines" hasAction={false} />
      <CalendarToolbarSkeleton />
      <div aria-hidden="true">
        <CalendarLegend />
      </div>
      <div className="rsp-split cc-cal-body cc-bleed" style={{ gap: 24 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <CalendarGridSkeleton />
        </div>
      </div>
    </div>
  );
}
