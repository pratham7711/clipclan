CREATE TABLE IF NOT EXISTS "CreatorReferral" (
    "referredId" TEXT NOT NULL,
    "referrerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CreatorReferral_pkey" PRIMARY KEY ("referredId")
  );

CREATE INDEX IF NOT EXISTS "CreatorReferral_referrerId_idx" ON "CreatorReferral"("referrerId");

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CreatorReferral_referredId_fkey') THEN
      ALTER TABLE "CreatorReferral" ADD CONSTRAINT "CreatorReferral_referredId_fkey"
        FOREIGN KEY ("referredId") REFERENCES "CreatorUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
  END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CreatorReferral_referrerId_fkey') THEN
      ALTER TABLE "CreatorReferral" ADD CONSTRAINT "CreatorReferral_referrerId_fkey"
        FOREIGN KEY ("referrerId") REFERENCES "CreatorUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
  END $$;

-- A creator no agency has added connects to their own login (creatorUserId);
-- such a row has no Creator.
ALTER TABLE "CreatorSocialAccount" ALTER COLUMN "creatorId" DROP NOT NULL;
