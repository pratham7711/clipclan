const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://clipclan.app";

export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "ClipClan",
  short: process.env.NEXT_PUBLIC_BRAND_SHORT ?? "CC",
  legalEntity: process.env.NEXT_PUBLIC_LEGAL_ENTITY ?? "Insight India",
  domain: APP_URL.replace(/^https?:\/\//, "").replace(/\/.*$/, ""),
  url: APP_URL,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@clipclan.app",
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "hello@clipclan.app",
  jurisdiction: "India",
  updated: "1 December 2026",
} as const;

export const POWERED_BY = `Powered by ${BRAND.name}`;

/* Where a client who clicks "Powered by" on a shared page lands, tagged with
   the kind of link they came from so the visits can be counted per link. */
export type PoweredBySource = "report-link" | "approval-link";
export function poweredByHref(source: PoweredBySource): string {
  return `${BRAND.url}/?utm_source=${source}&utm_medium=referral&utm_campaign=powered-by`;
}

const FORMER_NAMES = ["Made Boring Campaigns"];

export function isProductName(name: string): boolean {
  return name === BRAND.name || FORMER_NAMES.includes(name);
}
