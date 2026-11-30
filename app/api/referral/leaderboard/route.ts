import { NextResponse } from "next/server";
import { referralLeaderboard } from "@/lib/portal/referrals";

export const dynamic = "force-dynamic";

/**
 * GET /api/referral/leaderboard: the public giveaway leaderboard (handles and
 * counts only). Cached at the edge for 30 seconds, so a page full of visitors
 * polling it costs at most a couple of queries a minute.
 */
export async function GET() {
  try {
    return NextResponse.json(await referralLeaderboard(), {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" },
    });
  } catch (error) {
    console.error("Failed to build referral leaderboard:", error);
    return NextResponse.json({ error: "Leaderboard unavailable" }, { status: 500 });
  }
}
