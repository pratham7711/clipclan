import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { Sticker } from "@/app/LandingSticker";
import { getCreatorSession } from "@/lib/creator-auth";
import { BRAND } from "@/lib/brand";
import {
  myReferrals,
  normaliseRefHandle,
  referralLeaderboard,
  referralPhase,
  type Leaderboard,
  type MyReferrals,
} from "@/lib/portal/referrals";
import { Countdown, FullBoard, HeroBoard, RaceProvider, YourLink } from "./ReferralRace";
import styles from "./referral.module.css";

export const dynamic = "force-dynamic";

const TITLE = `Win an iPhone Duo: bring your creator friends | ${BRAND.name}`;
const DESCRIPTION =
  "The creator who brings the most creators to ClipClan by 31 December wins an iPhone Duo 256GB. Live leaderboard.";

export const metadata: Metadata = {
  alternates: { canonical: "/referral" },
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: "Bring your creator friends. Win an iPhone Duo.", description: DESCRIPTION, type: "website" },
  twitter: { card: "summary_large_image", title: "Bring your creator friends. Win an iPhone Duo.", description: DESCRIPTION },
};

/* Spelled out rather than formatted: Intl renders "Sept" on the server and
   "Sep" in Safari, which breaks hydration. */
const OPENS_LABEL = "1 Dec 2026, 00:00 IST";
const CLOSES_LABEL = "31 Dec 2026, 23:59 IST";

export default async function ReferralPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawRef = Array.isArray(sp.ref) ? sp.ref[0] : sp.ref;
  const invitedBy = normaliseRefHandle(rawRef);

  const session = await getCreatorSession().catch(() => null);
  const [board, mine] = await Promise.all([
    referralLeaderboard().catch((): Leaderboard | null => null),
    session ? myReferrals(session.creatorUserId, session.handle).catch((): MyReferrals | null => null) : null,
  ]);

  const phase = referralPhase();
  const origin = BRAND.url.replace(/\/+$/, "");
  const link = session ? `${origin}/referral?ref=${encodeURIComponent(session.handle)}` : null;
  const joinHref = invitedBy ? `/portal/register?ref=${encodeURIComponent(invitedBy)}` : "/portal/register";

  return (
    <div className={`lp-page mb-page ${styles.page}`}>
      <a href="#content" className="lp-skip">
        Skip to content
      </a>
      <SiteHeader />
      <RaceProvider initialBoard={board} initialMine={mine} signedIn={Boolean(session)} link={link} live={phase === "open"}>
        <main id="content">
          <section className={`mb-shell ${styles.heroWrap}`} aria-labelledby="referral-title">
            <div className={styles.hero} data-hue="pink">
              <div className={styles.heroCopy}>
                {invitedBy ? (
                  <span className={styles.invite}>@{invitedBy} invited you</span>
                ) : (
                  <span className="mb-who mb-who-lg" data-side="creator">
                    Creator referral race
                  </span>
                )}
                <h1 id="referral-title" className={styles.title}>
                  Bring your creator friends. Win an <Sticker hue="amber">iPhone Duo</Sticker>
                </h1>
                <p className={styles.lede}>
                  The creator who brings the most creators to ClipClan by {CLOSES_LABEL} wins an iPhone Duo 256GB.
                </p>
                <div className="mb-actions">
                  {phase === "closed" ? (
                    <span className={styles.phase}>The race has closed. The winner is announced by 7 Jan 2027.</span>
                  ) : session && !invitedBy ? (
                    <a href="#your-link" className="mb-btn mb-btn-ink">
                      Get your link
                      <ArrowRight size={18} aria-hidden />
                    </a>
                  ) : (
                    <Link href={joinHref} className="mb-btn mb-btn-ink">
                      {invitedBy ? "Join and connect" : "Join the race"}
                      <ArrowRight size={18} aria-hidden />
                    </Link>
                  )}
                  {phase === "soon" && <span className={styles.phase}>Opens {OPENS_LABEL}</span>}
                  {phase === "open" && (
                    <span className={styles.phase}>
                      <Countdown fallback={`Closes ${CLOSES_LABEL}`} />
                    </span>
                  )}
                </div>
              </div>
              <div className={styles.device} aria-label="Live leaderboard, top five">
                <span className={styles.hinge} aria-hidden />
                <span className={styles.camera} aria-hidden />
                <HeroBoard status={phase} />
              </div>
            </div>
          </section>

          <section className={`mb-shell ${styles.split}`}>
            <div id="your-link" className={styles.anchor}>
              <YourLink open={phase === "open"} />
            </div>
            <div className={styles.how}>
              <h2 className={styles.sectionTitle}>When a referral counts</h2>
              <ol className={styles.steps}>
                <li>Your friend signs up through your link.</li>
                <li>They confirm their email.</li>
                <li>They connect an Instagram or YouTube account that isn&apos;t already on ClipClan.</li>
              </ol>
              <p className={styles.small}>
                TikTok joins the list once TikTok approves our app. Your friends land on the connect step right after
                confirming, so nobody has to find it.
              </p>
            </div>
          </section>

          <section id="leaderboard" className={`mb-shell ${styles.boardSection}`} aria-labelledby="board-title">
            <h2 id="board-title" className={styles.sectionTitle}>
              Live leaderboard
            </h2>
            <FullBoard />
          </section>

          <section className={`mb-shell ${styles.fine}`} aria-label="Terms in short">
            <p>
              Open {OPENS_LABEL} to {CLOSES_LABEL}. Worldwide, 18 and over, void where prohibited. Most counted referrals
              wins; a tie goes to whoever reached that count first. ClipClan, LKay Media, their staff and immediate
              families can&apos;t win. Fake, duplicate or self-made sign-ups are removed. Your ClipClan handle shows on
              the leaderboard once you have a counted referral.{" "}
              <Link href="/referral/rules">Official rules</Link>
            </p>
            <p>Not sponsored, endorsed or administered by Instagram, YouTube or Apple. iPhone is a trademark of Apple Inc.</p>
          </section>
        </main>
      </RaceProvider>
      <SiteFooter />
    </div>
  );
}
