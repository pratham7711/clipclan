/**
 * @jest-environment node
 *
 * A cron waits out a slow Neon wake instead of failing on its first query, and
 * stops at once on anything that is not a connection failure.
 */
jest.mock("@/lib/db", () => ({ db: {} }));

import { isConnectionFailure, waitForDatabase, WAKE_BUDGET_MS, WAKE_PAUSE_MS } from "@/lib/ops/dbWake";

const POOL_CONNECT_TIMEOUT_MS = 5_000;
const TIMEOUT = "Connection terminated due to connection timeout";

/** A clock and a database that becomes reachable at `readyAt`. Each attempt is
 *  held for up to the pool's connect timeout, as Neon's proxy holds it while the
 *  compute starts. */
function wakingDatabase(readyAt: number) {
  let t = 0;
  const now = () => t;
  const sleep = jest.fn(async (ms: number) => {
    t += ms;
  });
  const probe = jest.fn(async () => {
    if (t + POOL_CONNECT_TIMEOUT_MS >= readyAt) {
      t = Math.max(t, readyAt);
      return [{ "?column?": 1 }];
    }
    t += POOL_CONNECT_TIMEOUT_MS;
    throw new Error(TIMEOUT);
  });
  return { now, sleep, probe };
}

describe("waitForDatabase", () => {
  it("answers on the first attempt when the database is awake", async () => {
    const { now, sleep, probe } = wakingDatabase(0);
    await expect(waitForDatabase({ probe, now, sleep })).resolves.toEqual({ ok: true, attempts: 1, waitedMs: 0 });
    expect(sleep).not.toHaveBeenCalled();
  });

  it("rides out the 15.4 s wake of 1 Dec 2026 that failed both 00:00 crons", async () => {
    const { now, sleep, probe } = wakingDatabase(15_426);
    const wake = await waitForDatabase({ probe, now, sleep });
    expect(wake).toEqual({ ok: true, attempts: 3, waitedMs: 15_426 });
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(WAKE_PAUSE_MS);
  });

  it("gives up once the budget is spent and says why", async () => {
    const { now, sleep, probe } = wakingDatabase(60_000);
    const wake = await waitForDatabase({ probe, now, sleep });
    expect(wake.ok).toBe(false);
    expect(wake.error).toBe(TIMEOUT);
    expect(wake.attempts).toBe(4);
    expect(wake.waitedMs).toBeLessThanOrEqual(WAKE_BUDGET_MS + POOL_CONNECT_TIMEOUT_MS);
  });

  it("does not retry an error that is not about reaching the database", async () => {
    const probe = jest.fn().mockRejectedValue(new Error('password authentication failed for user "app"'));
    const sleep = jest.fn();
    const wake = await waitForDatabase({ probe, sleep });
    expect(wake).toMatchObject({ ok: false, attempts: 1, error: 'password authentication failed for user "app"' });
    expect(sleep).not.toHaveBeenCalled();
  });
});

describe("isConnectionFailure", () => {
  it.each([
    ["the 1 Dec pg error", new Error(TIMEOUT)],
    ["a reset socket", Object.assign(new Error("read failed"), { code: "ECONNRESET" })],
    ["a DNS miss", new Error("getaddrinfo ENOTFOUND ep-red-star.example")],
    ["Prisma's unreachable error", new Error("P1001: Can't reach database server")],
    ["a timeout wrapped as a cause", new Error("query failed", { cause: new Error(TIMEOUT) })],
  ])("recognises %s", (_label, error) => {
    expect(isConnectionFailure(error)).toBe(true);
  });

  it.each([
    ["a query error", new Error('relation "Post" does not exist')],
    ["a non-error value", "boom"],
    ["nothing", undefined],
  ])("rejects %s", (_label, error) => {
    expect(isConnectionFailure(error)).toBe(false);
  });
});
