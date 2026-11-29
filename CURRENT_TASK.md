# Current Task

## ClipClan rebrand — branch `feat/clipclan-brand` (2026-11-29)

- **Status:** in progress. Nothing committed, pushed or deployed.
- **Task:** rename Made Boring Campaigns to ClipClan and rebuild the landing page.
- **Direction (Pratham, 29 Nov):** he turned down the dark page and every scroll film ("Too dark, no colour", "Film is too abstract", "Scroll film idea itself", "Not like our category"). Chosen instead: a bright, product-led page built from real product screens that animate, speaking to agencies and creators with both logins. No film, no abstract 3D, no black page.
- **Completed:** the landing page is rebuilt to that brief (`app/page.tsx`).
  - Hero: headline, both sign-ups, both sign-ins, and an agency campaign board beside the creator's phone on five stage stripes (`app/LandingBoard.tsx`); views tick, a clip goes live, a payout lands; Pause button.
  - Five stage cards, one colour each, agency screen and creator phone in each, played once as they scroll in (`app/LandingStages.tsx`, `useRun` in `app/LandingMotion.tsx`).
  - Agencies: a violet block with the ledger, then the chart, sound trackers and shortlist demos. Creators: an amber block with the portal on a phone and three screens to switch (`app/LandingPortal.tsx`), then what connecting an account reads. Close: one door per login.
  - Header has a Sign in menu with both logins (`components/marketing/LoginMenu.tsx`); footer lists both.
  - The homepage is held on Light for every visitor by a route-level `forcedTheme` in `components/ThemeProvider.tsx`; other pages keep the visitor's theme and the saved choice is untouched.
  - The film is gone: `app/LandingFilm.tsx`, `app/LandingClipWall.tsx`, the `public/landing/film-*` files, the film URL pins and the `.mp4` allowance in `lib/auth.config.ts`.
  - Not presented as a Made Boring product (Pratham, 29 Nov: "its not by madeboring we are rebraning for launch"): no "by Made Boring" in the header, no footer link, About page reworded; `umbrella`/`umbrellaUrl` removed from `lib/brand.ts`. The privacy page's legal entity (`NEXT_PUBLIC_LEGAL_ENTITY`) is unchanged until he names the company.
  - Motion graphics (29 Nov): hero activity notes that light the matching stage stripe (`app/LandingBoard.tsx`); in each stage card a pill flies agency → creator or back with a drawn trail (proposal, offer, accepted, new post, payout; `HandoffFlight` in `app/LandingStages.tsx`); section headline stickers stamp in on scroll (`app/LandingSticker.tsx`, `components/marketing/useReveal.ts`); the footer wordmark letters rise (`components/marketing/FooterWord.tsx`). All of it is off under reduced motion and stops with Pause.
- **Inside pages (29 Nov, Pratham chose the recommendation "brand pass on both, creator portal rebuilt"):**
  - Tokens: five clip hues as base `--cc-clip-*`, `--cc-side` (violet in `.cc-shell-root`, amber in `.cc-portal`), `--cc-on-clip`, page-title type tokens; blocks "ClipClan inside the app" at the end of `app/globals.css`. Local hue var is `--clip-hue` (not `--cc-*`: tokenContract requires every `--cc-*` in the base `:root`).
  - Agency app: same layouts; (violet selection replaced by ink pills the same evening, see below); display type on page titles; coloured initials (`lib/ui/clipHue.ts` → `clipFor(name)`, on `CreatorAvatar` and campaign thumbs); coloured empty-state icon tile.
  - Creator portal: nav bar and bottom tabs rebuilt on classes (`app/(portal)/portal/layout.tsx`); amber home header with real counts (`dashboard/page.tsx`); stage colours on campaign rows and to-dos (`CampaignRow.tsx`); rounded cards, pill buttons (`components/portal/app/ui.tsx`); campaign cover in the title's hue; Feedback button pill; empty "Your submissions" in a card; My stats post figures left-aligned on phones (`MetricCells` in `components/insights/parts.tsx`, its only caller is the portal).
  - Marketplace `/explore` and `/explore/[slug]` rebuilt (Pratham: "this looks awfull"): site header/footer, amber creator hero with the join steps, pill search and platform filter (TikTok, Instagram, YouTube; Twitter removed on his word), cards topped in the campaign's hue (faded when closed), detail page cover in the same hue, sticky join bar. Classes `.mx-*` in `app/globals.css`.
  - Before/after album: `~/Documents/outreach-ai-docs/rebrand-2026-11/album.html` (scripts `site-tools/album.mjs`, `album-html.mjs`, `prod.mjs`).
- **Marketplace theme everywhere (29 Nov evening, Pratham: "just adding purple color in the selected stage ... instead of that", then "this looks good i want this kinda theme in all places" about `/explore`):**
  - Selection is an ink pill everywhere in the app (agency nav, campaign rail, tabs, segmented controls, view toggle, portal nav and bottom tabs); violet/amber no longer mark selection, only blocks. Tabs are bordered pills; buttons, inputs, dropdown triggers and search fields are pills; textareas 20px; cards 20px; page titles 900 weight, -0.04em. One block `:is(.cc-shell-root, .cc-portal)` before the Marketplace block in `app/globals.css`. The portal page is white like the marketplace (`--cc-portal-bg` removed).
  - Sign-in pages (`components/auth/AuthShell.tsx`, new `components/auth/pitches.tsx`): the black showcase half is gone (`AuthShowcase.tsx` deleted, `AuthPlatforms` removed). A bar with the logo and the other side's sign-in, a hue block (violet for agency sign-in/sign-up, amber for creator sign-in/sign-up) with a display headline, sticker and numbered steps, and the form with 52px pill fields and an ink pill button. On phones and tablets the form comes first and the block follows. Forgot/reset/verify/invite/OAuth use the same bar and form without a block. Headings, labels and button names unchanged for E2E.
  - `/mcp` rebuilt on the marketplace blocks after reading 11 vendors' MCP pages (Stripe, Linear, Notion, Sentry, Supabase, Zapier, Neon, HubSpot, Asana, Cloudflare, Vercel): violet hero with Add to Claude, Copy server URL and the URL on ink; pill tabs per client; six copyable prompts on hue cards; tools grouped by Campaigns / Posts / Creators / Workspace with the one non-read-only tool flagged (heading computed from `readOnlyHint`); "It sees what you see" block (role-scoped reads, refresh limited to once per 30 min per campaign, disconnect ends access); connected apps and API-key details kept. All E2E test ids kept.
- **Next:** Pratham reviews the album (`~/Documents/outreach-ai-docs/rebrand-2026-11/album.html`) and `http://localhost:3012/`. Then: real iPhone, Safari and Firefox check; full E2E; commit; the clipclan.app domain switch (env, OAuth callbacks, redirect from campaign.madeboring.com) on his go.
- **Context Files:** `app/page.tsx`, `app/LandingBoard.tsx`, `app/LandingStages.tsx`, `app/LandingPortal.tsx`, `app/LandingClip.tsx`, `app/landingClips.ts`, `app/LandingMotion.tsx`, `components/marketing/SiteChrome.tsx`, `components/marketing/LoginMenu.tsx`, `components/ThemeProvider.tsx`, the "Public site" block in `app/globals.css`. Check scripts: `~/Documents/outreach-ai-docs/rebrand-2026-11/site-tools/` (`review.mjs`, `check.mjs`, `themecheck.mjs`, `motion2.mjs`, `inside.mjs`).
- **Blocker:** none in code. The domain switch needs Pratham's go.
- **Also fixed (29 Nov, found by the device sweep):** `/lists` threw React #418 in Safari only: `formatDateAbs` used Intl en-GB, which spells September "Sept" in Node and Chrome but "Sep" in WebKit, so every September date mismatched on hydration. `lib/format.ts` now spells the month itself ("Sept", what Node already printed). `PageHeaderSkeleton` had a `<div>` skeleton inside a `<p>` (`components/ui/PageSkeleton.tsx`). Portal nav icons no longer shrink, and the creator's name hides at 1024-1279px. Not changed: creator detail's 404/409 console lines are the API's expected answers (partnership ads off, no Instagram connected).
- **Test (29 Nov, inside pages + marketplace):** `tsc --noEmit` clean; `lint:ratchet` OK (359 vs 407); unit 476 suites / 6,245 tests passed (before the last three fixes; style and date suites re-run after them: 38/38 and 50/50). Production build (`next build` + `next start` on :3013, e2e test DB): 312 after screens on 10 profiles (desktop, iPad landscape and mini in WebKit, Surface Duo single and spread, Pixel 7, iPhone 15 and SE in WebKit, desktop and iPhone dark): 0 sideways scroll, 0 elements sticking out, 0 cut-off text; only console lines left are creator detail's expected 404/409. `check.mjs` and `motion2.mjs` (1440, 390) pass on the production build. Not run: E2E (touches `lib/format`, `components/ui`, `globals.css`, so the full suite is required), any real device, Firefox.
- **Test (29 Nov, after the motion work):** `tsc --noEmit` clean; `lint:ratchet` OK (359 vs 407); unit 476 suites / 6,245 tests passed. `motion2.mjs` at 1440 and 390: four hero notes with the matching stripe lit, all five hand-offs fly with a trail, sticker and footer reveal, overflowX 0, no errors; reduced motion: no notes, 0 flights, stickers and footer fully visible. `check.mjs` passes again.
- **Test (29 Nov, before the motion work):** `tsc --noEmit` clean; `lint:ratchet` OK (359 against a baseline of 407); unit 476 suites / 6,245 tests passed. Chrome through Playwright at 1440, 768, 390 and 375 wide, plus a dark-mode device and reduced motion: no console errors, no horizontal scroll, every stage sequence plays and rewinds, Pause stops the hero, the Sign in menu opens and closes by click, Escape and outside click, all ten internal links answer 200, lowest text contrast 5.33:1 (ink on violet). Not run: the E2E suite, any real phone, Safari, Firefox.

## Status: Sprint 0 · Task 1 — DONE, including the ops steps. Nothing is blocked.

Last verified 2026-09-01 against production.

## What was blocking, and is not any more

**Sprint 0 · Task 1 — AES-256-GCM token crypto (was the #1 P0).** All three code
units landed (`bc016a2`, `958c284`, plus the route wiring), and the three
"operational only, BLOCKED on the env key" steps this file used to list are all
complete:

1. `TOKEN_ENCRYPTION_KEY` is provisioned in Vercel production.
2. The backfill has run. `npx tsx scripts/assert-no-plaintext-tokens.ts` against
   the production database answers *"OK: all 2 social-account token(s) are
   encrypted at rest."*
3. The guard is wired into CI twice, in `.github/workflows/ci.yml` — as
   `prod-token-audit` (`workflow_dispatch` only, because it is the one job that
   reads production) and inside `e2e-prod` against a throwaway Postgres, which
   runs on every commit.

The file claimed for weeks that this was blocked. It was not, and an agent
reading it started by re-doing finished work. If you find a claim here you
cannot reproduce with a command, delete it rather than working around it.

## Where the product actually stands

Production is `campaign.madeboring.com`, and it is handover-ready: signup →
onboarding → campaigns → creators → posts → analytics → payouts all work
end-to-end, tenant isolation is verified live, and the forgot-password email
round-trip lands in an inbox. Test state: unit 126 suites / 1511 tests green,
integration 81 suites / 915 tests green, `tsc --noEmit` clean, `npm run build`
clean.

## Known gaps, in the order they will bite

1. **`admin@demo.com` / `admin123` is a live OWNER login on the public domain.**
   The demo org is the designated testing tenant, so its data does not matter,
   but the credential is guessable and the account can invite. Change the
   password or disable the account before anyone outside the team has the URL.
2. ~~`maxCampaigns` and `maxCreators` reported but never enforced.~~
   **Resolved 2026-09-01: there is no limit on campaigns or creators, on any
   tier.** Trackers are the only thing a plan limits, plus seats, which the
   invite endpoint does enforce. `PLANS` carries Infinity for both on every
   tier, `getOrgEntitlements` returns Infinity unconditionally, and it
   deliberately does **not** read `OrgPlanConfig.maxCampaigns`/`maxCreators`.
   That column pair is why this is more than an edit to `PLANS`: signup creates
   a `planConfig` row with only `planName` set, so the schema defaults land —
   **10 campaigns and 100 creators** — and those, not the plan tier, were what a
   new tenant was actually shown. `PLANS.starter` (20/500) only ever applied to
   an org with no row at all, which signup never produces. Demo holds 50/500 the
   same way.
   The columns stay, unread, because production was built with `db push` and has
   no migrations table. Billing now shows Tracked sounds and Max users as real
   numbers, and Campaigns and Creators as "Unlimited".

3. **TikTok post metrics DO auto-sync — the capability report used to deny it.**
   Corrected 2026-09-01. `fetchTikTokMetrics` tries a keyless read of the video
   page's rehydration blob first. "It prefers `statsV2`, so the counts are
   exact" was this entry's claim and it was wrong twice over — corrected
   2026-09-15: the parser took the larger of the two blocks, and that page
   carries no exact companion for the abbreviated counters in the first place,
   so everything it reported above 10,000 was TikTok's rendered figure. The
   parser now prefers the exact field where one exists (`pickExactCount`), and
   `keepPrecise` in `lib/platforms/precision.ts` stops a rounded read
   overwriting an exact stored figure. Measured from a US egress on 2026-09-15:
   the signed endpoints that would carry exact counts return 200 with an empty
   body to every unsigned client, so there is nothing further to try — see
   NEEDS-HELP.md.
   Production evidence: 422 cron-written TikTok post snapshots with
   values genuinely moving (336 → 952 views on one post), hourly at `:01`, with
   no `SOCIALKIT_API_KEY` set anywhere. SocialKit is only the third rung of that
   ladder; buying a key buys nothing that is missing.
   What *was* broken is that `lib/capabilities.ts` keyed TikTok's metric status
   off that optional key, so the onboarding step read "Instagram and YouTube
   counts refresh on their own" — naming everything except the platform holding
   15,324 of the 18,690 posts. Fixed; TikTok's metric collector needs no
   credential and the report now says so.
   Still walled from Vercel egress, and unrelated to the above: TikTok
   **profile** pages (read through a Sandbox curl) and the **video grid**
   (`item_list`, which defeats headless Chromium even in a Sandbox).

4. **`docs/BUILD_TRACKER.md` does not exist on this machine.** The old
   references to "#1 P0 in `docs/BUILD_TRACKER.md`" and "WS0 item 2" point at a
   file that was never copied off the previous laptop, along with `AGENTS.md`
   and `AGENTS_QUICKSTART.md`. Treat the sprint numbering in old commits as
   history, not as a live plan.

## Deferred, tracked, not bugs

- Key rotation / keyring — the `v1` format tag reserves the path.
- Stop-hook `tsc` gate as a baseline diff. Moot for now: the baseline is zero.

## Signup fits one screen (29 Nov night)
- /signup: org type is a one-line pill pair (Marketing agency / Brand), Organization name + Your name share a row; all
  fields, placeholders and the confirm-password check kept (E2E auth area: 26 passed, 1 skipped).
- (auth)/layout.tsx wraps page + legal footer in `.cc-auth-layout` so they share 100dvh; the footer was the 43px that
  made every auth page scroll. Short-laptop steps at max-height 860px and 720px shrink controls to 46/42px.
- Measured scroll = 0 on /signup, /login, /forgot-password, /portal/login, /portal/register at 1440x789, 1366x657,
  1920x969 (plus 1536x730, 1280x689, 1024x640 for /signup). Phones still scroll: the hue pitch sits below the form.
