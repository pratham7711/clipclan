export const CLIP_HUES = ["amber", "coral", "pink", "violet", "cyan"] as const;

export type ClipHueName = (typeof CLIP_HUES)[number];

export function clipFor(seed: string): ClipHueName {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return CLIP_HUES[h % CLIP_HUES.length];
}
