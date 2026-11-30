/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import { randomBytes } from "crypto";

process.env.TOKEN_ENCRYPTION_KEY = randomBytes(32).toString("base64");

import { GET as listConnections, DELETE as deleteConnection } from "@/app/api/portal/connections/route";
import { GET as startConnect } from "@/app/api/portal/connections/[platform]/start/route";
import { GET as oauthCallback } from "@/app/api/portal/connections/[platform]/callback/route";
import { decrypt, encrypt } from "@/lib/crypto/encrypt";

jest.mock("@/lib/db", () => ({
  db: {
    creator: { findMany: jest.fn(), findFirst: jest.fn(), updateMany: jest.fn() },
    creatorSocialAccount: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      count: jest.fn(),
    },
    creatorAccountState: { deleteMany: jest.fn() },
  },
}));
jest.mock("@/lib/creator-auth", () => ({ getCreatorSession: jest.fn() }));
jest.mock("@/lib/portal/identityConnect", () => ({ identityConnectReady: jest.fn() }));
jest.mock("@/lib/creators/grants", () => ({
  ...jest.requireActual("@/lib/creators/grants"),
  recordGrant: jest.fn(),
  revokeGrantsForConnections: jest.fn(),
}));
jest.mock("@/lib/platforms/accountState", () => ({
  ...jest.requireActual("@/lib/platforms/accountState"),
  accountStatesFor: jest.fn(),
}));

import { db } from "@/lib/db";
import { getCreatorSession } from "@/lib/creator-auth";
import { identityConnectReady } from "@/lib/portal/identityConnect";
import { recordGrant } from "@/lib/creators/grants";
import { accountStatesFor } from "@/lib/platforms/accountState";

const mockDb = db as unknown as {
  creator: { findMany: jest.Mock; findFirst: jest.Mock; updateMany: jest.Mock };
  creatorSocialAccount: Record<
    "findMany" | "findFirst" | "findUnique" | "upsert" | "update" | "delete" | "deleteMany" | "count",
    jest.Mock
  >;
};

const session = {
  id: "sess-1",
  creatorUserId: "cu-1",
  email: "creator@demo.com",
  name: "New Creator",
  handle: "newcreator",
};

const req = (url: string, init?: ConstructorParameters<typeof NextRequest>[1]) => new NextRequest(url, init);
const params = (platform: string) => ({ params: Promise.resolve({ platform }) });

const originalFetch = global.fetch;

beforeEach(() => {
  jest.clearAllMocks();
  (getCreatorSession as jest.Mock).mockResolvedValue(session);
  (identityConnectReady as jest.Mock).mockResolvedValue(true);
  (accountStatesFor as jest.Mock).mockResolvedValue(new Map());
  // No agency has this creator on its roster.
  mockDb.creator.findMany.mockResolvedValue([]);
  mockDb.creator.findFirst.mockResolvedValue(null);
  mockDb.creatorSocialAccount.findMany.mockResolvedValue([]);
  mockDb.creatorSocialAccount.findUnique.mockResolvedValue(null);
  mockDb.creatorSocialAccount.count.mockResolvedValue(0);
  mockDb.creatorSocialAccount.upsert.mockImplementation((args: any) => Promise.resolve({ id: args.create.id }));
  process.env.INSTAGRAM_CLIENT_ID = "ig-id";
  process.env.INSTAGRAM_CLIENT_SECRET = "ig-secret";
});

afterEach(() => {
  global.fetch = originalFetch;
});

function runInstagramCallback() {
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: "t", expires_in: 3600 }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: "long-lived", expires_in: 5_184_000 }) })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: [{ instagram_business_account: { id: "ig-9", username: "newcreator", followers_count: 10, follows_count: 1 } }],
      }),
    })
    .mockResolvedValue({ ok: false, json: async () => ({}) });
  return oauthCallback(
    req("http://localhost:3009/api/portal/connections/instagram/callback?state=st&code=c", {
      headers: { cookie: "portal_oauth_state=st" },
    }),
    params("instagram"),
  );
}

describe("a creator no agency has added", () => {
  it("can start a connection once the column allows it", async () => {
    const res = await startConnect(req("http://localhost:3009/api/portal/connections/instagram/start"), params("instagram"));
    expect(res.headers.get("location")).not.toContain("reason=creator");
  });

  it("is still asked to join first while the column does not allow it", async () => {
    (identityConnectReady as jest.Mock).mockResolvedValue(false);
    const res = await startConnect(req("http://localhost:3009/api/portal/connections/instagram/start"), params("instagram"));
    expect(res.headers.get("location")).toContain("reason=creator");
  });

  it("stores the connection on the login, sealed with the row's own id, and grants no org", async () => {
    const res = await runInstagramCallback();
    expect(res.headers.get("location")).toContain("connected=instagram");

    expect(mockDb.creatorSocialAccount.upsert).toHaveBeenCalledTimes(1);
    const args = mockDb.creatorSocialAccount.upsert.mock.calls[0][0];
    expect(args.where).toEqual({
      creatorUserId_platform_platformUserId: { creatorUserId: "cu-1", platform: "INSTAGRAM", platformUserId: "ig-9" },
    });
    expect(args.create.creatorId).toBeNull();
    expect(args.create.creatorUserId).toBe("cu-1");
    expect(args.create.tokenAad).toBe("row");
    expect(decrypt(args.create.accessToken, args.create.id)).toBe("long-lived");
    expect(() => decrypt(args.create.accessToken, "org-1")).toThrow();

    expect(recordGrant).not.toHaveBeenCalled();
    expect(mockDb.creator.updateMany).not.toHaveBeenCalled();
  });

  it("refuses when the column does not allow it yet", async () => {
    (identityConnectReady as jest.Mock).mockResolvedValue(false);
    const res = await runInstagramCallback();
    expect(res.headers.get("location")).toContain("reason=creator");
    expect(mockDb.creatorSocialAccount.upsert).not.toHaveBeenCalled();
  });

  it("re-seals with the winning row's id when two callbacks race", async () => {
    mockDb.creatorSocialAccount.upsert.mockResolvedValue({ id: "row-that-won" });
    await runInstagramCallback();
    const update = mockDb.creatorSocialAccount.update.mock.calls.find((c: any[]) => c[0].where.id === "row-that-won");
    expect(update).toBeDefined();
    expect(decrypt(update![0].data.accessToken, "row-that-won")).toBe("long-lived");
  });

  it("lists the login's own connections and offers Connect", async () => {
    mockDb.creatorSocialAccount.findMany.mockResolvedValue([
      { id: "row-1", platform: "INSTAGRAM", handle: "newcreator", accessToken: encrypt("x", "row-1"), origin: "oauth" },
    ]);
    const body = await (await listConnections()).json();
    expect(body.canConnect).toBe(true);
    expect(body.accounts.map((a: any) => a.id)).toEqual(["row-1"]);
    expect(mockDb.creatorSocialAccount.findMany.mock.calls[0][0].where).toEqual({
      OR: [{ creatorId: null, creatorUserId: "cu-1" }],
    });
  });

  it("disconnects its own login row", async () => {
    mockDb.creatorSocialAccount.findFirst.mockResolvedValue({
      id: "row-1",
      creatorId: null,
      creatorUserId: "cu-1",
      tokenAad: "row",
      platform: "YOUTUBE",
      accessToken: encrypt("yt", "row-1"),
      origin: "oauth",
    });
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    const res = await deleteConnection(
      req("http://localhost:3009/api/portal/connections?id=row-1", { method: "DELETE" }),
    );
    expect(res.status).toBe(200);
    expect(mockDb.creatorSocialAccount.delete).toHaveBeenCalledWith({ where: { id: "row-1" } });
    // The revoke opened the token with the row's id.
    expect(
      (global.fetch as jest.Mock).mock.calls.some(
        ([url, init]) => String(url).includes("oauth2.googleapis.com/revoke") && String(init?.body) === "token=yt",
      ),
    ).toBe(true);
  });

  it("will not disconnect another login's row", async () => {
    mockDb.creatorSocialAccount.findFirst.mockResolvedValue({
      id: "row-2",
      creatorId: null,
      creatorUserId: "cu-someone-else",
      tokenAad: "row",
      platform: "YOUTUBE",
      accessToken: encrypt("yt", "row-2"),
      origin: "oauth",
    });
    const res = await deleteConnection(
      req("http://localhost:3009/api/portal/connections?id=row-2", { method: "DELETE" }),
    );
    expect(res.status).toBe(404);
    expect(mockDb.creatorSocialAccount.delete).not.toHaveBeenCalled();
  });
});

describe("a creator an agency has since added", () => {
  it("drops the login copy once the roster row holds the same account", async () => {
    mockDb.creator.findMany.mockImplementation((args: any) =>
      Promise.resolve(args?.where && "creatorUserId" in args.where ? [{ id: "c1", orgId: "org-1" }] : [{ id: "c1", orgId: "org-1", creatorUserId: "cu-1" }]),
    );
    mockDb.creator.findFirst.mockResolvedValue({ id: "c1", orgId: "org-1", creatorUserId: "cu-1" });
    mockDb.creatorSocialAccount.upsert.mockResolvedValue({ id: "roster-row" });
    mockDb.creatorSocialAccount.findMany.mockImplementation((args: any) =>
      Promise.resolve(args?.where?.creatorId === null ? [{ id: "login-row" }] : []),
    );
    const res = await runInstagramCallback();
    expect(res.headers.get("location")).toContain("connected=instagram");
    expect(mockDb.creatorSocialAccount.upsert.mock.calls[0][0].where).toHaveProperty("creatorId_platform_platformUserId");
    expect(mockDb.creatorSocialAccount.deleteMany).toHaveBeenCalledWith({ where: { id: { in: ["login-row"] } } });
  });
});
