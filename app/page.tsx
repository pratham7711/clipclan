import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { clipclanStructuredData, jsonLd } from "@/lib/seo/structuredData";
import { LandingBoard } from "./LandingBoard";
import { LandingHeroVisual } from "./LandingHeroVisual";
import { Ledger } from "./LandingLedger";
import { ShortlistDemo, TrackerDemo } from "./LandingDemos";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { LandingStages } from "./LandingStages";
import { PortalDemo } from "./LandingPortal";
import { MotionRoot } from "./LandingMotion";
import { Sticker } from "./LandingSticker";

const TITLE = `${BRAND.name} — creator campaigns from pitch to client report`;
const DESCRIPTION =
  "Creator campaigns for agencies, labels and the creators they work with. Brief creators, track the posts they publish and send the client one report link.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/",
    siteName: BRAND.name,
    images: [{ url: "/landing/og.jpg", width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/landing/og.jpg"],
  },
};

/* One line per platform the creator portal connects, worded to match the
   permissions it asks for (lib/portal/whatWeRead.ts), so the homepage a
   platform reviewer opens describes the same reads as the consent screen. */
const CONNECTIONS = [
  {
    platform: "TikTok",
    key: "TIKTOK",
    reads: "Display name, avatar, username, bio, profile link and verified badge; follower, following, like and video counts; and the view, like, comment and share counts on the creator's public videos.",
  },
  {
    platform: "Instagram",
    key: "INSTAGRAM",
    reads: "Username, profile picture, bio, follower and following counts, and recent posts with their likes and comments, plus the insights Instagram shares with the account: views, reach, shares and saves.",
  },
  {
    platform: "Facebook",
    key: "FACEBOOK",
    reads: "The Page the creator chooses: its name, picture and follower count, and its recent posts with their likes, comments, shares and views, and the comments people leave on them.",
  },
  {
    platform: "YouTube",
    key: "YOUTUBE",
    reads: "The connected channel's name, handle, picture and description, its subscriber, view and video counts, and its recent videos with their title, date, views, likes and comments.",
  },
];

export default function Home() {
  return (
    <div className="lp-page mb-page">
      <a href="#content" className="lp-skip">
        Skip to content
      </a>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(clipclanStructuredData(DESCRIPTION)) }} />

      <SiteHeader onHome />

      <MotionRoot>
      <main id="content">
        <section className="mb-hero" aria-labelledby="hero-title">
          <div className="mb-shell mb-hero-grid">
            <div className="mb-hero-copy">
              <h1 id="hero-title" className="mb-display mb-rise">
                Run creator campaigns from <Sticker hue="amber">pitch</Sticker> to{" "}
                <Sticker hue="cyan" tilt="right">
                  report.
                </Sticker>
              </h1>
              <p className="mb-hero-lead mb-rise mb-rise-2">
                Agencies and labels brief creators, track every post and send the client one report link.
                Creators get the brief, post, and see their views.
              </p>
              <div className="mb-actions mb-rise mb-rise-3">
                <Link href="/signup" className="mb-btn mb-btn-ink">
                  Create an agency account
                  <ArrowRight size={18} aria-hidden />
                </Link>
                <Link href="/portal/register" className="mb-btn mb-btn-line">
                  Join as a creator
                </Link>
              </div>
              <p className="mb-signin mb-rise mb-rise-3">
                <span>Already here?</span>
                <Link href="/login">Agency sign in</Link>
                <Link href="/portal/login">Creator sign in</Link>
              </p>
            </div>
            <div className="mb-hero-visual mb-rise mb-rise-2">
              <LandingBoard />
            </div>
          </div>
        </section>

        <section id="how" className="mb-sec" aria-labelledby="how-title">
          <div className="mb-shell">
            <div className="mb-sec-head">
              <h2 id="how-title" className="mb-h2">
                One campaign, seen from <Sticker hue="pink">both sides.</Sticker>
              </h2>
              <p className="mb-lead">
                Five stages. The agency works from its board, the creator from their phone, the client from one link.
              </p>
            </div>
            <LandingStages />
          </div>
        </section>

        <section id="agencies" className="mb-sec" aria-labelledby="agencies-title">
          <div className="mb-shell">
            <div className="mb-record">
              <div className="mb-record-intro">
                <span className="mb-who mb-who-lg" data-side="agency">
                  For agencies and labels
                </span>
                <h2 id="agencies-title" className="mb-h2">
                  Every post, every <Sticker hue="paper">view.</Sticker>
                </h2>
                <p className="mb-lead">
                  Every post a creator publishes becomes a row: the views its platform reports, the fee
                  you agreed and whether it is live.
                </p>
                <div className="mb-actions">
                  <Link href="/signup" className="mb-btn mb-btn-ink">
                    Create an agency account
                    <ArrowRight size={18} aria-hidden />
                  </Link>
                  <Link href="/login" className="mb-textlink">
                    Agency sign in
                  </Link>
                </div>
              </div>
              <Ledger />
            </div>
            <div id="product" className="mb-previews">
              <h2 className="mb-h3 mb-preview-wide">Track the sound. Approve the shortlist.</h2>
              <div className="mb-preview-wide">
                <LandingHeroVisual />
              </div>
              <TrackerDemo />
              <ShortlistDemo />
            </div>
          </div>
        </section>

        <section id="creators" className="mb-sec" aria-labelledby="creators-title">
          <div className="mb-shell">
            <PortalDemo
              intro={
                <>
                  <span className="mb-who mb-who-lg" data-side="creator">
                    For creators
                  </span>
                  <h2 id="creators-title" className="mb-h2">
                    Get the brief. Post.{" "}
                    <Sticker hue="paper" tilt="right">
                      See your views.
                    </Sticker>
                  </h2>
                </>
              }
              actions={
                <div className="mb-actions">
                  <Link href="/portal/register" className="mb-btn mb-btn-ink">
                    Join as a creator
                    <ArrowRight size={18} aria-hidden />
                  </Link>
                  <Link href="/portal/login" className="mb-textlink">
                    Creator sign in
                  </Link>
                  <Link href="/explore" className="mb-textlink">
                    Browse open campaigns
                  </Link>
                </div>
              }
            />
          </div>

          <div id="accounts" className="mb-shell mb-split mb-accounts">
            <div className="mb-split-intro">
              <h3 className="mb-h3">Creators connect their own accounts.</h3>
              <p className="mb-statement">Nothing is posted on their behalf.</p>
              <details className="mb-more">
                <summary>How connecting works</summary>
                <p>
                  A creator links an account from their own portal and can disconnect it there at
                  any time. Disconnecting revokes the token with the platform and deletes it from
                  our database. We read the profile and the post performance the creator lets each
                  platform share with us, and we never publish, edit or delete anything.
                </p>
              </details>
            </div>
            <ul className="mb-reads">
              {CONNECTIONS.map((c) => (
                <li key={c.platform} className="mb-read">
                  <span aria-hidden className="mb-read-glyph">
                    <PlatformGlyph platform={c.key} size="2rem" />
                  </span>
                  <h4 className="mb-read-name">{c.platform}</h4>
                  <details className="mb-more">
                    <summary>What we read</summary>
                    <p>{c.reads}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="start" className="mb-sec mb-close" aria-labelledby="start-title">
          <div className="mb-shell">
            <h2 id="start-title" className="mb-display mb-close-title">
              Start with one campaign.
            </h2>
            <div className="mb-doors">
              <div className="mb-door" data-hue="violet">
                <h3>Agencies and labels</h3>
                <p>Brief creators, track every post, send the client one report link.</p>
                <div className="mb-actions">
                  <Link href="/signup" className="mb-btn mb-btn-ink">
                    Create an agency account
                    <ArrowRight size={18} aria-hidden />
                  </Link>
                  <Link href="/login" className="mb-textlink">
                    Agency sign in
                  </Link>
                </div>
              </div>
              <div className="mb-door" data-hue="amber">
                <h3>Creators</h3>
                <p>Find open campaigns, send your rate, see your views.</p>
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
            </div>
          </div>
        </section>
      </main>
      </MotionRoot>

      <SiteFooter />
    </div>
  );
}
