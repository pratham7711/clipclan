import { BRAND, poweredByHref } from "@/lib/brand";

describe("poweredByHref", () => {
  it.each(["report-link", "approval-link"] as const)("sends a %s click to the site, tagged with where it came from", (source) => {
    const url = new URL(poweredByHref(source));
    expect(url.origin).toBe(new URL(BRAND.url).origin);
    expect(url.pathname).toBe("/");
    expect(url.searchParams.get("utm_source")).toBe(source);
    expect(url.searchParams.get("utm_medium")).toBe("referral");
    expect(url.searchParams.get("utm_campaign")).toBe("powered-by");
  });
});
