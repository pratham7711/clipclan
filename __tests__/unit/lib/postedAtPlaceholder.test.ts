/**
 * A post whose platform did not say when it went up is created with the
 * moment it was added as its posted date, because the column cannot be null.
 * That placeholder was printed on a client report as "Posted 2 Dec 2026" on
 * eight of twelve Instagram posts (measured on prod 2026-12-02). These are the
 * rules that tell it apart from a real date, and the read that then asks for
 * the real one.
 */
const mockTransaction = jest.fn();
jest.mock("@/lib/db", () => ({
  db: {
    post: { update: jest.fn((args: any) => args) },
    postMetricSnapshot: { create: jest.fn((args: any) => args) },
    creator: { updateMany: jest.fn((args: any) => args) },
    $transaction: (...a: any[]) => mockTransaction(...a),
  },
}));
jest.mock("@/lib/creators/followerWriter", () => ({ protectedCreatorFollowers: jest.fn().mockResolvedValue(null) }));
jest.mock("@/lib/platforms/fetchPostMetrics", () => ({
  ...jest.requireActual("@/lib/platforms/fetchPostMetrics"),
  fetchPostMetrics: jest.fn(),
}));
jest.mock("@/lib/platforms/instagramToken", () => ({ getInstagramAccountForCreator: jest.fn() }));
jest.mock("@/lib/platforms/tiktokToken", () => ({ getTikTokTokenForCreator: jest.fn() }));
jest.mock("@/lib/posts/detectCreator", () => ({ detectPostCreator: jest.fn() }));

import { fetchPostMetrics } from "@/lib/platforms/fetchPostMetrics";
import { getInstagramAccountForCreator } from "@/lib/platforms/instagramToken";
import { hasRealPostedAt, isPlaceholderPostedAt } from "@/lib/posts/postedAtPlaceholder";
import { syncPost } from "@/lib/sync/syncPost";

const fetchMetrics = fetchPostMetrics as jest.Mock;
const account = getInstagramAccountForCreator as jest.Mock;

describe("isPlaceholderPostedAt", () => {
  it("is true for the create route's placeholder, measured within 0.01 s of createdAt", () => {
    expect(isPlaceholderPostedAt("2026-12-02T04:19:55.437Z", "2026-12-02T04:19:55.440Z")).toBe(true);
    expect(isPlaceholderPostedAt(new Date("2026-12-02T04:16:36.662Z"), new Date("2026-12-02T04:16:36.662Z"))).toBe(true);
  });

  it("is false for a real date, months before the row", () => {
    expect(isPlaceholderPostedAt("2025-10-18T20:35:36.000Z", "2026-12-02T04:16:46.840Z")).toBe(false);
  });

  it("is false five seconds apart or more, either way", () => {
    expect(isPlaceholderPostedAt("2026-12-02T04:20:00.000Z", "2026-12-02T04:20:05.000Z")).toBe(false);
    expect(isPlaceholderPostedAt("2026-12-02T04:20:05.000Z", "2026-12-02T04:20:00.000Z")).toBe(false);
    expect(isPlaceholderPostedAt("2026-12-02T04:20:04.999Z", "2026-12-02T04:20:00.000Z")).toBe(true);
  });

  it("is false when either side is missing or not a date -- it never invents a doubt", () => {
    expect(isPlaceholderPostedAt(null, "2026-12-02T04:20:00.000Z")).toBe(false);
    expect(isPlaceholderPostedAt("2026-12-02T04:20:00.000Z", undefined)).toBe(false);
    expect(isPlaceholderPostedAt("not a date", "2026-12-02T04:20:00.000Z")).toBe(false);
  });
});

describe("hasRealPostedAt", () => {
  it("is false only for a placeholder", () => {
    expect(hasRealPostedAt({ postedAt: "2026-12-02T04:19:55.437Z", createdAt: "2026-12-02T04:19:55.437Z" })).toBe(false);
    expect(hasRealPostedAt({ postedAt: "2025-10-21T15:24:46.000Z", createdAt: "2026-12-02T04:19:30.000Z" })).toBe(true);
  });

  it("is true when the caller did not select both columns, so the read stays as it was", () => {
    expect(hasRealPostedAt({})).toBe(true);
    expect(hasRealPostedAt({ postedAt: "2026-12-02T04:19:55.437Z" })).toBe(true);
  });
});

describe("syncPost asks for the date only while the stored one is a placeholder", () => {
  const POST = {
    id: "p1",
    platform: "INSTAGRAM",
    creatorId: "c-jane",
    postUrl: "https://www.instagram.com/p/DQHaO8mjwus/",
    thumbnailUrl: null,
    caption: null,
    platformMetrics: {},
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockTransaction.mockImplementation(async (ops: any[]) => [{ id: "p1", ...ops[0].data }]);
    account.mockResolvedValue({ handle: "bhartimittal44" });
    fetchMetrics.mockResolvedValue({
      platform: "INSTAGRAM",
      platformPostId: "DQHaO8mjwus",
      thumbnailUrl: "https://cdn/t.jpg",
      caption: null,
      likesCount: 274,
      commentsCount: 38,
      postedAt: new Date("2025-10-22T12:00:00.000Z"),
    });
  });

  it("wants it for a placeholder, and writes the date the read found", async () => {
    await syncPost(
      { ...POST, postedAt: new Date("2026-12-02T04:19:51.321Z"), createdAt: new Date("2026-12-02T04:19:51.321Z") },
      "org-1",
    );
    expect(fetchMetrics).toHaveBeenCalledWith(POST.postUrl, expect.objectContaining({ instagramPostedAtKnown: false }));
    expect(mockTransaction.mock.calls[0][0][0].data.postedAt).toEqual(new Date("2025-10-22T12:00:00.000Z"));
  });

  it("does not want it once the stored date is real", async () => {
    await syncPost(
      { ...POST, postedAt: new Date("2025-10-22T07:41:09.000Z"), createdAt: new Date("2026-12-02T04:19:51.321Z") },
      "org-1",
    );
    expect(fetchMetrics).toHaveBeenCalledWith(POST.postUrl, expect.objectContaining({ instagramPostedAtKnown: true }));
  });
});
