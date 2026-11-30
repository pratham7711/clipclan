// CreatorReferral: which creator's referral link an account signed up through
// (lib/portal/referrals.ts).
//
// Idempotent, because it runs from two places: the tracked Prisma migration,
// and /api/admin/migrate-creator-referrals on production, which has no usable
// _prisma_migrations lineage (never `migrate deploy` there). Additive only:
// one new table. Until it exists sign-up works as before and records nothing,
// and the leaderboard is empty.

export const REFERRAL_TABLES = ["CreatorReferral"] as const;

export const REFERRAL_DDL: string[] = [
  `CREATE TABLE IF NOT EXISTS "CreatorReferral" (
    "referredId" TEXT NOT NULL,
    "referrerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CreatorReferral_pkey" PRIMARY KEY ("referredId")
  )`,
  `CREATE INDEX IF NOT EXISTS "CreatorReferral_referrerId_idx" ON "CreatorReferral"("referrerId")`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CreatorReferral_referredId_fkey') THEN
      ALTER TABLE "CreatorReferral" ADD CONSTRAINT "CreatorReferral_referredId_fkey"
        FOREIGN KEY ("referredId") REFERENCES "CreatorUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
  END $$`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CreatorReferral_referrerId_fkey') THEN
      ALTER TABLE "CreatorReferral" ADD CONSTRAINT "CreatorReferral_referrerId_fkey"
        FOREIGN KEY ("referrerId") REFERENCES "CreatorUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
  END $$`,
];

/** A query failed because the table is not there yet. */
export function isMissingReferralTable(e: unknown): boolean {
  const code = (e as { code?: string })?.code;
  const message = e instanceof Error ? e.message : String(e);
  return code === "P2021" || REFERRAL_TABLES.some((t) => message.includes(t));
}
