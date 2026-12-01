/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";

/* QA on clipclan.app, 2026-12-01: a creator added by hand got no profile link,
   and the hourly roster read selects on links, so it was never read -- the
   roster and every shortlist showed dashes for it indefinitely. Import wrote
   the link; Add creator did not. */

const mockAfter = jest.fn();
jest.mock("next/server", () => ({ ...jest.requireActual("next/server"), after: (fn: () => unknown) => mockAfter(fn) }));

jest.mock("@/lib/db", () => ({
  db: {
    creator: { findFirst: jest.fn(), create: jest.fn() },
    creatorProfileLink: { create: jest.fn() },
  },
}));
jest.mock("@/lib/auth", () => ({ auth: jest.fn() }));
jest.mock("@/lib/audit", () => ({ logAudit: jest.fn() }));
jest.mock("@/lib/creators/rosterTables", () => ({ rosterTablesReady: jest.fn().mockResolvedValue(true) }));
jest.mock("@/lib/creators/linkLookup", () => ({ creatorsByProfileLink: jest.fn().mockResolvedValue([]) }));
jest.mock("@/lib/creators/agencyLookup", () => ({ lookupNewCreatorViaAgency: jest.fn().mockResolvedValue(null) }));
jest.mock("@/lib/creators/profileRefresh", () => ({ refreshRosterProfiles: jest.fn().mockResolvedValue({}) }));

import { POST } from "@/app/api/creators/route";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { lookupNewCreatorViaAgency } from "@/lib/creators/agencyLookup";
import { refreshRosterProfiles } from "@/lib/creators/profileRefresh";

const mockDb = db as unknown as {
  creator: { findFirst: jest.Mock; create: jest.Mock };
  creatorProfileLink: { create: jest.Mock };
};

function add(body: Record<string, unknown>) {
  return POST(
    new NextRequest("http://localhost/api/creators", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    }),
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  (auth as jest.Mock).mockResolvedValue({ user: { id: "user-1", orgId: "org-1", role: "ADMIN" } });
  mockDb.creator.findFirst.mockResolvedValue(null);
  mockDb.creatorProfileLink.create.mockResolvedValue({ id: "link-1" });
});

it("gives a hand-added YouTube creator its primary link and reads it after the response", async () => {
  mockDb.creator.create.mockResolvedValue({ id: "creator-1", name: "Marques Brownlee", handle: "@MKBHD", platform: "YOUTUBE" });
  const res = await add({ name: "Marques Brownlee", handle: "@MKBHD", platform: "YOUTUBE" });
  expect(res.status).toBe(201);
  expect(mockDb.creatorProfileLink.create).toHaveBeenCalledWith({
    data: {
      creatorId: "creator-1",
      orgId: "org-1",
      platform: "YOUTUBE",
      handle: "mkbhd",
      url: "https://www.youtube.com/@mkbhd",
      isPrimary: true,
    },
    select: { id: true },
  });
  expect(mockAfter).toHaveBeenCalledTimes(1);
  await mockAfter.mock.calls[0][0]();
  expect(refreshRosterProfiles).toHaveBeenCalledWith(expect.objectContaining({ linkIds: ["link-1"], limit: 1 }));
});

it("gives a TikTok creator its link but leaves the read to the hourly run", async () => {
  mockDb.creator.create.mockResolvedValue({ id: "creator-2", name: "Khaby", handle: "khaby.lame", platform: "TIKTOK" });
  const res = await add({ name: "Khaby", handle: "khaby.lame" });
  expect(res.status).toBe(201);
  expect(mockDb.creatorProfileLink.create).toHaveBeenCalledWith(
    expect.objectContaining({ data: expect.objectContaining({ platform: "TIKTOK", handle: "khaby.lame", url: "https://www.tiktok.com/@khaby.lame" }) }),
  );
  expect(mockAfter).not.toHaveBeenCalled();
});

it("writes no second link when the Instagram lookup already made one", async () => {
  (lookupNewCreatorViaAgency as jest.Mock).mockResolvedValueOnce({ ok: true, followersCount: 10, postsCount: 1, avgViews: null, via: null });
  mockDb.creator.create.mockResolvedValue({ id: "creator-3", name: "Nike", handle: "nike", platform: "INSTAGRAM" });
  const res = await add({ name: "Nike", handle: "nike", platform: "INSTAGRAM" });
  expect(res.status).toBe(201);
  expect(mockDb.creatorProfileLink.create).not.toHaveBeenCalled();
});

it("still creates the creator when the link is already held", async () => {
  mockDb.creatorProfileLink.create.mockRejectedValue(new Error("Unique constraint failed"));
  mockDb.creator.create.mockResolvedValue({ id: "creator-4", name: "Dup", handle: "dup", platform: "YOUTUBE" });
  const res = await add({ name: "Dup", handle: "dup", platform: "YOUTUBE" });
  expect(res.status).toBe(201);
  expect(mockAfter).not.toHaveBeenCalled();
});
