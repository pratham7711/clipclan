import { db } from "@/lib/db";
import { createLogger } from "@/lib/observability/logger";
import { ACCOUNT_ORIGINS } from "@/lib/platforms/accountOrigin";
import { isMissingReferralTable } from "@/lib/portal/referralDdl";

/**
 * The creator referral giveaway: sign up, share a link, and whoever brings in
 * the most counted creators by the closing time wins the prize.
 *
 * A referral COUNTS when the referred creator
 *   1. signed up through the referral link while the giveaway was open,
 *   2. confirmed their email, and
 *   3. holds a connected social account (a real OAuth connection, not a typed
 *      one) that no earlier ClipClan login already holds.
 * Point 3 is what stops one Instagram account from being counted again behind
 * a second email address.
 *
 * Ties go to whoever reached their count first: the time a referrer's last
 * counted referral qualified, which is the later of its email confirmation
 * and its first connection.
 */
export const REFERRAL_GIVEAWAY = {
  prize: "iPhone Duo 256GB",
  /** 1 December 2026, 00:00 IST. */
  opensAt: new Date("2026-11-30T18:30:00.000Z"),
  /** 31 December 2026, 23:59:59 IST. */
  closesAt: new Date("2026-12-31T18:29:59.000Z"),
  /** ClipClan and LKay Media addresses: not eligible, never ranked. */
  staffDomains: ["clipclan.app", "madeboring.com", "lkaymedia.com"],
} as const;

export const LEADERBOARD_SIZE = 20;

export type ReferralPhase = "soon" | "open" | "closed";

export function referralPhase(at: number = Date.now()): ReferralPhase {
  if (at < REFERRAL_GIVEAWAY.opensAt.getTime()) return "soon";
  return at > REFERRAL_GIVEAWAY.closesAt.getTime() ? "closed" : "open";
}

const COUNTED_ORIGINS = [ACCOUNT_ORIGINS.OAUTH, ACCOUNT_ORIGINS.OAUTH_INSTAGRAM_LOGIN];

/** A handle as typed in a link: "@Name" and "name" are the same creator. */
export function normaliseRefHandle(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const handle = raw.trim().replace(/^@+/, "");
  return /^[\w.]{1,50}$/.test(handle) ? handle : null;
}

/**
 * Records who referred a new sign-up. Never throws and never blocks sign-up:
 * an unknown handle, a self-referral, a closed giveaway or a missing table all
 * leave the account exactly as it would have been without the link.
 */
export async function recordReferral(referredId: string, rawHandle: string | null | undefined): Promise<boolean> {
  const handle = normaliseRefHandle(rawHandle);
  if (!handle) return false;
  if (referralPhase() !== "open") return false;
  try {
    const referrer = await db.creatorUser.findFirst({
      where: { handle: { equals: handle, mode: "insensitive" } },
      select: { id: true },
    });
    if (!referrer || referrer.id === referredId) return false;
    await db.creatorReferral.create({ data: { referredId, referrerId: referrer.id } });
    return true;
  } catch (e) {
    /* P2002: this sign-up already has a referrer; the first one stands. */
    const duplicate = (e as { code?: unknown } | null)?.code === "P2002";
    if (!duplicate && !isMissingReferralTable(e)) {
      createLogger({ context: { lib: "referrals" } }).warn("referral not recorded", {
        error: e instanceof Error ? e.message : String(e),
      });
    }
    return false;
  }
}

/* One row per referral: whether the referred login has confirmed its email,
   and when it first held a counted connection (NULL if it holds none).

   "Holds" covers both places a connection can live: on the login itself
   (creatorId NULL) or on a roster row that names the login. "Fresh" means no
   login created earlier than this one holds the same platform account. */
const REFERRAL_ROWS_SQL = `
  WITH held AS (
    SELECT COALESCE(c."creatorUserId", sa."creatorUserId") AS holder,
           sa.platform, sa."platformUserId", sa."createdAt"
      FROM "CreatorSocialAccount" sa
      LEFT JOIN "Creator" c ON c.id = sa."creatorId"
     WHERE sa.origin = ANY($3::text[])
       AND sa."platformUserId" IS NOT NULL
       AND (sa."creatorId" IS NULL OR c."deletedAt" IS NULL)
  ),
  referral AS (
    SELECT r."referrerId", r."referredId", u."createdAt" AS signed_up_at,
           v."verifiedAt" AS verified_at,
           (SELECT MIN(h."createdAt")
              FROM held h
             WHERE h.holder = r."referredId"
               AND NOT EXISTS (
                 SELECT 1 FROM held o
                   JOIN "CreatorUser" ou ON ou.id = o.holder
                  WHERE o.platform = h.platform
                    AND o."platformUserId" = h."platformUserId"
                    AND o.holder <> r."referredId"
                    AND ou."createdAt" < u."createdAt")) AS connected_at
      FROM "CreatorReferral" r
      JOIN "CreatorUser" u ON u.id = r."referredId"
      LEFT JOIN "CreatorEmailVerification" v ON v."creatorUserId" = r."referredId"
     WHERE u."createdAt" BETWEEN $1 AND $2
  )
  SELECT referral.*,
         CASE WHEN verified_at IS NOT NULL AND connected_at IS NOT NULL
                   AND GREATEST(verified_at, connected_at) <= $2
              THEN GREATEST(verified_at, connected_at) END AS counted_at
    FROM referral
`;

type ReferralRow = {
  referrerId: string;
  referredId: string;
  verified_at: Date | null;
  connected_at: Date | null;
  counted_at: Date | null;
};

async function referralRows(where = "", extra: unknown[] = []): Promise<ReferralRow[]> {
  return db.$queryRawUnsafe<ReferralRow[]>(
    `SELECT * FROM (${REFERRAL_ROWS_SQL}) x ${where}`,
    REFERRAL_GIVEAWAY.opensAt,
    REFERRAL_GIVEAWAY.closesAt,
    COUNTED_ORIGINS,
    ...extra,
  );
}

export type LeaderboardEntry = { rank: number; handle: string; counted: number };

export type Leaderboard = {
  available: boolean;
  entries: LeaderboardEntry[];
  /** Counted referrals across everyone, staff excluded. */
  totalCounted: number;
  opensAt: string;
  closesAt: string;
};

type Standing = { referrerId: string; handle: string; counted: number; reachedAt: Date };

/** Everyone with at least one counted referral, best first. */
async function standings(): Promise<Standing[]> {
  const rows = await db.$queryRawUnsafe<{ referrerId: string; handle: string; counted: number; reached_at: Date }[]>(
    `SELECT x."referrerId", u.handle, count(*)::int AS counted, max(x.counted_at) AS reached_at
       FROM (${REFERRAL_ROWS_SQL}) x
       JOIN "CreatorUser" u ON u.id = x."referrerId"
       JOIN "CreatorEmailVerification" rv ON rv."creatorUserId" = x."referrerId"
      WHERE x.counted_at IS NOT NULL
        AND NOT (lower(split_part(u.email, '@', 2)) = ANY($4::text[]))
      GROUP BY x."referrerId", u.handle
      ORDER BY counted DESC, reached_at ASC, x."referrerId" ASC`,
    REFERRAL_GIVEAWAY.opensAt,
    REFERRAL_GIVEAWAY.closesAt,
    COUNTED_ORIGINS,
    [...REFERRAL_GIVEAWAY.staffDomains],
  );
  return rows.map((r) => ({ referrerId: r.referrerId, handle: r.handle, counted: r.counted, reachedAt: r.reached_at }));
}

export async function referralLeaderboard(limit = LEADERBOARD_SIZE): Promise<Leaderboard> {
  const base = {
    opensAt: REFERRAL_GIVEAWAY.opensAt.toISOString(),
    closesAt: REFERRAL_GIVEAWAY.closesAt.toISOString(),
  };
  try {
    const all = await standings();
    return {
      ...base,
      available: true,
      entries: all.slice(0, limit).map((s, i) => ({ rank: i + 1, handle: s.handle, counted: s.counted })),
      totalCounted: all.reduce((n, s) => n + s.counted, 0),
    };
  } catch (e) {
    if (isMissingReferralTable(e)) return { ...base, available: false, entries: [], totalCounted: 0 };
    throw e;
  }
}

export type MyReferrals = {
  available: boolean;
  handle: string;
  counted: number;
  /** Signed up through the link, email not confirmed yet. */
  waitingForEmail: number;
  /** Email confirmed, no counted connection yet. */
  waitingForConnect: number;
  /** Null until the first counted referral. */
  rank: number | null;
};

export async function myReferrals(creatorUserId: string, handle: string): Promise<MyReferrals> {
  const empty: MyReferrals = {
    available: false,
    handle,
    counted: 0,
    waitingForEmail: 0,
    waitingForConnect: 0,
    rank: null,
  };
  try {
    const rows = await referralRows(`WHERE x."referrerId" = $4`, [creatorUserId]);
    const all = await standings();
    const at = all.findIndex((s) => s.referrerId === creatorUserId);
    return {
      available: true,
      handle,
      counted: rows.filter((r) => r.counted_at).length,
      waitingForEmail: rows.filter((r) => !r.verified_at).length,
      waitingForConnect: rows.filter((r) => r.verified_at && !r.counted_at).length,
      rank: at === -1 ? null : at + 1,
    };
  } catch (e) {
    if (isMissingReferralTable(e)) return empty;
    throw e;
  }
}
