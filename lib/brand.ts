const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://clipclan.app";

export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "ClipClan",
  short: process.env.NEXT_PUBLIC_BRAND_SHORT ?? "CC",
  legalEntity: process.env.NEXT_PUBLIC_LEGAL_ENTITY ?? "Insight India",
  domain: APP_URL.replace(/^https?:\/\//, "").replace(/\/.*$/, ""),
  url: APP_URL,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "prathamsharma7711@gmail.com",
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "prathamsharma7711@gmail.com",
  jurisdiction: "India",
  updated: "23 October 2026",
} as const;

export const POWERED_BY = `Powered by ${BRAND.name}`;

const FORMER_NAMES = ["Made Boring Campaigns"];

export function isProductName(name: string): boolean {
  return name === BRAND.name || FORMER_NAMES.includes(name);
}
