import { opsDb } from "./opsTables";

/**
 * Waits for the database to answer before a cron starts its work.
 *
 * Production's Neon compute scales to zero after five idle minutes, so the
 * cron that finds it asleep is the one that wakes it. A wake is usually quick
 * but has no upper bound: across the 1,897 wakes from 30 Oct to 1 Dec 2026 the
 * median was 595 ms, the p99 3.6 s and the slowest 15.4 s (1 Dec, 00:00:40 UTC).
 * The pool gives a new connection 5 s (lib/db.ts) and Vercel never retries a
 * cron that fails, so that one slow wake cost the 00:00 sync-posts and
 * auto-approve-submissions runs outright.
 *
 * Neon's proxy holds a connection open while the compute starts, and the start
 * carries on after a client gives up (on 1 Dec it finished at 00:00:55, five
 * seconds after both crons had failed), so each retry finds the wake further
 * along. Only a connection failure is retried. Anything else, such as a refused
 * password, is the handler's to report, so this returns at once.
 *
 * Budget: no new attempt starts once 20 s have passed, so the wait ends within
 * about 25 s. The long crons set a 240 s deadline plus a 30 s abandon window
 * when their handler starts (lib/ops/waitUntil), leaving 30 s of the 300 s
 * maxDuration. A wait this long happens only when the database was asleep and
 * slow to wake, and it comes out of that margin.
 */

export const WAKE_BUDGET_MS = 20_000;
export const WAKE_PAUSE_MS = 1_000;

const CONNECTION_FAILURE =
  /connection terminated|connection timeout|timeout expired|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|can't reach database|server has closed the connection|P1001|P1017/i;

/** True for an error that means "could not reach the database", looking through up to three causes. */
export function isConnectionFailure(error: unknown): boolean {
  const parts: string[] = [];
  let e: unknown = error;
  for (let depth = 0; e != null && depth < 3; depth++) {
    if (e instanceof Error) {
      parts.push(e.message);
      const code = (e as { code?: unknown }).code;
      if (typeof code === "string") parts.push(code);
      e = (e as { cause?: unknown }).cause;
    } else {
      parts.push(String(e));
      break;
    }
  }
  return CONNECTION_FAILURE.test(parts.join(" "));
}

export type DatabaseWake = { ok: boolean; attempts: number; waitedMs: number; error?: string };

async function selectOne(): Promise<void> {
  const db = await opsDb();
  await db.$queryRawUnsafe("SELECT 1");
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function waitForDatabase(
  options: {
    probe?: () => Promise<unknown>;
    budgetMs?: number;
    pauseMs?: number;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
  } = {},
): Promise<DatabaseWake> {
  const {
    probe = selectOne,
    budgetMs = WAKE_BUDGET_MS,
    pauseMs = WAKE_PAUSE_MS,
    now = Date.now,
    sleep = pause,
  } = options;
  const started = now();
  let attempts = 0;
  for (;;) {
    attempts++;
    try {
      await probe();
      return { ok: true, attempts, waitedMs: now() - started };
    } catch (error) {
      if (!isConnectionFailure(error) || now() - started + pauseMs >= budgetMs) {
        return {
          ok: false,
          attempts,
          waitedMs: now() - started,
          error: (error instanceof Error ? error.message : String(error)).slice(0, 300),
        };
      }
    }
    await sleep(pauseMs);
  }
}
