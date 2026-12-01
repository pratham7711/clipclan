import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resetCreatorPassword } from "@/lib/portal/creatorPasswordReset";
import { RESET_LINK_INVALID } from "@/lib/passwordReset";
import { rateLimit, rateLimitKey } from "@/lib/rateLimit";
import { requestLogger } from "@/lib/observability/requestLogger";

/**
 * POST /api/portal/auth/reset-password { token, password } -- spends a creator
 * reset link. Every unusable link gets the same answer, as the agency reset
 * does: telling them apart helps nobody holding a real one.
 */
const tokenSchema = z.string().min(32).max(256);
/* The same floor registration and the in-app change set. */
const passwordSchema = z.string().min(8, "Your password needs at least 8 characters.").max(200);

export async function POST(request: NextRequest) {
  const { logger } = requestLogger("portal/auth/reset-password");
  const rl = rateLimit({ key: rateLimitKey("portal/auth/reset-password", request), limit: 10, windowMs: 60 * 1000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const token = tokenSchema.safeParse(body?.token);
  if (!token.success) return NextResponse.json({ error: RESET_LINK_INVALID }, { status: 400 });
  const password = passwordSchema.safeParse(body?.password);
  if (!password.success) {
    return NextResponse.json({ error: password.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }

  try {
    const outcome = await resetCreatorPassword(token.data, password.data);
    if (!outcome.ok) return NextResponse.json({ error: RESET_LINK_INVALID }, { status: 400 });
    logger.info("creator_reset.succeeded", { creatorUserId: outcome.creatorUserId });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("creator_reset.failed", { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: "Couldn't reset the password. Try again in a minute." }, { status: 500 });
  }
}
