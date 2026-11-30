jest.mock("@/lib/db", () => ({
  db: {
    creatorUser: { findFirst: jest.fn() },
    creatorReferral: { create: jest.fn() },
    $queryRawUnsafe: jest.fn(),
  },
}));

import { db } from "@/lib/db";
import {
  REFERRAL_GIVEAWAY,
  myReferrals,
  normaliseRefHandle,
  recordReferral,
  referralLeaderboard,
  referralPhase,
} from "@/lib/portal/referrals";

const mockDb = db as unknown as {
  creatorUser: { findFirst: jest.Mock };
  creatorReferral: { create: jest.Mock };
  $queryRawUnsafe: jest.Mock;
};

const OPEN = new Date("2026-12-10T12:00:00Z").getTime();
const missingTable = Object.assign(new Error('relation "CreatorReferral" does not exist'), { code: "P2021" });

let now: jest.SpyInstance;
beforeEach(() => {
  jest.clearAllMocks();
  now = jest.spyOn(Date, "now").mockReturnValue(OPEN);
  mockDb.creatorUser.findFirst.mockResolvedValue({ id: "cu-alpha" });
  mockDb.creatorReferral.create.mockResolvedValue({});
});
afterEach(() => now.mockRestore());

describe("normaliseRefHandle", () => {
  it.each([
    ["alpha", "alpha"],
    ["@Alpha", "Alpha"],
    ["  @@a.b_c ", "a.b_c"],
    ["", null],
    [null, null],
    ["a/b", null],
    ["x".repeat(51), null],
  ])("%p -> %p", (raw, out) => expect(normaliseRefHandle(raw as string | null)).toBe(out));
});

describe("referralPhase", () => {
  const opens = REFERRAL_GIVEAWAY.opensAt.getTime();
  const closes = REFERRAL_GIVEAWAY.closesAt.getTime();
  it.each([
    [opens - 1, "soon"],
    [opens, "open"],
    [closes, "open"],
    [closes + 1, "closed"],
  ])("at %p is %p", (at, phase) => expect(referralPhase(at)).toBe(phase));

  it("reads the clock when no time is given", () => {
    expect(referralPhase()).toBe("open");
  });
});

describe("recordReferral", () => {
  it("records the referrer named by the link, matched without regard to case", async () => {
    await expect(recordReferral("cu-new", "@ALPHA")).resolves.toBe(true);
    expect(mockDb.creatorUser.findFirst).toHaveBeenCalledWith({
      where: { handle: { equals: "ALPHA", mode: "insensitive" } },
      select: { id: true },
    });
    expect(mockDb.creatorReferral.create).toHaveBeenCalledWith({ data: { referredId: "cu-new", referrerId: "cu-alpha" } });
  });

  it("ignores a self-referral and an unknown handle", async () => {
    await expect(recordReferral("cu-alpha", "alpha")).resolves.toBe(false);
    mockDb.creatorUser.findFirst.mockResolvedValue(null);
    await expect(recordReferral("cu-new", "nobody")).resolves.toBe(false);
    expect(mockDb.creatorReferral.create).not.toHaveBeenCalled();
  });

  it("records nothing outside the race window", async () => {
    now.mockReturnValue(REFERRAL_GIVEAWAY.opensAt.getTime() - 1);
    await expect(recordReferral("cu-new", "alpha")).resolves.toBe(false);
    now.mockReturnValue(REFERRAL_GIVEAWAY.closesAt.getTime() + 1);
    await expect(recordReferral("cu-new", "alpha")).resolves.toBe(false);
    expect(mockDb.creatorUser.findFirst).not.toHaveBeenCalled();
  });

  it("never throws: a second referrer or a missing table leaves sign-up alone", async () => {
    mockDb.creatorReferral.create.mockRejectedValueOnce(Object.assign(new Error("unique"), { code: "P2002" }));
    await expect(recordReferral("cu-new", "alpha")).resolves.toBe(false);
    mockDb.creatorReferral.create.mockRejectedValueOnce(missingTable);
    await expect(recordReferral("cu-new", "alpha")).resolves.toBe(false);
    mockDb.creatorReferral.create.mockRejectedValueOnce(new Error("connection reset"));
    await expect(recordReferral("cu-new", "alpha")).resolves.toBe(false);
  });
});

describe("leaderboard", () => {
  it("ranks in the order the query returns and totals the counts", async () => {
    mockDb.$queryRawUnsafe.mockResolvedValue([
      { referrerId: "a", handle: "alpha", counted: 3, reached_at: new Date() },
      { referrerId: "b", handle: "bravo", counted: 3, reached_at: new Date() },
      { referrerId: "c", handle: "charlie", counted: 1, reached_at: new Date() },
    ]);
    const board = await referralLeaderboard(2);
    expect(board.available).toBe(true);
    expect(board.entries).toEqual([
      { rank: 1, handle: "alpha", counted: 3 },
      { rank: 2, handle: "bravo", counted: 3 },
    ]);
    expect(board.totalCounted).toBe(7);
    const [sql, , , , domains] = mockDb.$queryRawUnsafe.mock.calls[0];
    expect(sql).toContain("ORDER BY counted DESC, reached_at ASC");
    expect(domains).toEqual(expect.arrayContaining(["clipclan.app", "lkaymedia.com"]));
  });

  it("reads as not available, not as an error, before the table exists", async () => {
    mockDb.$queryRawUnsafe.mockRejectedValue(missingTable);
    await expect(referralLeaderboard()).resolves.toMatchObject({ available: false, entries: [] });
    await expect(myReferrals("cu-1", "me")).resolves.toMatchObject({ available: false, counted: 0, rank: null });
  });

  it("splits a creator's own referrals into counted and waiting", async () => {
    mockDb.$queryRawUnsafe
      .mockResolvedValueOnce([
        { referrerId: "me", referredId: "1", verified_at: new Date(), connected_at: new Date(), counted_at: new Date() },
        { referrerId: "me", referredId: "2", verified_at: null, connected_at: new Date(), counted_at: null },
        { referrerId: "me", referredId: "3", verified_at: new Date(), connected_at: null, counted_at: null },
      ])
      .mockResolvedValueOnce([
        { referrerId: "x", handle: "x", counted: 4, reached_at: new Date() },
        { referrerId: "me", handle: "me", counted: 1, reached_at: new Date() },
      ]);
    await expect(myReferrals("me", "me")).resolves.toEqual({
      available: true,
      handle: "me",
      counted: 1,
      waitingForEmail: 1,
      waitingForConnect: 1,
      rank: 2,
    });
  });
});
