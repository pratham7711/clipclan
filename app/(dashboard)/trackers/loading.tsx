import { ListPageSkeleton, type SkeletonColumn } from "@/components/ui/PageSkeleton";

/* The Audios tab, which the page opens on: the four tiles, the 24h/7d/14d/30d
   switch and the sort, then the sounds at their 72px rows (artwork beside the
   title and artist, the uses over the daily change). */
const SOUND_COLUMNS_SKELETON: SkeletonColumn[] = [
  { label: "Sound", cell: "thumb" },
  { label: "Status", width: 196, cell: "pill" },
  { label: "Uses", width: 248, align: "right" },
  { label: "Last read", width: 148 },
  { label: "Tracked since", width: 132 },
  { label: "", width: 64, cell: "menu" },
];

export default function TrackersLoading() {
  return (
    <ListPageSkeleton
      tiles={4}
      tileFooter={[null, "line", null, "line"]}
      filters={[181, 150]}
      columns={SOUND_COLUMNS_SKELETON}
      rows={6}
      rowHeight={72}
      header={{ title: "Trackers", actions: [106, 136, 36], tabs: ["Audios", "Creators"] }}
    />
  );
}
