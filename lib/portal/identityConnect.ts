import { db } from "@/lib/db";

/**
 * Connections a creator makes before any agency has rostered them.
 *
 * Such a row has no Creator (creatorId NULL); it belongs to the login
 * (creatorUserId) and its tokens are sealed with the row's own id
 * (tokenAad "row"), because there is no org to seal against.
 *
 * The column only accepts NULL once /api/admin/migrate-creator-referrals has
 * run, and that ships in the same deploy as this code. Until then the connect
 * flow behaves exactly as before: a creator with no roster row is asked to
 * join a campaign first. Once true it stays true for the life of the process;
 * false is re-checked every minute.
 */
export const IDENTITY_CONNECT_DDL = [
  `ALTER TABLE "CreatorSocialAccount" ALTER COLUMN "creatorId" DROP NOT NULL`,
] as const;

let ready = false;
let checkedAt = 0;

export async function identityConnectReady(): Promise<boolean> {
  if (ready) return true;
  if (Date.now() - checkedAt < 60_000) return false;
  checkedAt = Date.now();
  try {
    const rows = await db.$queryRawUnsafe<{ nullable: string }[]>(
      `SELECT is_nullable AS nullable FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'CreatorSocialAccount' AND column_name = 'creatorId'`,
    );
    ready = rows[0]?.nullable === "YES";
  } catch {
    ready = false;
  }
  return ready;
}

/** For tests. */
export function resetIdentityConnectCache() {
  ready = false;
  checkedAt = 0;
}
