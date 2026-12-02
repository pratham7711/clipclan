/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from "@testing-library/react";
import SharedPostList from "@/app/(public)/share/[token]/SharedPostList";
import { formatDateAbs } from "@/lib/format";

jest.mock("@/lib/postMedia", () => ({
  shareImgSrc: (_t: string, url: string | null) => (url ? "/img/proxied" : null),
}));

/**
 * A client report printed "Posted 2 Dec 2026" -- the day the agency added the
 * links -- on eight of twelve Instagram posts (measured on prod 2026-12-02).
 * A row whose date is still the create route's placeholder says so with a
 * dash, on the card and in the table; a real date is printed as before.
 */
const post = (id: string, postedAt: string, extra: Record<string, unknown> = {}) =>
  ({
    id,
    platform: "INSTAGRAM",
    postUrl: `https://www.instagram.com/p/${id}/`,
    thumbnailUrl: null,
    caption: null,
    postedAt,
    lastSyncedAt: "2026-12-02T04:25:41.000Z",
    views: null,
    likes: 274,
    comments: 38,
    shares: null,
    saves: null,
    downloads: null,
    engagementRate: null,
    removed: false,
    creator: { id: `c-${id}`, name: id, handle: `@${id}`, avatarUrl: null },
    ...extra,
  }) as any;

const placeholder = post("placeholder", "2026-12-02T04:19:51.321Z", { postedAtUnknown: true });
const dated = post("dated", "2025-10-21T15:24:46.000Z");

describe("shared report -- the posted date", () => {
  it("prints a dash for a placeholder date on the card, and the real date otherwise", () => {
    const { container } = render(<SharedPostList posts={[placeholder, dated]} token="tok" showCreators />);
    const text = container.textContent ?? "";
    expect(text).toContain("Posted —");
    expect(text).not.toContain(`Posted ${formatDateAbs(placeholder.postedAt)}`);
    expect(text).toContain(`Posted ${formatDateAbs(dated.postedAt)}`);
  });

  it("prints a dash in the table too", () => {
    /* The table toggle comes with the tools, which a short list does not get. */
    const filler = Array.from({ length: 10 }, (_, i) => post(`f${i}`, "2025-10-20T08:24:58.000Z"));
    render(<SharedPostList posts={[placeholder, dated, ...filler]} token="tok" showCreators />);
    fireEvent.click(screen.getByRole("button", { name: /table/i }));
    const cells = screen.getAllByRole("cell").map((c) => c.textContent);
    expect(cells).toContain("—");
    expect(cells).not.toContain(formatDateAbs(placeholder.postedAt));
    expect(cells).toContain(formatDateAbs(dated.postedAt));
  });
});
