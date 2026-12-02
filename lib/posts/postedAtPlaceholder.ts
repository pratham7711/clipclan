/**
 * Whether a post's stored `postedAt` is a real publish time or the placeholder
 * a create route had to write.
 *
 * `Post.postedAt` is non-nullable, so a post whose platform did not say when
 * it went up is created with `metrics?.postedAt ?? new Date()` (the agency's
 * Add Posts route and the creator portal's submit route). That value is the
 * moment the row was made, which is also what `createdAt` records, so the two
 * sit together. MEASURED 2026-12-02 on one campaign of twelve Instagram posts:
 * the nine placeholders were within 0.01 s of `createdAt`; the three real
 * dates were months before it. Nobody can paste the link of a post within five
 * seconds of it being published, so that gap cannot mistake a real date for a
 * placeholder.
 *
 * Once a sync learns the real date it overwrites the column (lib/sync/syncPost),
 * the gap opens and the post reads as dated from then on.
 *
 * Kept free of the database import so client components can use it.
 */

export const POSTED_AT_PLACEHOLDER_WINDOW_MS = 5000;

type DateLike = Date | string | null | undefined;

function ms(value: DateLike): number | null {
  if (value === null || value === undefined) return null;
  const t = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(t) ? t : null;
}

/** True when `postedAt` is the moment the row was created, not a publish time. */
export function isPlaceholderPostedAt(postedAt: DateLike, createdAt: DateLike): boolean {
  const posted = ms(postedAt);
  const created = ms(createdAt);
  if (posted === null || created === null) return false;
  return Math.abs(posted - created) < POSTED_AT_PLACEHOLDER_WINDOW_MS;
}

/**
 * For a re-read: whether the stored row already has its real date, so the
 * read need not go looking for one (FetchMetricsContext.instagramPostedAtKnown).
 * A caller that did not select both columns gets `true`, which is how every
 * read behaved before the date was looked for.
 */
export function hasRealPostedAt(post: { postedAt?: DateLike; createdAt?: DateLike }): boolean {
  if (post.postedAt == null || post.createdAt == null) return true;
  return !isPlaceholderPostedAt(post.postedAt, post.createdAt);
}
