/**
 * @jest-environment node
 */

/**
 * Creator password reset by email.
 *
 * Pinned: the request answers the same for every address; the link goes only
 * to the address and is stored as its hash; a link is spent once, only by this
 * flow, and spending it signs the account out everywhere and confirms the inbox.
 */
import { NextRequest } from "next/server";
import { createHash } from "crypto";

jest.mock("@/lib/db", () => ({
  db: {
    creatorUser: { findUnique: jest.fn(), update: jest.fn() },
    creatorSession: { deleteMany: jest.fn() },
    creatorEmailVerification: { findUnique: jest.fn(), create: jest.fn() },
    verificationToken: { deleteMany: jest.fn(), create: jest.fn(), findUnique: jest.fn() },
    $transaction: jest.fn(),
  },
}));

jest.mock("@/lib/email", () => ({
  emailConfigured: jest.fn(),
  sendEmail: jest.fn(),
}));

jest.mock("@/lib/creator-auth", () => ({
  hashPassword: jest.fn(async (p: string) => `hashed:${p}`),
}));

const mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() };
jest.mock("@/lib/observability/logger", () => ({ createLogger: () => mockLog }));
jest.mock("@/lib/observability/requestLogger", () => ({ requestLogger: () => ({ requestId: "r", logger: mockLog }) }));

jest.mock("@/lib/rateLimit", () => ({
  rateLimit: jest.fn(() => ({ allowed: true })),
  rateLimitKey: jest.fn(() => "key"),
}));

import { POST as forgot } from "@/app/api/portal/auth/forgot-password/route";
import { POST as reset } from "@/app/api/portal/auth/reset-password/route";
import { db } from "@/lib/db";
import { emailConfigured, sendEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rateLimit";

const mockDb = db as any;
const mockSend = sendEmail as jest.Mock;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

const post = (path: string, body: unknown) =>
  new NextRequest(`https://clipclan.app${path}`, { method: "POST", body: JSON.stringify(body) });

const savedAppUrl = process.env.APP_URL;
beforeEach(() => {
  jest.clearAllMocks();
  process.env.APP_URL = "https://clipclan.app";
  (rateLimit as jest.Mock).mockReturnValue({ allowed: true });
  (emailConfigured as jest.Mock).mockReturnValue(true);
  mockSend.mockResolvedValue({ sent: true, id: "e1" });
  mockDb.creatorUser.findUnique.mockResolvedValue({ id: "cu-1", name: "Asha" });
  mockDb.verificationToken.deleteMany.mockResolvedValue({ count: 0 });
  mockDb.verificationToken.create.mockResolvedValue({});
  mockDb.$transaction.mockResolvedValue([]);
  mockDb.creatorEmailVerification.findUnique.mockResolvedValue({ creatorUserId: "cu-1" });
});
afterAll(() => {
  if (savedAppUrl === undefined) delete process.env.APP_URL;
  else process.env.APP_URL = savedAppUrl;
});

describe("POST /api/portal/auth/forgot-password", () => {
  it("mails a link on the app's own host and stores only its hash", async () => {
    const res = await forgot(post("/api/portal/auth/forgot-password", { email: "Asha@Example.com" }));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ ok: true });

    expect(mockDb.verificationToken.deleteMany).toHaveBeenCalledWith({ where: { identifier: "creator-reset:asha@example.com" } });
    const stored = mockDb.verificationToken.create.mock.calls[0][0].data;
    expect(stored.identifier).toBe("creator-reset:asha@example.com");

    const mail = mockSend.mock.calls[0][0];
    expect(mail.to).toBe("asha@example.com");
    const link = mail.text.match(/https:\/\/clipclan\.app\/portal\/reset-password\?token=([a-f0-9]{64})/);
    expect(link).not.toBeNull();
    expect(stored.token).toBe(sha(link![1]));
    expect(stored.token).not.toBe(link![1]);
    const ttl = stored.expires.getTime() - Date.now();
    expect(ttl).toBeGreaterThan(59 * 60 * 1000);
    expect(ttl).toBeLessThanOrEqual(60 * 60 * 1000);
  });

  it("answers the same for an address with no account, and mails nothing", async () => {
    mockDb.creatorUser.findUnique.mockResolvedValue(null);
    const res = await forgot(post("/api/portal/auth/forgot-password", { email: "nobody@example.com" }));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ ok: true });
    expect(mockDb.verificationToken.create).not.toHaveBeenCalled();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("refuses a malformed address", async () => {
    const res = await forgot(post("/api/portal/auth/forgot-password", { email: "not-an-email" }));
    expect(res.status).toBe(400);
  });

  it("is rate limited", async () => {
    (rateLimit as jest.Mock).mockReturnValue({ allowed: false, retryAfterSeconds: 30 });
    const res = await forgot(post("/api/portal/auth/forgot-password", { email: "asha@example.com" }));
    expect(res.status).toBe(429);
    expect(mockSend).not.toHaveBeenCalled();
  });
});

describe("POST /api/portal/auth/reset-password", () => {
  const raw = "a".repeat(64);
  const live = { identifier: "creator-reset:asha@example.com", token: sha(raw), expires: new Date(Date.now() + 60_000) };

  it("sets the password, signs out every session and spends the link", async () => {
    mockDb.verificationToken.findUnique.mockResolvedValue(live);
    const res = await reset(post("/api/portal/auth/reset-password", { token: raw, password: "new-password-1" }));
    expect(res.status).toBe(200);

    expect(mockDb.verificationToken.findUnique).toHaveBeenCalledWith({ where: { token: sha(raw) } });
    expect(mockDb.creatorUser.update).toHaveBeenCalledWith({ where: { id: "cu-1" }, data: { passwordHash: "hashed:new-password-1" } });
    expect(mockDb.creatorSession.deleteMany).toHaveBeenCalledWith({ where: { creatorUserId: "cu-1" } });
    expect(mockDb.verificationToken.deleteMany).toHaveBeenCalledWith({ where: { identifier: live.identifier } });
    expect(mockDb.$transaction).toHaveBeenCalledTimes(1);
  });

  it("confirms an inbox that was never confirmed", async () => {
    mockDb.verificationToken.findUnique.mockResolvedValue(live);
    mockDb.creatorEmailVerification.findUnique.mockResolvedValue(null);
    await reset(post("/api/portal/auth/reset-password", { token: raw, password: "new-password-1" }));
    expect(mockDb.creatorEmailVerification.create).toHaveBeenCalledWith({ data: { creatorUserId: "cu-1" } });
  });

  it.each([
    ["an agency reset link", { ...live, identifier: "reset:asha@example.com" }],
    ["a creator confirmation link", { ...live, identifier: "creator-verify:asha@example.com" }],
    ["an unknown link", null],
  ])("refuses %s", async (_label, record) => {
    mockDb.verificationToken.findUnique.mockResolvedValue(record);
    const res = await reset(post("/api/portal/auth/reset-password", { token: raw, password: "new-password-1" }));
    expect(res.status).toBe(400);
    expect(mockDb.creatorUser.update).not.toHaveBeenCalled();
  });

  it("refuses and deletes an expired link", async () => {
    mockDb.verificationToken.findUnique.mockResolvedValue({ ...live, expires: new Date(Date.now() - 1000) });
    const res = await reset(post("/api/portal/auth/reset-password", { token: raw, password: "new-password-1" }));
    expect(res.status).toBe(400);
    expect(mockDb.verificationToken.deleteMany).toHaveBeenCalledWith({ where: { token: sha(raw) } });
    expect(mockDb.creatorUser.update).not.toHaveBeenCalled();
  });

  it("refuses a short password before touching the link", async () => {
    const res = await reset(post("/api/portal/auth/reset-password", { token: raw, password: "short" }));
    expect(res.status).toBe(400);
    expect(mockDb.verificationToken.findUnique).not.toHaveBeenCalled();
  });

  it("gives a mangled token the same answer as a bad link", async () => {
    const res = await reset(post("/api/portal/auth/reset-password", { token: "abc", password: "new-password-1" }));
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ error: "This reset link is invalid or has expired" });
  });
});
