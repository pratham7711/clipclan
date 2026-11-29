import { useId } from "react";
import { BRAND } from "@/lib/brand";
import { MARK, MARK_SMALL, TILE_BOX, TILE_RADIUS, WORD, WORD_BOX } from "./clipclanPaths";

const WORD_HEIGHT = 1.156;
const WORD_GAP = 0.256;
const SMALL_BELOW = 32;

const OURS = BRAND.name === "ClipClan";

type MarkProps = {
  size?: number;
  className?: string;
  title?: string;
};

export function BrandMark({ size = 32, className, title }: MarkProps) {
  const maskId = `cc-mark-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  if (!OURS) {
    return (
      <span
        className={["cc-brandmark-initials", className].filter(Boolean).join(" ")}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.375) }}
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        {BRAND.short}
      </span>
    );
  }
  const cut = size < SMALL_BELOW ? MARK_SMALL : MARK;
  return (
    <svg
      viewBox={`0 0 ${TILE_BOX} ${TILE_BOX}`}
      width={size}
      height={size}
      className={["cc-brandmark", className].filter(Boolean).join(" ")}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={TILE_BOX} height={TILE_BOX}>
        <rect width={TILE_BOX} height={TILE_BOX} fill="white" />
        <path className="cc-brandmark-back" d={cut.back} fill="black" />
        <path d={cut.front} fill="black" />
      </mask>
      <rect width={TILE_BOX} height={TILE_BOX} rx={TILE_BOX * TILE_RADIUS} fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

export function BrandWordmark({ height = 28, className }: { height?: number; className?: string }) {
  if (!OURS) {
    return (
      <span className={["cc-brandword-text", className].filter(Boolean).join(" ")} style={{ fontSize: Math.round(height * 0.5) }}>
        {BRAND.name}
      </span>
    );
  }
  return (
    <svg
      viewBox={`${WORD_BOX.x} ${WORD_BOX.y} ${WORD_BOX.width} ${WORD_BOX.height}`}
      height={height}
      width={Math.round((height * WORD_BOX.width) / WORD_BOX.height)}
      className={["cc-brandword", className].filter(Boolean).join(" ")}
      aria-hidden
    >
      <path d={WORD} fill="currentColor" />
    </svg>
  );
}

type LogoProps = {
  size?: number;
  className?: string;
};

export function BrandLogo({ size = 32, className }: LogoProps) {
  return (
    <span
      className={["cc-brandlogo", className].filter(Boolean).join(" ")}
      style={{ gap: Math.round(size * WORD_GAP) }}
      role="img"
      aria-label={BRAND.name}
    >
      <BrandMark size={size} />
      <BrandWordmark height={Math.round(size * WORD_HEIGHT)} />
    </span>
  );
}
