import { clipclanStructuredData, jsonLd } from "@/lib/seo/structuredData";

describe("clipclanStructuredData", () => {
  const data = clipclanStructuredData("Creator campaigns for agencies.");
  const graph = data["@graph"] as Array<Record<string, unknown>>;
  const byType = (t: string) => graph.find((n) => n["@type"] === t)!;

  it("describes ClipClan at clipclan.app as an organization, website and web app", () => {
    expect(graph.map((n) => n["@type"])).toEqual(["Organization", "WebSite", "SoftwareApplication"]);
    for (const node of graph) {
      expect(node.name).toBe("ClipClan");
      expect(node.url).toBe("https://clipclan.app");
    }
    expect(byType("SoftwareApplication").applicationCategory).toBe("BusinessApplication");
  });

  it("points the website and the app at the same organization", () => {
    const org = byType("Organization")["@id"];
    expect(org).toBe("https://clipclan.app/#organization");
    expect(byType("WebSite").publisher).toEqual({ "@id": org });
    expect(byType("SoftwareApplication").publisher).toEqual({ "@id": org });
  });

  it("never names the former brand", () => {
    expect(JSON.stringify(data)).not.toMatch(/made ?boring/i);
  });

  it("claims no price, rating or address the site does not state", () => {
    const text = JSON.stringify(data);
    for (const key of ["offers", "aggregateRating", "address", "price"]) expect(text).not.toContain(`"${key}"`);
  });
});

describe("jsonLd", () => {
  it("escapes < so a value cannot close the script tag", () => {
    const out = jsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});
