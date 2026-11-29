import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { FooterWord } from "./FooterWord";
import { LoginMenu } from "./LoginMenu";

/**
 * The public site's header and footer, shared by the homepage and the pages it
 * links to (/mcp). `onHome` keeps the section links as in-page anchors there
 * and points them back at the homepage everywhere else.
 */
export function SiteHeader({ onHome = false, current }: { onHome?: boolean; current?: "mcp" | "explore" }) {
  const anchor = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  return (
    <header className="mb-header" data-home={onHome ? "" : undefined}>
      <div className="mb-shell mb-header-row">
        <div className="mb-brand">
          {onHome ? (
            <BrandLogo size={30} />
          ) : (
            <Link href="/" className="mb-brand-home">
              <BrandLogo size={30} />
            </Link>
          )}
        </div>
        <nav aria-label="Primary" className="mb-nav">
          <a href={anchor("how")} className="mb-nav-link mb-hide-md">
            How it works
          </a>
          <a href={anchor("agencies")} className="mb-nav-link mb-hide-md">
            For agencies
          </a>
          <a href={anchor("creators")} className="mb-nav-link mb-hide-md">
            For creators
          </a>
          <Link
            href="/explore"
            className="mb-nav-link mb-hide-md"
            aria-current={current === "explore" ? "page" : undefined}
          >
            Marketplace
          </Link>
          <Link
            href="/mcp"
            className="mb-nav-link"
            aria-current={current === "mcp" ? "page" : undefined}
            data-testid="nav-mcp"
          >
            MCP
            <span className="mb-nav-new">New</span>
          </Link>
          <LoginMenu />
          <Link href="/signup" className="mb-btn mb-btn-ink mb-btn-sm">
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mb-footer">
      <div className="mb-shell">
        <div className="mb-footer-grid">
          <div className="mb-footer-lead">
            <p className="mb-brand">
              <BrandLogo size={32} />
            </p>
          </div>
          <nav aria-label="Agencies" className="mb-footer-col">
            <p className="mb-footer-label">Agencies</p>
            <Link href="/signup">Create an agency account</Link>
            <Link href="/login">Agency sign in</Link>
            <Link href="/mcp">MCP</Link>
          </nav>
          <nav aria-label="Creators" className="mb-footer-col">
            <p className="mb-footer-label">Creators</p>
            <Link href="/portal/register">Join as a creator</Link>
            <Link href="/portal/login">Creator sign in</Link>
            <Link href="/explore">Marketplace</Link>
          </nav>
          <nav aria-label="Company" className="mb-footer-col">
            <p className="mb-footer-label">Company</p>
            <Link href="/about">About</Link>
            <a href={`mailto:${BRAND.contactEmail}`}>Contact</a>
          </nav>
          <nav aria-label="Legal" className="mb-footer-col">
            <p className="mb-footer-label">Legal</p>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/data-deletion">Data deletion</Link>
          </nav>
        </div>
        <FooterWord name={BRAND.name} />
        <div className="mb-footer-base">
          <span>
            {BRAND.name} · {BRAND.jurisdiction}
          </span>
        </div>
      </div>
    </footer>
  );
}
