"use client";

import { useSyncExternalStore } from "react";
import { Card } from "@pratham7711/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek, differenceInCalendarWeeks } from "date-fns";
import { Button } from "@/components/ds/Button";
import { Skeleton } from "@/components/ds/Skeleton";
import { statusToneInk } from "@/components/ds/StatusBadge";
import { campaignStatusText } from "@/components/campaigns/campaignStatus";

export const WEEK_STARTS_ON = 1;
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STATUS_ORDER = ["DRAFT", "PENDING", "IN_PROGRESS", "COMPLETE", "CANCELLED"];

/** How many week rows the month grid draws for `month`: 4 to 6. */
export function weeksIn(month: Date): number {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: WEEK_STARTS_ON });
  const end = endOfWeek(endOfMonth(month), { weekStartsOn: WEEK_STARTS_ON });
  return differenceInCalendarWeeks(end, start, { weekStartsOn: WEEK_STARTS_ON }) + 1;
}

/** The status legend under the month switcher; the same on the page and while it loads. */
export function CalendarLegend() {
  return (
    <div className="cc-cal-legend" style={{ gap: 16, fontSize: "var(--cc-t-12)", color: "var(--cc-text-muted)", flexWrap: "wrap" }}>
      {STATUS_ORDER.map((status) => (
        <div key={status} style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusToneInk(status) }} />
          {campaignStatusText(status)}
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--cc-deliverable)" }} />
        Deliverable due
      </div>
    </div>
  );
}

/** The month switcher while the page loads: the arrows and Today, the month name a placeholder. */
export function CalendarToolbarSkeleton() {
  return (
    <div className="cc-cal-toolbar cc-bleed" aria-hidden="true">
      <Button variant="ghost" size="sm" tabIndex={-1}>
        <ChevronLeft size={16} />
      </Button>
      <span className="cc-panel-title" style={{ minWidth: 140, textAlign: "center" }}>
        <Skeleton width={112} height={15} style={{ display: "inline-block", verticalAlign: "middle" }} />
      </span>
      <Button variant="ghost" size="sm" tabIndex={-1}>
        <ChevronRight size={16} />
      </Button>
      <Button className="cc-cal-today" variant="secondary" size="sm" tabIndex={-1}>
        Today
      </Button>
    </div>
  );
}

const noSubscription = () => () => {};
const weeksThisMonth = () => weeksIn(new Date());

/**
 * The month grid while its campaigns load: the weekday row and the month's
 * week rows of day cells, at the loaded grid's own sizes, with a placeholder
 * where each day number goes. Without `weeks` it draws the current month,
 * which is the month the page opens on; the server, which cannot know the
 * viewer's date, draws five.
 */
export function CalendarGridSkeleton({ weeks }: { weeks?: number }) {
  const current = useSyncExternalStore(noSubscription, weeksThisMonth, () => 5);
  const rows = weeks ?? current;
  return (
    <div aria-hidden="true">
      <Card variant="outlined" noPadding>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "1px solid var(--cc-border)" }}>
          {DAYS.map((d) => (
            <div key={d} className="cal-weekday">{d}</div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
          {Array.from({ length: rows * 7 }).map((_, i) => (
            <div
              key={i}
              className="cal-day-cell"
              style={{
                minWidth: 0,
                minHeight: "var(--cal-cell-min-h, 90px)",
                padding: 6,
                borderBottom: "1px solid var(--cc-border)",
                borderRight: "1px solid var(--cc-border)",
              }}
            >
              <span className="cal-daynum">
                <Skeleton width={12} height={10} />
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
