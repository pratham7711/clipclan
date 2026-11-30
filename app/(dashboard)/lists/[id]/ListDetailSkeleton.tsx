import { DataTableSkeleton, PageHeaderSkeleton, type SkeletonColumn } from "@/components/ui/PageSkeleton";

/* The rate card a list opens on (components/lists/RateCardTable), at its
   widths: the creator's avatar beside name and handle, the figures, the rate
   and note inputs, the client's verdict and the row menu. 66px rows, measured. */
const RATE_CARD_COLUMNS_SKELETON: SkeletonColumn[] = [
  { label: "Creator", cell: "avatar" },
  { label: "Followers", width: 112, align: "right" },
  { label: "Avg. views", width: 112, align: "right" },
  { label: "Eng. rate", width: 96, align: "right" },
  { label: "Rate (USD)", width: 128, align: "right", cell: "input" },
  { label: "Notes", cell: "input" },
  { label: "Client", width: 160, cell: "pill" },
  { label: "", width: 64, cell: "menu" },
];

/** A list while it loads: name, status, the description and counts, Share / Add / menu, then its rate card. */
export function ListDetailSkeleton() {
  return (
    <div className="rsp-page" aria-busy="true">
      <PageHeaderSkeleton back badges={1} meta actions={[95, 140, 36]} />
      <DataTableSkeleton columns={RATE_CARD_COLUMNS_SKELETON} rows={8} rowHeight={66} />
    </div>
  );
}
