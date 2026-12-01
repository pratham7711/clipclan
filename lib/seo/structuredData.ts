import { BRAND } from "@/lib/brand";

/* schema.org description of ClipClan for search engines, rendered on the
   homepage. Only facts the site itself states: no prices, ratings or address. */

const YOUTUBE_CHANNEL = "https://www.youtube.com/@clipclanapp";

export function clipclanStructuredData(description: string) {
  const url = BRAND.url;
  const org = `${url}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: BRAND.name,
        url,
        logo: { "@type": "ImageObject", url: `${url}/icon.png`, width: 512, height: 512 },
        email: BRAND.contactEmail,
        sameAs: [YOUTUBE_CHANNEL],
      },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        name: BRAND.name,
        url,
        description,
        publisher: { "@id": org },
        inLanguage: "en",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${url}/#app`,
        name: BRAND.name,
        url,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        publisher: { "@id": org },
      },
    ],
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no value can close the tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
