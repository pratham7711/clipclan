import { memo } from "react";
import { Eye, Music2 } from "lucide-react";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { CLIP_STATUS, type Clip, type ClipStatus } from "./landingClips";

type ClipCardProps = { clip: Clip; views: string; status: ClipStatus; moved?: boolean; flipped?: boolean };

export const ClipCard = memo(function ClipCard({ clip, views, status, moved = false, flipped = false }: ClipCardProps) {
  return (
    <div className="mb-clip" data-hue={clip.hue}>
      <div className="mb-clip-media" data-scene={clip.scene} />
      <div className="mb-clip-top">
        <PlatformGlyph platform={clip.platform} size="0.875rem" />
        <span key={status} className="mb-clip-chip" data-status={status} data-flipped={flipped ? "" : undefined}>
          {CLIP_STATUS[status]}
        </span>
      </div>
      <p className="mb-clip-caption">
        <span>{clip.caption}</span>
      </p>
      <div className="mb-clip-foot">
        <span className="mb-clip-views">
          <Eye size={13} strokeWidth={2.25} />
          <span key={views} className="mb-clip-count" data-moved={moved ? "" : undefined}>
            {views}
          </span>
        </span>
        <b className="mb-clip-handle">{clip.handle}</b>
        <span className="mb-clip-sound">
          <Music2 size={11} strokeWidth={2.25} />
          {clip.sound}
        </span>
      </div>
    </div>
  );
});
