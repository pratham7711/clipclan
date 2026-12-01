/**
 * @jest-environment jsdom
 */
import { formatDay, localDay } from "@/components/portal/app/ui";

// The creator's "Views by post" chart keyed each bar on postedAt.slice(0, 10),
// the UTC day, while the stat above it printed "Posted" in the viewer's own
// day. Measured on clipclan.app 2026-12-01: four videos published after
// midnight IST showed "Posted 1 Dec" over a chart labelled "Nov 30".
describe("localDay", () => {
  const afterMidnightInIndia = "2026-11-30T20:15:00.000Z"; // 01:45 on 1 Dec IST

  it("names the day in the given zone, not the UTC day", () => {
    expect(afterMidnightInIndia.slice(0, 10)).toBe("2026-11-30");
    expect(localDay(afterMidnightInIndia, "Asia/Kolkata")).toBe("2026-12-01");
    expect(localDay(afterMidnightInIndia, "UTC")).toBe("2026-11-30");
    expect(localDay("2026-12-01T03:00:00.000Z", "America/New_York")).toBe("2026-11-30");
  });

  it("agrees with formatDay in the viewer's own zone, whatever it is", () => {
    const d = new Date(afterMidnightInIndia);
    expect(Number(localDay(afterMidnightInIndia).slice(8))).toBe(d.getDate());
    expect(formatDay(afterMidnightInIndia).startsWith(`${d.getDate()} `)).toBe(true);
  });

  it("pads single-digit months and days", () => {
    expect(localDay("2026-03-04T10:00:00.000Z", "UTC")).toBe("2026-03-04");
  });

  it("falls back to the string's own date when it does not parse", () => {
    expect(localDay("2026-13-45 not a date")).toBe("2026-13-45");
  });
});
