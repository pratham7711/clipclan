import { NextResponse } from "next/server";
import { getCreatorSession } from "@/lib/creator-auth";
import { myReferrals } from "@/lib/portal/referrals";

export const dynamic = "force-dynamic";

/** GET /api/portal/referral: the signed-in creator's own referral link figures. */
export async function GET() {
  const session = await getCreatorSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await myReferrals(session.creatorUserId, session.handle), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Failed to read referral figures:", error);
    return NextResponse.json({ error: "Referral figures unavailable" }, { status: 500 });
  }
}
