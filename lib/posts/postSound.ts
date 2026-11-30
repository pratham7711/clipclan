/**
 * The sound a post uses, and whether it is the campaign's.
 *
 * TikTok names a video's sound in the same item it serves the counters in
 * (itemStruct.music), so every page read already carries it. Measured
 * 2026-11-30 through a Sandbox in iad1 on three live posts of a campaign whose
 * tracked sound is 7678797827745155089: none used it -- one used "Original
 * Sound" (7671703806834313991), two used "original sound" by another account
 * (7644211208437893901). A sound is matched by TikTok's id, never by title:
 * "original sound" is the title of millions of different sounds.
 *
 * Instagram cannot be checked. Its API says only MUSIC or ORIGINAL_SOUND
 * (media_audio_type), never which track, and its public audio page lists no
 * reels. So the check is TikTok's alone, and every other platform reads as
 * "not checked" rather than as a match.
 *
 * Stored in Post.platformMetrics under SOUND_KEY: no column, so no schema
 * change, and the bag is already read wherever a post is listed.
 */

export const SOUND_KEY = "__sound";

export type PostSound = {
  /** TikTok's music id, digits only. */
  id: string;
  title: string | null;
  author: string | null;
  /** TikTok's flag for a sound the poster recorded themselves. */
  original: boolean;
};

export type CampaignSound = {
  /** TikTok's music id of the campaign's sound. */
  tiktokSoundId: string;
  title: string;
  artist: string;
};

export type SoundCheck =
  | { state: "match"; campaign: CampaignSound }
  | { state: "other"; campaign: CampaignSound; used: PostSound }
  | { state: "unread"; campaign: CampaignSound };

const MUSIC_ID = /^\d{5,25}$/;

function text(v: unknown, max = 200): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim();
  return t ? t.slice(0, max) : null;
}

function musicId(v: unknown): string | null {
  const s = typeof v === "number" && Number.isSafeInteger(v) ? String(v) : typeof v === "string" ? v.trim() : "";
  return MUSIC_ID.test(s) ? s : null;
}

/** The sound out of a TikTok itemStruct. Null when the item names none. */
export function soundFromTikTokItem(item: unknown): PostSound | null {
  const music = (item as { music?: Record<string, unknown> } | null)?.music;
  if (!music || typeof music !== "object") return null;
  /* idStr where TikTok sends both: a 19-digit id is past what a JSON number holds. */
  const id = musicId(music.idStr) ?? musicId(music.id);
  if (!id) return null;
  return {
    id,
    title: text(music.title),
    author: text(music.authorName),
    original: music.original === true,
  };
}

/** The sound stored on a post, or null when none has been read. */
export function storedPostSound(platformMetrics: unknown): PostSound | null {
  if (typeof platformMetrics !== "object" || platformMetrics === null) return null;
  const raw = (platformMetrics as Record<string, unknown>)[SOUND_KEY];
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const id = musicId(r.id);
  if (!id) return null;
  return { id, title: text(r.title), author: text(r.author), original: r.original === true };
}

/** The bag entry a write adds, or nothing when the read named no sound. */
export function soundPatch(sound: PostSound | null | undefined): Record<string, PostSound> {
  return sound ? { [SOUND_KEY]: sound } : {};
}

/**
 * Whether a post uses the campaign's sound. Null when there is nothing to
 * check: the campaign has no TikTok sound, or the post is not on TikTok.
 */
export function checkPostSound(
  post: { platform: string; platformMetrics?: unknown },
  campaign: CampaignSound | null | undefined,
): SoundCheck | null {
  if (!campaign || post.platform !== "TIKTOK") return null;
  const wanted = musicId(campaign.tiktokSoundId);
  if (!wanted) return null;
  const used = storedPostSound(post.platformMetrics);
  if (!used) return { state: "unread", campaign };
  return used.id === wanted ? { state: "match", campaign } : { state: "other", campaign, used };
}

/* TikTok writes "Unknown" where it has no author name. */
const NO_AUTHOR = new Set(["unknown", ""]);

/** “original sound” by iris -- the way a person would name it. */
export function describeSound(s: { title: string | null; author?: string | null; artist?: string | null }): string {
  const title = `“${s.title ?? "Untitled sound"}”`;
  const by = (s.author ?? s.artist ?? "").trim();
  return by && !NO_AUTHOR.has(by.toLowerCase()) ? `${title} by ${by}` : title;
}

/** One sentence for a post on another sound, naming both. */
export function otherSoundMessage(check: Extract<SoundCheck, { state: "other" }>): string {
  return `Uses ${describeSound(check.used)}, not the campaign sound ${describeSound(check.campaign)}.`;
}

/** A check as plain words, for a screen: the creator portal reads this. */
export type SoundCheckView = {
  state: SoundCheck["state"];
  /** The campaign's sound, named. */
  campaign: string;
  /** The post's own sound, named, when it is another one. */
  used: string | null;
};

export function soundCheckView(check: SoundCheck | null): SoundCheckView | null {
  if (!check) return null;
  return {
    state: check.state,
    campaign: describeSound(check.campaign),
    used: check.state === "other" ? describeSound(check.used) : null,
  };
}
