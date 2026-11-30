import { checkPostSound, otherSoundMessage, type CampaignSound } from "@/lib/posts/postSound";

export type ComplianceFlagCode =
  | "POSTED_AFTER_DEADLINE"
  | "SYNC_DEAD_LETTERED"
  | "SYNC_FAILING"
  | "OTHER_SOUND";

export type ComplianceSeverity = "warning" | "error";

export type ComplianceFlag = {
  code: ComplianceFlagCode;
  severity: ComplianceSeverity;
  message: string;
};

export type CompliancePost = {
  postedAt: Date | string;
  /** With platformMetrics, for the sound check (lib/posts/postSound). */
  platform?: string;
  platformMetrics?: unknown;
  syncFailCount?: number | null;
  syncDisabledAt?: Date | string | null;
};

export type ComplianceCampaign = {
  submissionDeadline?: Date | string | null;
  /** The campaign's TikTok sound, when its song has one. */
  tiktokSound?: CampaignSound | null;
};

function toDate(value: Date | string | null | undefined): Date | null {
  if (value == null) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function checkPostCompliance(
  post: CompliancePost,
  campaign: ComplianceCampaign,
): ComplianceFlag[] {
  const flags: ComplianceFlag[] = [];

  const deadline = toDate(campaign.submissionDeadline);
  const postedAt = toDate(post.postedAt);
  if (deadline && postedAt && postedAt.getTime() > deadline.getTime()) {
    flags.push({
      code: "POSTED_AFTER_DEADLINE",
      severity: "error",
      message: "Posted after the campaign submission deadline.",
    });
  }

  if (toDate(post.syncDisabledAt)) {
    flags.push({
      code: "SYNC_DEAD_LETTERED",
      severity: "error",
      message: "Post is unreachable — likely deleted or set to private; tracking has stopped.",
    });
  } else if ((post.syncFailCount ?? 0) > 0) {
    const n = post.syncFailCount ?? 0;
    flags.push({
      code: "SYNC_FAILING",
      severity: "warning",
      message: `Last ${n} sync attempt${n === 1 ? "" : "s"} failed — the post may be private or temporarily unavailable.`,
    });
  }

  /* Only a sound we read and that differs. A post whose sound has not been
     read yet is not flagged: that is our gap, not the creator's. */
  if (post.platform) {
    const sound = checkPostSound({ platform: post.platform, platformMetrics: post.platformMetrics }, campaign.tiktokSound);
    if (sound?.state === "other") {
      flags.push({ code: "OTHER_SOUND", severity: "warning", message: otherSoundMessage(sound) });
    }
  }

  return flags;
}
