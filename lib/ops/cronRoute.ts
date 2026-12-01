import { NextRequest, NextResponse } from "next/server";
import { createLogger } from "@/lib/observability/logger";
import type { CronJobName } from "./cronJobs";
import { recordCronFinish, recordCronStart } from "./heartbeat";
import { cronKillKey, isKilled } from "./killSwitch";
import { waitForDatabase } from "./dbWake";
import { bearerMatches } from "@/lib/http/bearer";

/**
 * The one wrapper every cron route goes through:
 *
 *   export const GET = cronRoute("sync-posts", run);
 *
 * It does four things around the route's own handler, and nothing to its
 * response:
 *   0. it waits for the database to answer (lib/ops/dbWake), so a cron that
 *      finds the Neon compute asleep and slow to wake runs late instead of
 *      failing on its first query; if the database still does not answer, the
 *      handler runs anyway and reports the failure as it always has;
 *   1. a killed job ("cron:<job>" off on /platform/ops) answers
 *      200 {ok:true, skipped:"killed"} without running;
 *   2. a start heartbeat before the handler and a finish heartbeat after it --
 *      ok when the handler answered below 400, failed (with the body, cut
 *      short) otherwise or when it threw;
 *   3. a request without the cron secret goes straight to the handler, which
 *      answers 401 as it always has. So an anonymous caller can neither read a
 *      switch nor write a heartbeat.
 *
 * A dry run (?dryRun=1) is an operator asking a question, not the schedule
 * running, so it writes no heartbeat: it must not make a job that stopped
 * firing look alive.
 */

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  return bearerMatches(request.headers.get("authorization"), secret);
}

async function failureText(res: Response): Promise<string> {
  try {
    const text = await res.clone().text();
    return `HTTP ${res.status}${text ? `: ${text}` : ""}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

export function cronRoute(
  job: CronJobName,
  handler: (request: NextRequest) => Promise<Response>
): (request: NextRequest) => Promise<Response> {
  return async function cronGuarded(request: NextRequest): Promise<Response> {
    if (!authorized(request)) return handler(request);

    if (process.env.DATABASE_URL) {
      const wake = await waitForDatabase();
      if (!wake.ok) {
        createLogger({ context: { route: `cron/${job}` } }).error("database did not answer; running the job anyway", {
          job,
          attempts: wake.attempts,
          waitedMs: wake.waitedMs,
          error: wake.error,
        });
      } else if (wake.attempts > 1) {
        createLogger({ context: { route: `cron/${job}` } }).warn("database was waking; the job waited for it", {
          job,
          attempts: wake.attempts,
          waitedMs: wake.waitedMs,
        });
      }
    }

    if (await isKilled(cronKillKey(job))) {
      createLogger({ context: { route: `cron/${job}` } }).warn("cron skipped: kill switch is on", { job });
      return NextResponse.json({ ok: true, skipped: "killed", job });
    }

    const dryRun = request.nextUrl.searchParams.get("dryRun") === "1";
    const beat = dryRun ? null : await recordCronStart(job);
    let res: Response;
    try {
      res = await handler(request);
    } catch (e) {
      if (beat) await recordCronFinish(beat, { ok: false, error: e instanceof Error ? e.message : String(e) });
      throw e;
    }
    if (beat) {
      const ok = res.status < 400;
      await recordCronFinish(beat, { ok, error: ok ? null : await failureText(res) });
    }
    return res;
  };
}
