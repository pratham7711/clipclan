import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { appOrigin } from "@/lib/portal/creatorEmailVerification";
import { requestCreatorPasswordReset } from "@/lib/portal/creatorPasswordReset";
import { rateLimit, rateLimitKey } from "@/lib/rateLimit";
import { requestLogger } from "@/lib/observability/requestLogger";

/**
 * POST /api/portal/auth/forgot-password { email } -- mails a creator a link to
 * choose a new password. Answers the same for every address, so it cannot be
 * used to find out who has an account; the link only ever goes to the address.
 */
const Body = z.object({ email: z.string().trim().toLowerCase().email() });

export async function POST(request: NextRequest) {
  const { logger } = requestLogger("portal/auth/forgot-password");
  const rl = rateLimit({ key: rateLimitKey("portal/auth/forgot-password", request), limit: 5, windowMs: 60 * 1000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });

  try {
    await requestCreatorPasswordReset({ email: parsed.data.email, origin: appOrigin(request.nextUrl.origin) });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("creator_reset.request_failed", { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: "Couldn't send a reset link. Try again in a minute." }, { status: 500 });
  }
}
