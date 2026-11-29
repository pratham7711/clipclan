import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowRight, CalendarClock, Coins, FolderOpen, ListChecks, PenLine, Smartphone, Timer, Trophy, Users, Wallet } from "lucide-react";
import { PlatformTile } from "@/components/ui/PlatformTile";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { clipFor } from "@/lib/ui/clipHue";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { fetchMarketplaceDetail } from "@/lib/marketplace/public";
import { BRAND } from "@/lib/brand";
import { SHOW_MONEY } from "@/lib/moneyUi";
import { PAYOUTS_ENABLED } from "@/lib/payouts/switch";
import {
  CAMPAIGN_TYPE_LABEL,
  PLATFORM_META,
  formatCount,
  formatDeadline,
  formatMoney,
} from "../format";

/**
 * Rendered on every request. It used to be ISR (revalidate 300, with the
 * public slugs prerendered at build), but the shared not-found page reads
 * cookies (auth, creator session), and Next renders it into every page's
 * payload. A build that prerendered slugs saw that and shipped the route as
 * dynamic anyway -- production serves it `private, no-store` -- while a build
 * that prerendered none (database unreachable at build, or no GLOBAL
 * campaigns) shipped it as ISR, and then every visit answered 500.
 */
export const dynamic = "force-dynamic";

/* ── SEO ─────────────────────────────────────────────────────────────────── */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchMarketplaceDetail(slug);
  if (!data) {
    return { title: `Campaign not found | ${BRAND.name}` };
  }
  const { campaign } = data;
  const title = `${campaign.title} — ${campaign.orgName} | ${BRAND.name}`;
  const description =
    campaign.guidelines?.slice(0, 155) ??
    (SHOW_MONEY
      ? `Join ${campaign.orgName}'s campaign and get paid per verified view. Post your content and start earning.`
      : `Join ${campaign.orgName}'s campaign, post your content and see how it does.`);
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

/* ── Page ────────────────────────────────────────────────────────────────── */

/* A server component, rendered per request, so "now" is the request's time. */
function deadlineHasPassed(deadline: string | Date | null | undefined): boolean {
  return !!deadline && new Date(deadline).getTime() < Date.now();
}

export default async function CampaignLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchMarketplaceDetail(slug);
  if (!data) notFound();

  const { campaign, budget, leaderboard } = data;
  const sym = campaign.currencySymbol;
  const deadline = formatDeadline(campaign.submissionDeadline);
  const typeLabel = CAMPAIGN_TYPE_LABEL[campaign.campaignType] ?? campaign.campaignType;

  const pct =
    budget.capMinor && budget.capMinor > 0
      ? Math.min(100, Math.round((budget.earnedMinor / budget.capMinor) * 100))
      : null;

  const daysLeft = (() => {
    if (!campaign.submissionDeadline) return null;
    const ms = new Date(campaign.submissionDeadline).getTime() - Date.now();
    if (Number.isNaN(ms) || ms <= 0) return null;
    return Math.ceil(ms / 86_400_000);
  })();
  /* Closed is the portal's own test -- running, and before the deadline -- so
     this page cannot invite a creator into a campaign the portal then refuses.
     See isMarketplaceCampaignOpen. */
  const open = campaign.open;
  const deadlinePassed = deadlineHasPassed(campaign.submissionDeadline);
  const showDaysLeft = open && daysLeft != null && daysLeft <= 7;
  /* Money is hidden while SHOW_MONEY is off (lib/moneyUi.ts): the pool, the
     rates and what each creator earned. Hidden, never cleared -- the figures
     are still loaded and come back with the switch. */
  const showClaimed = open && SHOW_MONEY && pct != null && pct >= 60;

  const joinRegisterHref = `/portal/register?join=${encodeURIComponent(campaign.slug)}`;
  const joinLoginHref = `/portal/login?join=${encodeURIComponent(campaign.slug)}`;

  return (
    <div className="lp-page mb-page">
      <a href="#content" className="lp-skip">
        Skip to content
      </a>
      <SiteHeader current="explore" />
      <main
        id="content"
        className="mb-shell mx-detail"
        data-hue={clipFor(campaign.title)}
        data-closed={open ? undefined : ""}
      >
        <Link href="/explore" className="mx-back">
          <ArrowLeft size={16} aria-hidden="true" />
          All campaigns
        </Link>

        <header className="mx-cover" data-closed={open ? undefined : ""}>
          <div className="mx-card-org">
            <span
              className="mx-card-logo mx-cover-logo"
              style={
                campaign.orgPrimaryColor && !campaign.orgLogoUrl
                  ? { background: campaign.orgPrimaryColor, color: "var(--mb-on-ink)" }
                  : undefined
              }
            >
              {campaign.orgLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={campaign.orgLogoUrl} alt="" />
              ) : (
                campaign.orgName.charAt(0).toUpperCase()
              )}
            </span>
            <span className="mx-card-orgtext">
              <span className="mx-card-orgname">{campaign.orgName}</span>
              <span className="mx-card-type">{typeLabel}</span>
            </span>
          </div>

          <h1 className="mx-cover-title">{campaign.title}</h1>

          <ul className="mx-facts">
            {!open && <li className="mx-fact" data-tone="ink">Closed</li>}
            {showDaysLeft && (
              <li className="mx-fact" data-tone="ink">
                {daysLeft === 1 ? "1 day left" : `${daysLeft} days left`}
              </li>
            )}
            {showClaimed && (
              <li className="mx-fact" data-tone="ink">
                {pct}% of pool claimed
              </li>
            )}
            {/* A campaign stopped before its deadline shows no date: "Submit
                by" would invite a post the portal refuses. */}
            {deadline && (open || deadlinePassed) && (
              <li className="mx-fact">
                <CalendarClock size={15} aria-hidden="true" />
                {open ? `Submit by ${deadline}` : `Submissions closed ${deadline}`}
              </li>
            )}
            <li className="mx-fact">
              <Users size={15} aria-hidden="true" />
              {formatCount(campaign.creatorCount)} {campaign.creatorCount === 1 ? "creator" : "creators"} joined
            </li>
            <li className="mx-fact">
              <Timer size={15} aria-hidden="true" />
              Auto-approves in {campaign.autoApproveHours}h
            </li>
          </ul>
        </header>

        {!open && (
          <div role="status" className="mx-closed">
            <div className="mx-closed-copy">
              <h2 className="mx-sec-title">This campaign is closed</h2>
              <p>
                {deadlinePassed
                  ? `Submissions closed on ${deadline}, so ${campaign.orgName} isn't taking new creators or posts for it.`
                  : `${campaign.orgName} isn't taking new creators or posts for it.`}{" "}
                The brief is still here for reference.
              </p>
            </div>
            <Link href="/explore" className="mb-btn mb-btn-ink mb-btn-sm">
              Browse open campaigns
            </Link>
          </div>
        )}

        <div className="mx-secs">
          {SHOW_MONEY && (budget.capMajor != null || budget.earnedMajor > 0) && (
            <Section title="Reward pool" icon={Wallet}>
              <div className="mx-pool">
                <span className="mx-pool-paid">
                  {formatMoney(budget.earnedMajor, sym)}
                  <span> paid out</span>
                </span>
                {budget.capMajor != null && (
                  <span className="mx-pool-cap">of {formatMoney(budget.capMajor, sym)} pool</span>
                )}
              </div>
              {pct != null && (
                <div className="mx-meter">
                  <span style={{ width: `${pct}%` }} />
                </div>
              )}
            </Section>
          )}

          {!SHOW_MONEY && campaign.rates.length > 0 && (
            <Section title="Platforms" icon={Smartphone}>
              <ul className="mx-plats mx-plats-lg">
                {campaign.rates.map((r) => (
                  <li key={r.platform} className="mx-plat">
                    <PlatformTile platform={r.platform} size={28} />
                    {PLATFORM_META[r.platform.toUpperCase()]?.label ?? r.platform}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {SHOW_MONEY && campaign.rates.length > 0 && (
            <Section title="Payout rates" icon={Coins}>
              <ul className="mx-rates">
                {campaign.rates.map((r) => (
                  <li key={r.platform} className="mx-rate">
                    <span className="mx-plat">
                      <PlatformTile platform={r.platform} size={24} />
                      {PLATFORM_META[r.platform.toUpperCase()]?.label ?? r.platform}
                    </span>
                    <span className="mx-rate-value">
                      {formatMoney(r.ratePerThousand, sym)}
                      <span> / 1k views</span>
                    </span>
                  </li>
                ))}
              </ul>
              {/* Requesting a payout needs payouts switched on (lib/payouts/switch.ts). */}
              {PAYOUTS_ENABLED && campaign.minPayoutMajor != null && (
                <p className="mx-sec-note">
                  Minimum {formatMoney(campaign.minPayoutMajor, sym)} earned before you can request a
                  payout.
                </p>
              )}
            </Section>
          )}

          {campaign.guidelines && (
            <Section title="Creative brief" icon={PenLine}>
              <p className="mx-brief">{campaign.guidelines}</p>
            </Section>
          )}

          {campaign.requirements && (
            <Section title="Requirements" icon={ListChecks}>
              <p className="mx-brief">{campaign.requirements}</p>
            </Section>
          )}

          {campaign.contentAssetsUrl && (
            <Section title="Assets" icon={FolderOpen}>
              <a
                href={campaign.contentAssetsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-textlink"
              >
                Download campaign assets ↗
              </a>
            </Section>
          )}

          {leaderboard.length > 0 && (
            <Section title="Top creators" icon={Trophy}>
              <ol className="mx-ranks">
                {leaderboard.map((entry, i) => {
                  const displayHandle = entry.handle.replace(/^@+/, "");
                  const inner = (
                    <>
                      <span className="mx-rank-n">{i + 1}</span>
                      <span className="mx-rank-avatar" data-hue={entry.avatarUrl ? undefined : clipFor(displayHandle)}>
                        {entry.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={entry.avatarUrl} alt="" />
                        ) : (
                          displayHandle.charAt(0).toUpperCase()
                        )}
                      </span>
                      <span className="mx-rank-handle" title={`@${displayHandle}`}>
                        @{displayHandle}
                      </span>
                      <span className="mx-rank-views">{formatCount(entry.verifiedViews)} views</span>
                      {SHOW_MONEY && (
                        <span className="mx-rank-earned">{formatMoney(entry.earnedMajor, sym)}</span>
                      )}
                    </>
                  );
                  return (
                    <li key={`${entry.handle}-${i}`}>
                      {entry.profileHandle ? (
                        <Link href={`/c/${encodeURIComponent(entry.profileHandle)}`} className="mx-rank" data-link="">
                          {inner}
                        </Link>
                      ) : (
                        <div className="mx-rank">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </Section>
          )}
        </div>

        {/* Join bar -- only while there is something to join. */}
        {open && (
          <div className="mx-joinbar">
            <div className="mx-joinbar-copy">
              <b>{SHOW_MONEY ? "Ready to start earning?" : "Want to take part?"}</b>
              <span>Join {campaign.orgName}&apos;s campaign in seconds.</span>
            </div>
            <div className="mx-joinbar-actions">
              <Link href={joinLoginHref} className="mb-btn mb-btn-line mb-btn-sm">
                Sign in
              </Link>
              <Link href={joinRegisterHref} className="mb-btn mb-btn-ink mb-btn-sm">
                Join campaign
                <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

/* ── Local building blocks ─────────────────────────────────────────────────── */

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-sec">
      <h2 className="mx-sec-title">
        {Icon && (
          <span aria-hidden="true" className="mx-sec-icon">
            <Icon size={17} />
          </span>
        )}
        {title}
      </h2>
      {children}
    </section>
  );
}
