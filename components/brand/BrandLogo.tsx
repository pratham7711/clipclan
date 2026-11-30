import { useId, type CSSProperties } from "react";
import { BRAND } from "@/lib/brand";
import { MARK, MARK_SMALL, TILE_BOX, TILE_RADIUS, WORD, WORD_BOX } from "./clipclanPaths";

const WORD_HEIGHT = 1.156;
const WORD_GAP = 0.256;
const SMALL_BELOW = 32;

const OURS = BRAND.name === "ClipClan";

/* The front C's own centre, read off its outer arc (both ends share x, radius
   known), so it can turn in place: as a loader it spins once and lands back on
   the logo. Read from the geometry rather than typed in, so a regenerated
   clipclanPaths.ts cannot leave it turning off-centre. */
function frontCentre(front: string) {
  const n = front.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  const [x1, y1, r, y2] = [n[0], n[1], n[2], n[8]];
  return { cx: x1 - Math.sqrt(r * r - ((y2 - y1) / 2) ** 2), cy: (y1 + y2) / 2, r };
}
const TURN = { big: frontCentre(MARK.front), small: frontCentre(MARK_SMALL.front) };

type MarkProps = {
  size?: number;
  className?: string;
  title?: string;
  /** The front C turns on its centre: the mark as a loader. */
  turning?: boolean;
};

export function BrandMark({ size = 32, className, title, turning = false }: MarkProps) {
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
  const small = size < SMALL_BELOW;
  const cut = small ? MARK_SMALL : MARK;
  const centre = small ? TURN.small : TURN.big;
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
        <path
          className={turning ? "cc-brandmark-front cc-brandmark-front--turning" : "cc-brandmark-front"}
          style={turning ? { transformOrigin: `${centre.cx.toFixed(2)}px ${centre.cy.toFixed(2)}px` } : undefined}
          d={cut.front}
          fill="black"
        />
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

/**
 * The page or panel loader: the mark, with its front C turning. Announced as a
 * status, so a screen reader hears the label once. A deployment with its own
 * brand name gets a plain ring instead -- spinning initials would read as ours.
 */
export function BrandLoader({ size = 40, label = "Loading", className }: { size?: number; label?: string; className?: string }) {
  return (
    <span role="status" className={["cc-brandloader", className].filter(Boolean).join(" ")}>
      {OURS ? (
        <BrandMark size={size} turning />
      ) : (
        <span className="cc-spinner-ring" style={{ width: Math.round(size / 2), height: Math.round(size / 2) }} aria-hidden />
      )}
      <span className="sr-only">{label}</span>
    </span>
  );
}

const SPIN = TURN.big;
const SPIN_BOX = `${(SPIN.cx - SPIN.r).toFixed(2)} ${(SPIN.cy - SPIN.r).toFixed(2)} ${(2 * SPIN.r).toFixed(2)} ${(2 * SPIN.r).toFixed(2)}`;

/**
 * The inline spinner (buttons): the front C alone, in the text colour. Its
 * box is centred on the C, so the whole svg turns about the right point.
 */
export function BrandSpinner({ size = 14, style }: { size?: number; style?: CSSProperties }) {
  if (!OURS) {
    return <span className="cc-spinner-ring" style={{ width: size, height: size, ...style }} aria-hidden />;
  }
  return (
    <svg viewBox={SPIN_BOX} width={size} height={size} className="cc-brandspinner" style={style} aria-hidden>
      <path d={MARK.front} fill="currentColor" />
    </svg>
  );
}
