import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { BRAND } from "@/lib/brand";
import styles from "../referral.module.css";

export const metadata: Metadata = {
  title: `Referral race: official rules | ${BRAND.name}`,
  description: "Official rules for the ClipClan creator referral race (iPhone Duo 256GB).",
};

export default function ReferralRulesPage() {
  return (
    <div className={`lp-page mb-page ${styles.page}`}>
      <a href="#content" className="lp-skip">
        Skip to content
      </a>
      <SiteHeader />
      <main id="content" className={`mb-shell ${styles.rules}`}>
        <h1>Referral race: official rules</h1>
        <p className={styles.small}>
          No purchase or payment is needed to enter or win. Back to the <Link href="/referral">race</Link>.
        </p>

        <h2>1. Organiser</h2>
        <p>
          The race is run by ClipClan (clipclan.app), the &quot;Organiser&quot;. It is not sponsored, endorsed or
          administered by, or associated with, Instagram, Meta, YouTube, Google, TikTok or Apple. iPhone is a trademark of
          Apple Inc.
        </p>

        <h2>2. Dates</h2>
        <p>
          The race opens at 00:00 IST on 1 December 2026 and closes at 23:59:59 IST on 31 December 2026 (the
          &quot;Race Period&quot;). The Organiser&apos;s server clock is the official clock.
        </p>

        <h2>3. Who can take part</h2>
        <ul>
          <li>Anyone aged 18 or over with a ClipClan creator account, anywhere in the world, except where the race is prohibited or restricted by law. Void where prohibited.</li>
          <li>
            Not eligible: the Organiser, LKay Media, their owners, employees and contractors, and the immediate family
            and household members of any of them.
          </li>
          <li>One creator account per person. Entering through more than one account disqualifies every account involved.</li>
        </ul>

        <h2>4. How to take part</h2>
        <p>
          Sign up or sign in at clipclan.app, open clipclan.app/referral and share your personal referral link. Every
          person who signs up for a new ClipClan creator account through your link during the Race Period is your
          referral. A sign-up can have only one referrer: the link it signed up through.
        </p>

        <h2>5. When a referral counts</h2>
        <p>A referral counts only when, by the end of the Race Period, the referred person has:</p>
        <ul>
          <li>signed up for their ClipClan creator account through your link during the Race Period;</li>
          <li>confirmed their email address; and</li>
          <li>
            connected an Instagram or YouTube account through ClipClan&apos;s Connect button, and that social account is
            not already held by a ClipClan account created before theirs.
          </li>
        </ul>
        <p>
          A referral that stops meeting these conditions (for example, the social account is disconnected or the account
          is deleted) stops counting. Referrals must be real, distinct people who chose to join. The Organiser may
          remove referrals that are fake, automated, duplicated, self-made, bought, or obtained by misleading anyone,
          and may disqualify any participant who tries to manipulate the race.
        </p>

        <h2>6. Leaderboard</h2>
        <p>
          The live leaderboard at clipclan.app/referral shows the ClipClan handle and number of counted referrals of
          eligible participants. By taking part you agree to your handle being shown there. The leaderboard is
          informational; the final result is decided under section 7.
        </p>

        <h2>7. Winner</h2>
        <ul>
          <li>The eligible participant with the most counted referrals at the close of the Race Period wins.</li>
          <li>If two or more are tied, the one who reached that number first wins.</li>
          <li>
            Before the result is confirmed, the Organiser checks the leading participants&apos; referrals under section 5.
            If the leader is disqualified or ineligible, the next participant in order is checked.
          </li>
          <li>
            The winner is contacted at their ClipClan account email by 7 January 2027 and must reply within 14 days,
            confirming eligibility and a delivery address. If they don&apos;t, the next eligible participant in order may
            be chosen.
          </li>
        </ul>

        <h2>8. Prize</h2>
        <p>
          One iPhone Duo with 256GB of storage. Where it can&apos;t be delivered to the winner&apos;s country, or isn&apos;t
          available there, the Organiser may give a prize of equal or greater value, or its cash value. The prize is
          non-transferable. Any taxes or duties on the prize are the winner&apos;s responsibility, except where the
          Organiser is required by law to deduct or pay them; where tax must be deducted on a prize in kind, the prize is
          released once that amount is settled.
        </p>

        <h2>9. Privacy</h2>
        <p>
          Entries are handled under ClipClan&apos;s <Link href="/privacy">Privacy Policy</Link>. The Organiser uses entry
          data only to run the race and to deliver the prize. With the winner&apos;s consent, their handle may be named in
          the announcement.
        </p>

        <h2>10. General</h2>
        <p>
          The Organiser may change, suspend or end the race if it can&apos;t run as planned (for example because of fraud
          or a technical fault), and will post any change on this page. These rules are governed by the laws of India,
          without limiting any rights participants have under the law of the country they live in.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
