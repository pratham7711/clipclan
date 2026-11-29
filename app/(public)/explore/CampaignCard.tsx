import Link from "next/link";
import { CalendarClock, Users } from "lucide-react";
import type { MarketplaceCardDTO } from "@/lib/marketplace/public";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { clipFor } from "@/lib/ui/clipHue";
import {
  CAMPAIGN_TYPE_LABEL,
  PLATFORM_META,
  formatCount,
  formatDeadline,
  formatMoney,
} from "./format";
import { SHOW_MONEY } from "@/lib/moneyUi";

/* A server component, rendered per request, so "now" is the request's time. */
function deadlineHasPassed(deadline: string | Date | null | undefined): boolean {
  return !!deadline && new Date(deadline).getTime() < Date.now();
}

export default function CampaignCard({ campaign }: { campaign: MarketplaceCardDTO }) {
  const deadline = formatDeadline(campaign.submissionDeadline);
  const typeLabel = CAMPAIGN_TYPE_LABEL[campaign.campaignType] ?? campaign.campaignType;
  const topRates = campaign.rates.slice(0, 3);
  /* A closed campaign (stopped, or past its deadline) is still listed after the
     open ones, but says so instead of counting down or claiming a pool. */
  const open = campaign.open;
  const showDaysLeft = open && campaign.daysLeft != null && campaign.daysLeft <= 7;
  /* "% claimed" is a share of the reward pool, so it hides with the rest of
     the money while SHOW_MONEY is off (lib/moneyUi.ts). */
  const showClaimed =
    open && SHOW_MONEY && campaign.budgetClaimedPct != null && campaign.budgetClaimedPct >= 60;
  const deadlinePassed = deadlineHasPassed(campaign.submissionDeadline);
  const flag = !open
    ? "Closed"
    : showDaysLeft
      ? campaign.daysLeft === 1
        ? "1 day left"
        : `${campaign.daysLeft} days left`
      : null;

  return (
    <Link
      href={`/explore/${campaign.slug}`}
      className="mx-card"
      data-closed={open ? undefined : ""}
    >
      <div className="mx-card-top" data-hue={clipFor(campaign.title)}>
        <div className="mx-card-org">
          <span className="mx-card-logo">
            {campaign.orgLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={campaign.orgLogoUrl} alt="" />
            ) : (
              campaign.orgName.charAt(0).toUpperCase()
            )}
          </span>
          <span className="mx-card-orgtext">
            <span className="mx-card-orgname" title={campaign.orgName}>
              {campaign.orgName}
            </span>
            <span className="mx-card-type">{typeLabel}</span>
          </span>
          {flag && <span className="mx-card-flag">{flag}</span>}
        </div>
        <h3 className="mx-card-title">{campaign.title}</h3>
      </div>

      <div className="mx-card-body">
        {showClaimed && (
          <span className="mx-card-chip" data-tone="hot">
            {campaign.budgetClaimedPct}% claimed
          </span>
        )}
        {topRates.length > 0 ? (
          <ul className="mx-plats" aria-label="Platforms">
            {topRates.map((r) => {
              const label = PLATFORM_META[r.platform.toUpperCase()]?.label ?? r.platform;
              return (
                <li key={r.platform} className="mx-plat">
                  <span aria-hidden="true" className="mx-plat-glyph">
                    <PlatformGlyph platform={r.platform} size="1.05em" />
                  </span>
                  {label}
                  {SHOW_MONEY && (
                    <span className="mx-plat-rate">
                      {formatMoney(r.ratePerThousand, campaign.currencySymbol)}
                      <span className="mx-plat-unit"> / 1k views</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          SHOW_MONEY && <span className="mx-card-note">Rewards on approval</span>
        )}

        <div className="mx-card-meta">
          {SHOW_MONEY && campaign.budgetCapMajor != null && (
            <span className="mx-card-chip">
              {formatMoney(campaign.budgetCapMajor, campaign.currencySymbol)} pool
            </span>
          )}
          {deadline && (
            <span>
              <CalendarClock size={14} aria-hidden="true" />
              {deadlinePassed ? "Ended" : "Ends"} {deadline}
            </span>
          )}
          <span>
            <Users size={14} aria-hidden="true" />
            {formatCount(campaign.creatorCount)}{" "}
            {campaign.creatorCount === 1 ? "creator" : "creators"}
          </span>
        </div>
      </div>
    </Link>
  );
}
