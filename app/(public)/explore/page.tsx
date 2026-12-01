import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@pratham7711/ui";
import { fetchMarketplaceList, type SortKey } from "@/lib/marketplace/public";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { Sticker } from "@/app/LandingSticker";
import MarketplaceFilters from "./MarketplaceFilters";
import CampaignCard from "./CampaignCard";
import { BRAND } from "@/lib/brand";
import { SHOW_MONEY } from "@/lib/moneyUi";

/* The marketplace pitched itself on pay per view. With money hidden from
   creators (SHOW_MONEY, lib/moneyUi.ts) it pitches the campaigns instead; the
   paid copy stays here and comes back with the switch. */
const PITCH = SHOW_MONEY
  ? {
      tagline: "Get paid per view",
      description:
        "Browse open campaigns from top brands and get paid for every verified view. Join content-reward campaigns on TikTok, Instagram, and YouTube.",
      short: "Browse open campaigns from top brands and get paid for every verified view.",
      headline: ["Get paid for ", "every view", " your content earns."],
      lede: "Browse open campaigns from brands, post your content, and earn a set rate per 1,000 verified views. No follower minimums.",
      lastStep: "Get paid on verified views",
    }
  : {
      tagline: "Open campaigns",
      description:
        "Browse open campaigns from brands on TikTok, Instagram, and YouTube. Join one, post your content, and see how it does.",
      short: "Browse open campaigns from brands, join one, and post your content.",
      headline: ["Open campaigns you can ", "join", " today."],
      lede: "Browse campaigns from brands, join the ones that fit, post your content and see how it does. No follower minimums.",
      lastStep: "The brand reviews it",
    };

export const metadata: Metadata = {
  alternates: { canonical: "/explore" },
  title: `Creator Marketplace — ${PITCH.tagline} | ${BRAND.name}`,
  description: PITCH.description,
  openGraph: {
    title: `Creator Marketplace — ${PITCH.tagline}`,
    description: PITCH.short,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Creator Marketplace — ${PITCH.tagline}`,
    description: PITCH.short,
  },
};

const FILTER_KEYS = ["q", "platform", "type", "sort"] as const;

function CardsSkeleton() {
  return (
    <div className="mx-grid" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="mx-card mx-card-skeleton">
          <div className="mx-card-top" />
          <div className="mx-card-body">
            <Skeleton width="60%" height="16px" />
            <Skeleton width="40%" height="16px" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function MarketplaceGrid({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const page = parseInt(first(searchParams.page) ?? "1", 10) || 1;

  const { campaigns, pagination } = await fetchMarketplaceList({
    q: first(searchParams.q),
    platform: first(searchParams.platform),
    type: first(searchParams.type),
    sort: (first(searchParams.sort) as SortKey) ?? undefined,
    page,
    pageSize: 12,
  });

  const filtered = FILTER_KEYS.some((k) => k !== "sort" && first(searchParams[k]));

  if (campaigns.length === 0) {
    return (
      <div className="mx-empty" role="status">
        <h2 className="mx-empty-title">
          {filtered ? "Nothing matches those filters" : "No open campaigns right now"}
        </h2>
        <p className="mx-empty-body">
          {filtered
            ? "Try another platform or a shorter search."
            : "Campaigns appear here as brands open them. Set up your creator account now so you are ready."}
        </p>
        <div className="mb-actions">
          {filtered ? (
            <Link href="/explore" className="mb-btn mb-btn-ink mb-btn-sm">
              Clear filters
            </Link>
          ) : (
            <Link href="/portal/register" className="mb-btn mb-btn-ink mb-btn-sm">
              Join as a creator
            </Link>
          )}
        </div>
      </div>
    );
  }

  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const v = first(searchParams[key]);
    if (v) params.set(key, v);
  }
  const pageHref = (p: number) => {
    const usp = new URLSearchParams(params);
    if (p > 1) usp.set("page", String(p));
    const qs = usp.toString();
    return qs ? `/explore?${qs}` : "/explore";
  };

  return (
    <>
      <div className="mx-results-head">
        <h2 className="mx-results-title">
          {pagination.total === 1 ? "1 campaign" : `${pagination.total} campaigns`}
        </h2>
      </div>
      <div className="mx-grid">
        {campaigns.map((c) => (
          <CampaignCard key={c.slug} campaign={c} />
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <nav className="mx-pager" aria-label="Pages">
          {pagination.page > 1 ? (
            <Link href={pageHref(pagination.page - 1)} className="mb-btn mb-btn-line mb-btn-sm">
              Previous
            </Link>
          ) : (
            <span className="mb-btn mb-btn-line mb-btn-sm" aria-disabled="true">
              Previous
            </span>
          )}
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          {pagination.page < pagination.totalPages ? (
            <Link href={pageHref(pagination.page + 1)} className="mb-btn mb-btn-line mb-btn-sm">
              Next
            </Link>
          ) : (
            <span className="mb-btn mb-btn-line mb-btn-sm" aria-disabled="true">
              Next
            </span>
          )}
        </nav>
      )}
    </>
  );
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const [before, word, after] = PITCH.headline;

  return (
    <div className="lp-page mb-page">
      <a href="#content" className="lp-skip">
        Skip to content
      </a>
      <SiteHeader current="explore" />
      <main id="content">
        <section className="mb-shell mx-hero-wrap" aria-labelledby="explore-title">
          <div className="mx-hero" data-hue="amber">
            <div className="mx-hero-copy">
              <span className="mb-who mb-who-lg" data-side="creator">
                Creator marketplace
              </span>
              <h1 id="explore-title" className="mx-title">
                {before}
                <Sticker hue="paper">{word}</Sticker>
                {after}
              </h1>
              <p className="mx-lede">{PITCH.lede}</p>
              <div className="mb-actions">
                <Link href="/portal/register" className="mb-btn mb-btn-ink">
                  Join as a creator
                  <ArrowRight size={18} aria-hidden />
                </Link>
                <Link href="/portal/login" className="mb-textlink">
                  Creator sign in
                </Link>
              </div>
            </div>
            <ol className="mx-steps" aria-label="How joining works">
              <li className="mx-step">Pick a campaign below</li>
              <li className="mx-step">Post on your own account</li>
              <li className="mx-step">Submit the post link</li>
              <li className="mx-step">{PITCH.lastStep}</li>
            </ol>
          </div>
        </section>

        <section className="mb-shell mx-body" aria-label="Campaigns">
          <Suspense fallback={<div className="mx-filters-placeholder" />}>
            <MarketplaceFilters />
          </Suspense>
          <Suspense fallback={<CardsSkeleton />}>
            <MarketplaceGrid key={JSON.stringify(sp)} searchParams={sp} />
          </Suspense>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
