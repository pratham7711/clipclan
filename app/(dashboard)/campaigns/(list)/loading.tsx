import { ListPageSkeleton, type SkeletonColumn } from "@/components/ui/PageSkeleton";

/* The columns every campaign list has, at CampaignsClient's widths. Budget,
   Team and Folder appear only when a campaign on the page uses them, so they
   are left out here. A row is the 40px artwork beside the title and its
   "Last updated" line: 66px, measured on the loaded list. */
const CAMPAIGN_COLUMNS_SKELETON: SkeletonColumn[] = [
  { label: "Campaign", cell: "thumb" },
  { label: "Creators", width: 96, align: "right" },
  { label: "Posts", width: 80, align: "right" },
  { label: "Views", width: 128, align: "right" },
  { label: "Last 7 days", width: 184 },
  { label: "Status", width: 160, cell: "pill" },
  { label: "", width: 64, align: "right", cell: "menu" },
];

export default function CampaignsLoading() {
  return (
    <ListPageSkeleton
      filters={[278, 92]}
      columns={CAMPAIGN_COLUMNS_SKELETON}
      rows={8}
      rowHeight={66}
      header={{
        title: "Campaigns",
        subtitle: false,
        actions: [105, 154],
        tabs: ["All", "Pending", "In progress", "Complete", "Canceled"].map((label) => ({ label, icon: true, count: true })),
        selectedTab: 2,
      }}
    />
  );
}
