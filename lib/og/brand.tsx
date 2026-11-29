import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { BRAND } from "@/lib/brand";
import { MARK, TILE_BOX, TILE_RADIUS, WORD, WORD_BOX } from "@/components/brand/clipclanPaths";

export const OG_INK = "#0B0B0B";
export const OG_TILE = "#FFFFFF";
export const OG_MUTED = "rgba(255,255,255,0.7)";
export const OG_RULE = "#2A2A2A";

/* Satori reads TTF/OTF/WOFF, not WOFF2, so these are TTF copies of the
   site's Satoshi files. next.config traces lib/og/*.ttf into the routes. */
export async function ogFonts() {
  const dir = join(process.cwd(), "lib/og");
  const [medium, black] = await Promise.all([
    readFile(join(dir, "satoshi-500.ttf")),
    readFile(join(dir, "satoshi-900.ttf")),
  ]);
  return [
    { name: "Satoshi", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Satoshi", data: black, weight: 900 as const, style: "normal" as const },
  ];
}

/* Satori has no stylesheet, so the brand is drawn here from the same paths the
   site's logo uses, with the two colours written out. A deployment that names
   itself through the env gets its initials in a white square instead. */
const OURS = BRAND.name === "ClipClan";

/** The tile as it sits on ink. */
export function OgMark({ size = 64 }: { size?: number }) {
  if (OURS) {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${TILE_BOX} ${TILE_BOX}`}>
        <rect width={TILE_BOX} height={TILE_BOX} rx={TILE_BOX * TILE_RADIUS} fill={OG_TILE} />
        <path d={MARK.back} fill={OG_INK} />
        <path d={MARK.front} fill={OG_INK} />
      </svg>
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.22),
        background: "#FFFFFF",
        color: OG_INK,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: Math.round(size * 0.42),
        fontWeight: 900,
        letterSpacing: "-0.02em",
      }}
    >
      {BRAND.short}
    </div>
  );
}

export function OgBrandRow({ size = 64, label }: { size?: number; label?: string }) {
  const wordHeight = Math.round(size * 1.156);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: Math.round(size * 0.47), fontWeight: 900 }}>
      <OgMark size={size} />
      {label ?? (OURS ? (
        <svg
          height={wordHeight}
          width={Math.round((wordHeight * WORD_BOX.width) / WORD_BOX.height)}
          viewBox={`${WORD_BOX.x} ${WORD_BOX.y} ${WORD_BOX.width} ${WORD_BOX.height}`}
        >
          <path d={WORD} fill="#FFFFFF" />
        </svg>
      ) : BRAND.name)}
    </div>
  );
}
