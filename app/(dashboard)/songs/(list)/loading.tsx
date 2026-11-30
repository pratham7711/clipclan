import { CardGridPageSkeleton, SongCardSkeleton } from "@/components/ui/PageSkeleton";

export default function SongsLoading() {
  return (
    <CardGridPageSkeleton filters={0} header={{ title: "Songs", subtitle: false, actions: [120] }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: 20 }} aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <SongCardSkeleton key={i} index={i} />
        ))}
      </div>
    </CardGridPageSkeleton>
  );
}
