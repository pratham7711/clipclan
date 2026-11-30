import { NextRequest, NextResponse } from "next/server";
import { bearerMatches } from "@/lib/http/bearer";
import { db } from "@/lib/db";
import { REFERRAL_DDL, REFERRAL_TABLES } from "@/lib/portal/referralDdl";
import { IDENTITY_CONNECT_DDL } from "@/lib/portal/identityConnect";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const LOCK_TIMEOUT = "SET LOCAL lock_timeout = '3s'";

/**
 * Creates CreatorReferral on production, where `migrate deploy` must never
 * run, and lets CreatorSocialAccount.creatorId be NULL so a creator no agency
 * has added can connect to their own login (lib/portal/identityConnect.ts).
 * Dropping NOT NULL changes no row; it is a catalogue change only. Same ADMIN_MIGRATE_TOKEN gate as /api/admin/migrate-tiktok-business:
 * GET reports and changes nothing, POST applies and reports before and after.
 * Adds a table and relaxes one constraint; rewrites no row. Safe to run at
 * any time after the code that reads the table is deployed.
 */
function authorize(request: NextRequest) {
  const token = process.env.ADMIN_MIGRATE_TOKEN;
  if (!token) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!bearerMatches(request.headers.get("authorization"), token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

async function inspect() {
  const tables = await db.$queryRawUnsafe<{ table_name: string }[]>(
    `SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name IN (${REFERRAL_TABLES.map((t) => `'${t}'`).join(", ")})`,
  );
  const present = new Set(tables.map((t) => t.table_name));
  const missingTables = REFERRAL_TABLES.filter((t) => !present.has(t));
  const ready = missingTables.length === 0;
  const column = await db.$queryRawUnsafe<{ is_nullable: string }[]>(
    `SELECT is_nullable FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'CreatorSocialAccount' AND column_name = 'creatorId'`,
  );
  const creatorIdNullable = column[0]?.is_nullable === "YES";
  return {
    ready: ready && creatorIdNullable,
    missingTables,
    creatorIdNullable,
    referrals: ready ? await db.creatorReferral.count() : 0,
    loginConnections: creatorIdNullable ? await db.creatorSocialAccount.count({ where: { creatorId: null } }) : 0,
  };
}

export async function GET(request: NextRequest) {
  const denied = authorize(request);
  if (denied) return denied;
  try {
    return NextResponse.json({ ok: true, ...(await inspect()) });
  } catch (e) {
    return NextResponse.json({ error: String(e instanceof Error ? e.message : e) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = authorize(request);
  if (denied) return denied;
  try {
    const before = await inspect();
    /* One statement per call: executeRawUnsafe uses the extended protocol.
       Each runs in its own transaction with a lock timeout, so an ALTER that
       has to wait for a busy table gives up instead of queueing every query
       on that table behind it. SET LOCAL ends with the transaction, so
       nothing sticks to the pooled connection. Idempotent: rerun on timeout. */
    for (const stmt of [...REFERRAL_DDL, ...IDENTITY_CONNECT_DDL]) {
      await db.$transaction([db.$executeRawUnsafe(LOCK_TIMEOUT), db.$executeRawUnsafe(stmt)]);
    }
    return NextResponse.json({ ok: true, before, after: await inspect() });
  } catch (e) {
    return NextResponse.json({ error: String(e instanceof Error ? e.message : e) }, { status: 500 });
  }
}
