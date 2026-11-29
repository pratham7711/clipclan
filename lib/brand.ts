const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://campaign.madeboring.com";

export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "ClipClan",
  /* Initials for the tile of a deployment that names itself through the env
     above. ClipClan itself draws its own mark (components/brand/BrandLogo). */
  short: process.env.NEXT_PUBLIC_BRAND_SHORT ?? "CC",
  legalEntity: process.env.NEXT_PUBLIC_LEGAL_ENTITY ?? "Made Boring",
  domain: APP_URL.replace(/^https?:\/\//, "").replace(/\/.*$/, ""),
  url: APP_URL,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "prathamsharma7711@gmail.com",
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "prathamsharma7711@gmail.com",
  jurisdiction: "India",
  updated: "23 October 2026",
} as const;

export const POWERED_BY = `Powered by ${BRAND.name}`;

/* Names this product has shipped under. A workspace whose stored brand is one
   of them (the seeded demo tenant's is) wears the product's name, not a brand
   of its own, so the rail draws the product's logo for it. */
const FORMER_NAMES = ["Made Boring Campaigns"];

export function isProductName(name: string): boolean {
  return name === BRAND.name || FORMER_NAMES.includes(name);
}
