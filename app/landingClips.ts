export type ClipStatus = "live" | "review" | "paid" | "changes";

export type ClipScene = "ring" | "spot" | "blinds" | "bokeh" | "roof" | "floor" | "crowd" | "studio";

export type ClipHue = "amber" | "coral" | "pink" | "violet" | "cyan";

export type Clip = {
  id: string;
  handle: string;
  platform: "TIKTOK" | "INSTAGRAM" | "YOUTUBE";
  caption: string;
  sound: string;
  views: number;
  status: ClipStatus;
  scene: ClipScene;
  hue: ClipHue;
};

export const CLIP_STATUS: Record<ClipStatus, string> = {
  live: "Live",
  review: "In review",
  paid: "Paid",
  changes: "Changes asked",
};

const SOUND = "Night Shift · Demo Artist";

export const CLIPS: Clip[] = [
  { id: "demo-drop", handle: "@demo.creator", platform: "TIKTOK", caption: "pov: the drop at 0:07", sound: SOUND, views: 1_204_300, status: "live", scene: "ring", hue: "amber" },
  { id: "night-owl", handle: "@night.owl.edits", platform: "TIKTOK", caption: "the lyric that got me", sound: SOUND, views: 731_900, status: "review", scene: "bokeh", hue: "violet" },
  { id: "vlog-rating", handle: "@placeholder.vlogs", platform: "YOUTUBE", caption: "rating every sound this week", sound: SOUND, views: 92_400, status: "live", scene: "studio", hue: "cyan" },
  { id: "test-dances", handle: "@test.dances", platform: "TIKTOK", caption: "learn it in 15 seconds", sound: SOUND, views: 2_412_800, status: "paid", scene: "spot", hue: "pink" },
  { id: "sample-hook", handle: "@sample.sounds", platform: "INSTAGRAM", caption: "this hook won't leave my head", sound: SOUND, views: 486_200, status: "live", scene: "blinds", hue: "coral" },
  { id: "studio-take", handle: "@studio.takes", platform: "INSTAGRAM", caption: "first take, no edits", sound: SOUND, views: 64_100, status: "changes", scene: "floor", hue: "violet" },
  { id: "rooftop", handle: "@rooftop.sessions", platform: "INSTAGRAM", caption: "played it for the whole block", sound: SOUND, views: 358_700, status: "live", scene: "roof", hue: "amber" },
  { id: "front-row", handle: "@front.row.fan", platform: "TIKTOK", caption: "they played it live", sound: SOUND, views: 912_500, status: "paid", scene: "crowd", hue: "cyan" },
  { id: "demo-duet", handle: "@demo.creator", platform: "TIKTOK", caption: "duet this if you know the words", sound: SOUND, views: 205_300, status: "review", scene: "ring", hue: "pink" },
];

export const clipById = (id: string): Clip => CLIPS.find((c) => c.id === id) ?? CLIPS[0];
