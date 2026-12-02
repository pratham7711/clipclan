/**
 * The share PDF's contents.
 *
 * It was a fraction of the web report at the same URL: Views / Engagements /
 * Eng. Rate / Budget, a platform split, and a ten-row creator
 * leaderboard. The web page also leads with Total Posts and lists every post
 * with its own counters, so a brand handed the PDF got a different — smaller —
 * report than a brand handed the link.
 *
 * @react-pdf/renderer ships ESM the runner does not transform, and its
 * primitives are layout containers with no behaviour worth exercising here, so
 * they are mocked down to DOM elements and the assertions read the text.
 */
jest.mock("@react-pdf/renderer", () => {
  const React = require("react");
  const box = (tag: string) =>
    function Box({ children }: { children?: React.ReactNode }) {
      return React.createElement(tag, null, children);
    };
  return {
    Document: box("div"),
    Page: box("div"),
    View: box("div"),
    Text: box("span"),
    StyleSheet: { create: (s: unknown) => s },
  };
});

import { render, screen } from "@testing-library/react";
import { CampaignPerformancePDF, creatorFontSize } from "@/lib/reports/CampaignPerformancePDF";
import { DEFAULT_SHARE_VISIBILITY } from "@/lib/reports/shareVisibility";

const post = (over: Record<string, unknown> = {}) => ({
  id: "p1",
  platform: "TIKTOK",
  platformPostId: "1",
  postUrl: "https://www.tiktok.com/@mariasantos/video/1",
  thumbnailUrl: null,
  caption: "dancing to the track",
  postedAt: "2026-08-20T00:00:00.000Z",
  lastSyncedAt: null,
  creator: { id: "c1", name: "Maria Santos", handle: "mariasantos", avatarUrl: null },
  views: 22600,
  likes: 1200,
  comments: null,
  shares: null,
  saves: null,
  downloads: null,
  engagementRate: 0.05,
  removed: false,
  ...over,
});

const data = (over: Record<string, unknown> = {}) =>
  ({
    currency: "USD",
    kpis: {
      views: 22600,
      engagements: 1200,
      engagementRate: 0.05,
      posts: 1,
      livePosts: null,
      likes: 1200,
      comments: null,
      shares: null,
      saves: null,
      downloads: null,
    },
    timeSeries: [],
    platformSplit: [],
    leaderboard: [],
    posts: [post()],
    audio: null,
    ...over,
  }) as never;

function draw(over: Record<string, unknown> = {}, visibility = DEFAULT_SHARE_VISIBILITY) {
  render(
    <CampaignPerformancePDF campaignTitle="Wherever I go" data={data(over)} visibility={visibility} />
  );
}

it("leads with Total Posts, the tile the web report leads with", () => {
  draw();
  expect(screen.getByText("Total Posts")).toBeInTheDocument();
});

it("lists each post with its creator, platform, date and counters", () => {
  draw();
  expect(screen.getByText("Maria Santos (@mariasantos)")).toBeInTheDocument();
  expect(screen.getByText("TikTok")).toBeInTheDocument();
  // Same day format as the web report, not the enum or a US date.
  expect(screen.getByText("20 Aug 2026")).toBeInTheDocument();
  // An unmeasured counter is an em dash, never a zero a brand would read as
  // "this post earned no comments".
  expect(screen.getByText("—")).toBeInTheDocument();
});

it("drops the creator column on a link that hides creators", () => {
  // redactForShare nulls the creator on every row before the document sees it.
  draw({ posts: [post({ creator: null, postUrl: null, caption: null })] });
  expect(screen.queryByText("Creator")).not.toBeInTheDocument();
  expect(screen.queryByText(/mariasantos/)).not.toBeInTheDocument();
  // The numbers are the point of the report and survive.
  expect(screen.getByText("Posts")).toBeInTheDocument();
  expect(screen.getByText("TikTok")).toBeInTheDocument();
});

it("caps the table and says how many rows it did not print", () => {
  const many = Array.from({ length: 250 }, (_, i) => post({ id: `p${i}` }));
  draw({ posts: many, kpis: { ...(data() as any).kpis, posts: 250 } });
  expect(screen.getAllByText("TikTok")).toHaveLength(200);
  expect(screen.getByText(/\+50 more posts not shown/)).toBeInTheDocument();
});

it("says so plainly when a campaign has no posts", () => {
  draw({ posts: [], kpis: { ...(data() as any).kpis, posts: 0 } });
  expect(screen.getByText("No posts yet.")).toBeInTheDocument();
});

it("prints a dash, not the day the link was added, while the posted date is a placeholder", () => {
  draw({ posts: [post({ postedAt: "2026-12-02T04:10:00.000Z", postedAtUnknown: true, lastSyncedAt: "2026-12-02T04:25:00.000Z" })] });
  // Once, for the read date. The posted cell is the dash.
  expect(screen.getAllByText("2 Dec 2026")).toHaveLength(1);
});

const creatorRow = (over: Record<string, unknown> = {}) => ({
  creatorId: "c1",
  name: "Maria Santos",
  handle: "mariasantos",
  avatarUrl: null,
  posts: 1,
  views: 22600,
  engagementRate: null,
  status: null,
  ...over,
});

it("drops the Top Creators Eng. column when no creator's rate was measured, as the web report does", () => {
  draw({ leaderboard: [creatorRow(), creatorRow({ creatorId: "c2", handle: "second" })], kpis: { ...(data() as any).kpis, engagementRate: null } });
  expect(screen.getByText("Top Creators")).toBeInTheDocument();
  expect(screen.queryByText("Eng.")).not.toBeInTheDocument();
});

it("keeps the Eng. column, with a dash for the unmeasured, once one creator's rate is known", () => {
  draw({ leaderboard: [creatorRow({ engagementRate: 0.0321 }), creatorRow({ creatorId: "c2", handle: "second" })] });
  expect(screen.getByText("Eng.")).toBeInTheDocument();
  expect(screen.getByText("3.21%")).toBeInTheDocument();
});

describe("creatorFontSize", () => {
  /* react-pdf hyphenates a word that does not fit at any letter, which printed
     "@lit-" over "tle.munchkin_world": a handle the creator does not have. */
  const column = 101;

  it("keeps the table's size for a handle that fits", () => {
    expect(creatorFontSize("@shivangikhushlani", column)).toBe(10);
  });

  it("sets a handle too wide for the column small enough to fit on one line", () => {
    const size = creatorFontSize("@little.munchkin_world", column);
    expect(size).toBeLessThan(10);
    // Helvetica: the handle is 10.295 em wide.
    expect(10.295 * size).toBeLessThanOrEqual(column);
  });

  it("measures the widest word, so a name still wraps at its spaces", () => {
    expect(creatorFontSize("Maria Santos (@mariasantos)", column)).toBe(10);
  });

  it("never goes below 6 pt", () => {
    expect(creatorFontSize("@" + "m".repeat(29), column)).toBe(6);
  });
});
