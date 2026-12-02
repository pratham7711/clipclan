jest.mock("@/lib/db", () => ({
  db: {
    creatorUser: { findMany: jest.fn(), count: jest.fn() },
    creatorEmailVerification: { count: jest.fn() },
  },
}));

import { db } from "@/lib/db";
import { listCreatorSignups } from "@/lib/platform/signups";

const findMany = db.creatorUser.findMany as jest.Mock;
const count = db.creatorUser.count as jest.Mock;
const verifiedCount = db.creatorEmailVerification.count as jest.Mock;

function user(over: Record<string, unknown> = {}) {
  return {
    id: "u1",
    name: "Asha",
    handle: "asha",
    email: "asha@example.com",
    createdAt: new Date("2026-12-01T10:00:00Z"),
    emailVerification: null,
    socialAccounts: [],
    tiktokBusiness: null,
    rosterRows: [],
    referredBy: null,
    ...over,
  };
}

function selectedKeys(sel: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(sel).flatMap(([k, v]) => {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && "select" in (v as object)) return [path, ...selectedKeys((v as { select: Record<string, unknown> }).select, path)];
    return [path];
  });
}

beforeEach(() => {
  findMany.mockReset();
  count.mockReset().mockResolvedValue(0);
  verifiedCount.mockReset().mockResolvedValue(0);
});

describe("listCreatorSignups", () => {
  it("never selects the password hash, bank fields or any token", async () => {
    findMany.mockResolvedValue([]);
    await listCreatorSignups();
    const keys = selectedKeys(findMany.mock.calls[0][0].select);
    const forbidden = keys.filter((k) => /password|bank|token|refresh|access/i.test(k));
    expect(forbidden).toEqual([]);
    expect(keys).toEqual(expect.arrayContaining(["email", "createdAt", "socialAccounts.handle"]));
  });

  it("lists newest first and caps the read", async () => {
    findMany.mockResolvedValue([]);
    await listCreatorSignups(25);
    expect(findMany.mock.calls[0][0]).toMatchObject({ orderBy: { createdAt: "desc" }, take: 25 });
  });

  it("counts a creator as connected only through an authorised account", async () => {
    findMany.mockResolvedValue([
      user({ id: "typed", socialAccounts: [{ platform: "INSTAGRAM", handle: "a", origin: "manual", followersCount: 10 }] }),
      user({ id: "oauth", socialAccounts: [{ platform: "INSTAGRAM", handle: "b", origin: "oauth", followersCount: 10 }] }),
      user({ id: "ttb", tiktokBusiness: { username: "c" } }),
    ]);
    count.mockResolvedValue(3);
    const list = await listCreatorSignups();
    expect(list.rows.map((r) => [r.id, r.connected])).toEqual([["typed", false], ["oauth", true], ["ttb", true]]);
    expect(list.connected).toBe(2);
  });

  it("shows one account per platform and handle, and each org once", async () => {
    findMany.mockResolvedValue([
      user({
        socialAccounts: [
          { platform: "TIKTOK", handle: "Asha", origin: "oauth", followersCount: 1200 },
          { platform: "TIKTOK", handle: "asha", origin: "oauth", followersCount: 1200 },
          { platform: "YOUTUBE", handle: "asha", origin: "oauth", followersCount: 50 },
        ],
        rosterRows: [{ org: { name: "LKM" } }, { org: { name: "Beta" } }, { org: { name: "LKM" } }],
        emailVerification: { verifiedAt: new Date("2026-12-01T10:05:00Z") },
        referredBy: { referrer: { name: "Ravi", handle: "ravi" } },
      }),
    ]);
    const [row] = (await listCreatorSignups()).rows;
    expect(row.accounts.map((a) => `${a.platform}:${a.handle}`)).toEqual(["TIKTOK:Asha", "YOUTUBE:asha"]);
    expect(row.orgs).toEqual(["Beta", "LKM"]);
    expect(row.emailVerifiedAt).toBe("2026-12-01T10:05:00.000Z");
    expect(row.referredBy).toEqual({ name: "Ravi", handle: "ravi" });
  });
});
