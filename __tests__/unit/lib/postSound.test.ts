import {
  SOUND_KEY,
  checkPostSound,
  describeSound,
  otherSoundMessage,
  soundCheckView,
  soundFromTikTokItem,
  soundPatch,
  storedPostSound,
} from "@/lib/posts/postSound";
import { checkPostCompliance } from "@/lib/compliance/postCompliance";
import { assemblePostMetrics, parseTikTokRehydration, tiktokMetricsToPartial } from "@/lib/platforms/fetchPostMetrics";

/* The music block's key set is the one a live item carried on 2026-11-30
   (Sandbox, iad1); the values are made up. */
const music = (over: Record<string, unknown> = {}) => ({
  id: "7644211208437893901",
  title: "original sound",
  playUrl: "https://cdn.example/sound.mp3",
  coverLarge: "https://cdn.example/l.jpg",
  coverMedium: "https://cdn.example/m.jpg",
  coverThumb: "https://cdn.example/t.jpg",
  authorName: "someone",
  original: true,
  private: false,
  duration: 27,
  scheduleSearchTime: 0,
  collected: false,
  preciseDuration: {},
  isCopyrighted: false,
  tt2dsp: {},
  is_unlimited_music: false,
  is_commerce_music: true,
  shoot_duration: 27,
  ...over,
});

const CAMPAIGN = { tiktokSoundId: "7678797827745155089", title: "Roots", artist: "pupsies" };

describe("soundFromTikTokItem", () => {
  it("reads id, title, author and the original flag", () => {
    expect(soundFromTikTokItem({ music: music() })).toEqual({
      id: "7644211208437893901",
      title: "original sound",
      author: "someone",
      original: true,
    });
  });

  it("prefers idStr, since a 19-digit id is past what a JSON number holds", () => {
    expect(soundFromTikTokItem({ music: music({ id: 7644211208437894000, idStr: "7644211208437893901" }) })?.id).toBe(
      "7644211208437893901",
    );
  });

  it("refuses an id that is not digits, and an item with no music", () => {
    expect(soundFromTikTokItem({ music: music({ id: "abc" }) })).toBeNull();
    expect(soundFromTikTokItem({ music: music({ id: 7644211208437894000 }) })).toBeNull();
    expect(soundFromTikTokItem({})).toBeNull();
    expect(soundFromTikTokItem(null)).toBeNull();
  });

  it("keeps a missing title or author as null rather than an empty string", () => {
    expect(soundFromTikTokItem({ music: music({ title: "  ", authorName: undefined, original: "yes" }) })).toEqual({
      id: "7644211208437893901",
      title: null,
      author: null,
      original: false,
    });
  });
});

describe("the TikTok reader carries the sound to the writer", () => {
  const page = (item: Record<string, unknown>) =>
    `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify({
      __DEFAULT_SCOPE__: {
        "webapp.video-detail": {
          statusCode: 0,
          itemInfo: { itemStruct: { desc: "a clip", createTime: "1750000000", stats: { playCount: 900 }, ...item } },
        },
      },
    })}</script>`;

  it("survives the parse, the partial and the whitelist in assemblePostMetrics", () => {
    const parsed = parseTikTokRehydration(page({ music: music() }));
    const assembled = assemblePostMetrics("TIKTOK", "1", tiktokMetricsToPartial(parsed!));
    expect(assembled.sound).toEqual({ id: "7644211208437893901", title: "original sound", author: "someone", original: true });
  });

  it("leaves sound off a reading whose item named none", () => {
    const parsed = parseTikTokRehydration(page({}));
    expect(assemblePostMetrics("TIKTOK", "1", tiktokMetricsToPartial(parsed!))).not.toHaveProperty("sound");
  });
});

describe("storedPostSound and soundPatch", () => {
  it("round-trips through the bag", () => {
    const sound = soundFromTikTokItem({ music: music() })!;
    const bag = { __measured: ["views"], ...soundPatch(sound) };
    expect(Object.keys(soundPatch(sound))).toEqual([SOUND_KEY]);
    expect(storedPostSound(bag)).toEqual(sound);
  });

  it("adds nothing when the read named no sound", () => {
    expect(soundPatch(undefined)).toEqual({});
    expect(soundPatch(null)).toEqual({});
  });

  it("reads a bag with no sound, or a broken one, as none", () => {
    expect(storedPostSound(null)).toBeNull();
    expect(storedPostSound({ __measured: [] })).toBeNull();
    expect(storedPostSound({ [SOUND_KEY]: { id: "x1" } })).toBeNull();
  });
});

describe("checkPostSound", () => {
  const tiktokPost = (sound?: Record<string, unknown>) => ({
    platform: "TIKTOK",
    platformMetrics: sound ? { [SOUND_KEY]: sound } : { __measured: ["views"] },
  });

  it("matches on TikTok's id", () => {
    expect(checkPostSound(tiktokPost({ id: "7678797827745155089", title: "anything" }), CAMPAIGN)).toEqual({
      state: "match",
      campaign: CAMPAIGN,
    });
  });

  it("never matches on title: “original sound” names millions of sounds", () => {
    const check = checkPostSound(tiktokPost({ id: "7644211208437893901", title: "Roots", author: "pupsies" }), CAMPAIGN);
    expect(check?.state).toBe("other");
  });

  it("says unread, not other, when no sound has been read", () => {
    expect(checkPostSound(tiktokPost(), CAMPAIGN)).toEqual({ state: "unread", campaign: CAMPAIGN });
  });

  it("checks nothing off TikTok, or without a campaign sound", () => {
    expect(checkPostSound({ platform: "INSTAGRAM", platformMetrics: {} }, CAMPAIGN)).toBeNull();
    expect(checkPostSound(tiktokPost({ id: "7678797827745155089" }), null)).toBeNull();
    expect(checkPostSound(tiktokPost({ id: "7678797827745155089" }), { ...CAMPAIGN, tiktokSoundId: "not-an-id" })).toBeNull();
  });
});

describe("naming a sound", () => {
  it("drops TikTok's “Unknown” author", () => {
    expect(describeSound({ title: "Original Sound", author: "Unknown" })).toBe("“Original Sound”");
    expect(describeSound({ title: "original sound", author: "iris" })).toBe("“original sound” by iris");
    expect(describeSound({ title: "Roots", artist: "pupsies" })).toBe("“Roots” by pupsies");
    expect(describeSound({ title: null, author: null })).toBe("“Untitled sound”");
  });

  it("names both sounds in the message and the view", () => {
    const check = checkPostSound(
      { platform: "TIKTOK", platformMetrics: { [SOUND_KEY]: { id: "7644211208437893901", title: "original sound", author: "iris" } } },
      CAMPAIGN,
    );
    if (check?.state !== "other") throw new Error("expected other");
    expect(otherSoundMessage(check)).toBe("Uses “original sound” by iris, not the campaign sound “Roots” by pupsies.");
    expect(soundCheckView(check)).toEqual({ state: "other", campaign: "“Roots” by pupsies", used: "“original sound” by iris" });
    expect(soundCheckView(null)).toBeNull();
  });
});

describe("checkPostCompliance — the campaign sound", () => {
  const base = { postedAt: "2026-01-05T00:00:00.000Z", syncFailCount: 0, syncDisabledAt: null };

  it("flags a TikTok post read on another sound, as a warning", () => {
    const flags = checkPostCompliance(
      { ...base, platform: "TIKTOK", platformMetrics: { [SOUND_KEY]: { id: "7644211208437893901", title: "original sound" } } },
      { tiktokSound: CAMPAIGN },
    );
    expect(flags).toEqual([
      { code: "OTHER_SOUND", severity: "warning", message: "Uses “original sound”, not the campaign sound “Roots” by pupsies." },
    ]);
  });

  it("does not flag a match, an unread sound, another platform, or a campaign with no sound", () => {
    const on = (platformMetrics: unknown, platform = "TIKTOK", tiktokSound: typeof CAMPAIGN | null = CAMPAIGN) =>
      checkPostCompliance({ ...base, platform, platformMetrics }, { tiktokSound });
    expect(on({ [SOUND_KEY]: { id: "7678797827745155089" } })).toEqual([]);
    expect(on({ __measured: ["views"] })).toEqual([]);
    expect(on({ [SOUND_KEY]: { id: "7644211208437893901" } }, "INSTAGRAM")).toEqual([]);
    expect(on({ [SOUND_KEY]: { id: "7644211208437893901" } }, "TIKTOK", null)).toEqual([]);
  });
});
