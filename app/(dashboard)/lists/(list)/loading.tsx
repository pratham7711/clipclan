import { ListCardSkeleton, PageHeaderSkeleton, ListToolbarSkeleton } from "@/components/ui/PageSkeleton";

export default function ListsLoading() {
  return (
    <div className="rsp-page">
      <PageHeaderSkeleton
        title="Lists"
        subtitle="Organize creators into curated lists"
        actions={[108]}
        tabs={["All", "Draft", "Awaiting client", "Approved", "Archived"].map((label) => ({ label, count: label === "All" }))}
      />
      <ListToolbarSkeleton filters={0} />
      <div className="rsp-grid-3" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <ListCardSkeleton key={i} index={i} />
        ))}
      </div>
    </div>
  );
}
