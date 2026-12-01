import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { sendEmail, emailConfigured } from "@/lib/email";
import { hashPassword } from "@/lib/creator-auth";
import { hashResetToken } from "@/lib/passwordReset";
import { createLogger } from "@/lib/observability/logger";

/**
 * Creator password reset by email.
 *
 * Tokens live in VerificationToken beside the agency's reset ("reset:") and the
 * creator's email confirmation ("creator-verify:"), under their own prefix, so
 * no flow can spend another's link. The row holds the token's sha256, as the
 * agency reset does (lib/passwordReset.ts): the table is not a list of working
 * links.
 */

const PREFIX = "creator-reset:";
export const CREATOR_RESET_TTL_MS = 60 * 60 * 1000;

export function creatorResetIdentifier(email: string): string {
  return `${PREFIX}${email.toLowerCase()}`;
}

export function creatorResetUrl(origin: string, token: string): string {
  return `${origin.replace(/\/+$/, "")}/portal/reset-password?token=${encodeURIComponent(token)}`;
}

/**
 * Mints a link for the address and mails it, if a creator account holds it.
 * Says nothing to the caller about whether one does: the route answers the
 * same for every address.
 */
export async function requestCreatorPasswordReset(opts: { email: string; origin: string }): Promise<void> {
  const log = createLogger({ context: { lib: "creatorPasswordReset" } });
  const email = opts.email.toLowerCase();

  const user = await db.creatorUser.findUnique({ where: { email }, select: { id: true, name: true } });
  if (!user) {
    log.info("creator_reset.unknown_email");
    return;
  }

  const identifier = creatorResetIdentifier(email);
  const token = randomBytes(32).toString("hex");
  await db.verificationToken.deleteMany({ where: { identifier } });
  await db.verificationToken.create({
    data: { identifier, token: hashResetToken(token), expires: new Date(Date.now() + CREATOR_RESET_TTL_MS) },
  });

  if (!emailConfigured()) {
    log.warn("creator_reset.provider_missing", { creatorUserId: user.id });
    return;
  }

  const greeting = user.name?.trim() ? `${user.name.trim()}, someone` : "Someone";
  const sent = await sendEmail({
    kind: "password_reset",
    orgId: null,
    actorEmail: email,
    entityId: user.id,
    to: email,
    subject: `Reset your ${BRAND.name} password`,
    text: [
      `${greeting} asked to reset the password for your ${BRAND.name} creator account.`,
      "",
      "Open this link within the hour to choose a new one:",
      creatorResetUrl(opts.origin, token),
      "",
      "If that wasn't you, ignore this email. The link expires on its own and your current password keeps working.",
    ].join("\n"),
  });
  if (!sent.sent) log.error("creator_reset.send_failed", { reason: sent.reason, creatorUserId: user.id });
}

export type CreatorResetOutcome = { ok: true; creatorUserId: string } | { ok: false };

/**
 * Spends a link: sets the new password, signs the account out everywhere and
 * clears every reset link for the address. Opening a link sent to the inbox
 * also proves the creator owns that inbox, so an unconfirmed account is
 * confirmed here rather than sent off to find a second email.
 */
export async function resetCreatorPassword(rawToken: string, password: string): Promise<CreatorResetOutcome> {
  const tokenHash = hashResetToken(rawToken);
  const record = await db.verificationToken.findUnique({ where: { token: tokenHash } });
  if (!record || !record.identifier.startsWith(PREFIX)) return { ok: false };

  if (record.expires.getTime() < Date.now()) {
    await db.verificationToken.deleteMany({ where: { token: tokenHash } });
    return { ok: false };
  }

  const email = record.identifier.slice(PREFIX.length);
  const user = await db.creatorUser.findUnique({ where: { email }, select: { id: true } });
  if (!user) {
    await db.verificationToken.deleteMany({ where: { token: tokenHash } });
    return { ok: false };
  }

  const passwordHash = await hashPassword(password);
  await db.$transaction([
    db.creatorUser.update({ where: { id: user.id }, data: { passwordHash } }),
    db.creatorSession.deleteMany({ where: { creatorUserId: user.id } }),
    db.verificationToken.deleteMany({ where: { identifier: record.identifier } }),
  ]);

  const confirmed = await db.creatorEmailVerification.findUnique({
    where: { creatorUserId: user.id },
    select: { creatorUserId: true },
  });
  if (!confirmed) await db.creatorEmailVerification.create({ data: { creatorUserId: user.id } });

  return { ok: true, creatorUserId: user.id };
}
