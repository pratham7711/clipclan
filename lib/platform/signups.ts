import { db } from "@/lib/db";

/**
 * Every creator-app account, newest first, for the operator's sign-ups list.
 *
 * Cross-tenant by design, like the rest of /platform: callers must have passed
 * isPlatformAdmin() first. The select is explicit so the password hash and the
 * bank fields on CreatorUser are never read, and no token column on a social
 * account or a TikTok business connection is either.
 */

export type SignupAccount = {
  platform: string;
  handle: string;
  /** "oauth" when the creator authorised it; "manual" or "dev" rows are not a connection. */
  origin: string | null;
  followers: number;
};

export type CreatorSignup = {
  id: string;
  name: string;
  handle: string;
  email: string;
  signedUpAt: string;
  emailVerifiedAt: string | null;
  accounts: SignupAccount[];
  /** True once any platform account is authorised (portal OAuth or TikTok business login). */
  connected: boolean;
  orgs: string[];
  referredBy: { name: string; handle: string } | null;
};

export type SignupList = {
  rows: CreatorSignup[];
  total: number;
  verified: number;
  connected: number;
  limit: number;
};

export const SIGNUP_LIST_LIMIT = 500;

export async function listCreatorSignups(limit = SIGNUP_LIST_LIMIT): Promise<SignupList> {
  const [users, total, verified] = await Promise.all([
    db.creatorUser.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        name: true,
        handle: true,
        email: true,
        createdAt: true,
        emailVerification: { select: { verifiedAt: true } },
        socialAccounts: {
          select: { platform: true, handle: true, origin: true, followersCount: true },
          orderBy: { createdAt: "asc" },
        },
        tiktokBusiness: { select: { username: true } },
        rosterRows: { select: { org: { select: { name: true } } } },
        referredBy: { select: { referrer: { select: { name: true, handle: true } } } },
      },
    }),
    db.creatorUser.count(),
    db.creatorEmailVerification.count(),
  ]);

  const rows: CreatorSignup[] = users.map((u) => {
    const seen = new Set<string>();
    const accounts: SignupAccount[] = [];
    for (const a of u.socialAccounts) {
      const key = `${a.platform}:${a.handle.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      accounts.push({ platform: a.platform, handle: a.handle, origin: a.origin, followers: a.followersCount });
    }
    return {
      id: u.id,
      name: u.name,
      handle: u.handle,
      email: u.email,
      signedUpAt: u.createdAt.toISOString(),
      emailVerifiedAt: u.emailVerification?.verifiedAt.toISOString() ?? null,
      accounts,
      connected: accounts.some((a) => a.origin === "oauth") || u.tiktokBusiness !== null,
      orgs: [...new Set(u.rosterRows.map((r) => r.org.name))].sort(),
      referredBy: u.referredBy ? { name: u.referredBy.referrer.name, handle: u.referredBy.referrer.handle } : null,
    };
  });

  return {
    rows,
    total,
    verified,
    connected: rows.filter((r) => r.connected).length,
    limit,
  };
}
