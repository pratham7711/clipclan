"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ThemedToaster } from "@/components/layout/ThemedToaster";
import Link from "next/link";
import { Home, Briefcase, Link2, BarChart3, UserRound, LogOut, Wallet } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { BrandMark, BrandWordmark } from "@/components/brand/BrandLogo";
import { ConfirmProvider } from "@/components/ds";
import { ExactFigures } from "@/components/ds/ExactFigures";
import { LegalLinks } from "@/components/LegalLinks";
import { FeedbackButton } from "@/components/feedback/FeedbackButton";
import { PAYOUTS_ENABLED } from "@/lib/payouts/switch";

/**
 * The creator app's frame: five places, and nothing that talks to the creator.
 *
 * Messages, offers, proposals, earnings, payouts and reviews are gone from the
 * nav; their URLs redirect to Home (next.config.ts, PARKED_PAGE_REDIRECTS) and
 * their code stays on disk. Settings became My accounts and Account.
 *
 * Phones get a bottom tab bar, the pattern a creator's other apps use, and
 * desktops a row of links in the top bar. Both read the same list.
 */
/* Earnings -- what a creator has earned and the payout requests made against
   it -- is listed only while payouts are switched on (lib/payouts/switch.ts).
   Off, its URL redirects Home with the rest of the payout screens. */
const PAYOUT_NAV_LINKS = [
  { href: "/portal/earnings", label: "Earnings", icon: Wallet },
];

const NAV_LINKS = [
  { href: "/portal/dashboard", label: "Home", icon: Home },
  { href: "/portal/campaigns", label: "Campaigns", icon: Briefcase },
  { href: "/portal/accounts", label: "My accounts", icon: Link2 },
  { href: "/portal/stats", label: "My stats", icon: BarChart3 },
  ...(PAYOUTS_ENABLED ? PAYOUT_NAV_LINKS : []),
  { href: "/portal/account", label: "Account", icon: UserRound },
];

const isActive = (pathname: string | null, href: string) =>
  pathname === href || !!pathname?.startsWith(href + "/");

function PortalNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [userName, setUserName] = useState<string | null>(null);
  /* Feedback is offered to a signed-in creator only. This layout renders before
     anything has checked the session, so a signed-out visitor bounced to the
     login page would otherwise see it for a moment. */
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    fetch("/api/portal/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setSignedIn(true);
        if (data?.name) setUserName(data.name);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/portal/auth/logout", { method: "POST" });
    router.push("/portal/login");
  };

  return (
    <>
      <nav aria-label="Creator app" className="cc-portal-bar">
        <div className="cc-portal-bar-start">
          <Link href="/portal/dashboard" className="cc-portal-brand">
            <BrandMark size={28} title={BRAND.name} />
            <span className="hidden sm:inline-flex">
              <BrandWordmark height={32} />
            </span>
            <span className="cc-portal-chip">Creator</span>
          </Link>

          <div className="cc-portal-links hidden lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="cc-portal-link"
                >
                  <Icon size={15} aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="cc-portal-bar-end">
          {/* In the header, not floating: the phone tab bar and the page's own
              last controls both live along the bottom edge. */}
          {signedIn && <FeedbackButton surface="portal" />}
          {userName && (
            <span className="rsp-hide-mobile cc-portal-name">
              {userName}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="rsp-touch cc-portal-logout"
          >
            <LogOut size={14} aria-hidden="true" />
            <span className="rsp-hide-mobile">Log out</span>
          </button>
        </div>
      </nav>

      <nav
        aria-label="Creator app tabs"
        /* display in the class, not the style: an inline display:grid outranks
           lg:hidden, so the phone bar sat over the last 57px of every desktop
           page while its spacer (which has no inline display) was hidden. */
        className="cc-portal-tabs grid lg:hidden"
        style={{ gridTemplateColumns: `repeat(${NAV_LINKS.length}, 1fr)` }}
      >
        {NAV_LINKS.map((link) => {
          const active = isActive(pathname, link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className="cc-portal-tab"
            >
              <span className="cc-portal-tab-icon">
                <Icon size={20} aria-hidden="true" />
              </span>
              {link.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

/* Reached signed out: no nav, and no /api/portal/me call that would bounce the visitor to sign-in. */
const AUTH_PAGES = new Set([
  "/portal/login",
  "/portal/register",
  "/portal/verify-email",
  "/portal/forgot-password",
  "/portal/reset-password",
]);

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_PAGES.has(pathname);

  return (
    <ConfirmProvider>
      <div className="cc-portal">
        <ThemedToaster richColors position="top-center" />
        {!isAuthPage && <PortalNav />}
        <ExactFigures>{children}</ExactFigures>
        {/* The sign-in pages carry these under their own card. */}
        {!isAuthPage && (
          <footer style={{ padding: "24px 16px" }}>
            <LegalLinks />
          </footer>
        )}
        {/* Room for the phone tab bar, so it never covers the last row. */}
        {!isAuthPage && <div className="lg:hidden" aria-hidden="true" style={{ height: 80 }} />}
      </div>
    </ConfirmProvider>
  );
}
