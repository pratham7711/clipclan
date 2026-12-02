import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { SharedReportData } from "@/lib/reports/campaignPerformance";
import { DEFAULT_SHARE_VISIBILITY, type ShareVisibility } from "@/lib/reports/shareVisibility";
import { formatFull, formatDateAbs, platformLabel } from "@/lib/format";
import { creatorNameText } from "@/lib/creators/creatorName";
import { UNKNOWN_CREATOR_LABEL } from "@/lib/posts/unattributedName";
import { ACTIVATION_STATUS_LABEL } from "@/lib/activationQueues";
import { POWERED_BY } from "@/lib/brand";
import { dataAsOf, dataAsOfLine } from "@/lib/dataAge";
import { viewsCoverageNote } from "@/lib/metricDisplay";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1C2048",
    backgroundColor: "#FFFFFF",
    padding: 0,
  },
  header: {
    backgroundColor: "#1C2048",
    padding: 28,
  },
  headerLabel: {
    color: "#9097B4",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
  },
  body: {
    padding: 28,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#1C2048",
    marginBottom: 10,
    marginTop: 20,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  kpiBox: {
    width: "31%",
    border: "1px solid #E4E6F0",
    borderRadius: 8,
    padding: 12,
    marginRight: "2.33%",
    marginBottom: 10,
  },
  kpiLabel: {
    fontSize: 9,
    color: "#9097B4",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  kpiValue: {
    fontSize: 15,
    fontFamily: "Helvetica-Bold",
    color: "#1C2048",
  },
  kpiNote: {
    fontSize: 8,
    color: "#9097B4",
    marginTop: 4,
  },
  table: {
    border: "1px solid #E4E6F0",
    borderRadius: 6,
    overflow: "hidden",
  },
  /* Same frame as `table`, without `overflow: hidden`. The posts table is the
     one that runs past a page break, and clipping it would take the overflow
     with it. */
  postsTable: {
    border: "1px solid #E4E6F0",
    borderRadius: 6,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8F9FC",
    borderBottom: "1px solid #E4E6F0",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #E4E6F0",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tableHeaderCell: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#9097B4",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  tableCell: {
    fontSize: 10,
    color: "#1C2048",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 28,
    right: 28,
    borderTop: "1px solid #E4E6F0",
    paddingTop: 10,
  },
  footerText: {
    fontSize: 9,
    color: "#9097B4",
  },
  emptyText: {
    fontSize: 11,
    color: "#9097B4",
  },
});

function fmtNumber(num: number): string {
  return formatFull(num);
}

function fmtCurrency(n: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
}

/** A measured counter, or an em dash — never a zero we did not measure. */
function fmtMaybe(n: number | null): string {
  return n === null ? "—" : formatFull(n);
}

/* The posts table's column widths, shared by the header, the rows and
   creatorFontSize, which needs the creator column's width in points. */
const POST_FLEX = { creator: 1.6, platform: 1.1, posted: 1.2, count: 1, read: 1.2, status: 1.4 };
/* A4 width, less the body padding, the row padding and the table border. */
const POST_ROW_WIDTH = 595.28 - 2 * 28 - 2 * 12 - 2;

/* Helvetica's advance widths, per 1000 units of font size, for the characters
   handles are made of. Anything else is counted as wide. */
const HELVETICA: Record<string, number> = {
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833,
  n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
  ".": 278, _: 556, "@": 1015, "(": 333, ")": 333, "-": 333, "'": 191,
};
const WIDE = 722;

function emWidth(word: string): number {
  let units = 0;
  for (const ch of word) units += HELVETICA[ch] ?? (/[0-9]/.test(ch) ? 556 : WIDE);
  return units / 1000;
}

/**
 * The size at which the creator cell's longest word fits its column.
 *
 * react-pdf breaks a word that does not fit at any letter and prints a hyphen
 * there, so a long handle came out as "@lit-" over "tle.munchkin_world" -- a
 * handle the creator does not have. Names still wrap at their spaces; only a
 * single word too wide for the column is set smaller, never below 6 pt.
 */
export function creatorFontSize(text: string, columnWidth: number): number {
  const widest = Math.max(0, ...text.split(/\s+/).map(emWidth));
  if (widest === 0) return 10;
  return Math.max(6, Math.min(10, Math.floor((columnWidth / widest) * 2) / 2));
}

/**
 * How many post rows the PDF prints before it stops and says how many are left.
 *
 * A campaign here runs to hundreds of posts, and a react-pdf document lays every
 * row out in memory. The cap keeps the render bounded; the "+N more" line keeps
 * it honest, because a table that silently ends at 200 reads as a complete list.
 */
const MAX_POST_ROWS = 200;

export function CampaignPerformancePDF({
  campaignTitle,
  data,
  visibility = DEFAULT_SHARE_VISIBILITY,
  budget = null,
}: {
  campaignTitle: string;
  data: SharedReportData;
  /** Same gating as the web report — a PDF that ignored it would be the leak. */
  visibility?: ShareVisibility;
  budget?: number | null;
}) {
  // Redacted server-side before it gets here, same as the web report.
  const { kpis, platformSplit, leaderboard, posts, currency } = data;
  /* redactForShare has already nulled the creator on every row of a
     hide-creators link, exactly as it nulls the leaderboard — so the column is
     dropped rather than printing a page of em dashes, and the handle a post URL
     would have carried never reaches the document either. */
  const showPostCreators = visibility.showCreators && posts.some((p) => p.creator !== null);
  const postRows = posts.slice(0, MAX_POST_ROWS);
  const hiddenPosts = posts.length - postRows.length;
  // Matches the web report: dropped entirely when nobody on it has a status.
  const showStatusColumn = leaderboard.some((r) => r.status !== null);
  // Matches the web report too: no column of dashes when no creator's rate was measured.
  const showEngagementColumn = leaderboard.some((r) => r.engagementRate !== null);
  /* "Data as of" is the newest reading behind the figures (plan A6): the
     moment the report's numbers were last refreshed. Each post row carries its
     own read date beside it, so an older row is visible as older.

     The newest reading alone overstated the report: one post synced this
     morning stamped the whole document "as of" this morning above posts whose
     figures were an import's. So the line now also says how many posts we read
     ourselves. kpis.asOf counts an import's refresh time too; a payload cached
     before that field existed falls back to our own reads. */
  const asOf = kpis.asOf !== undefined ? kpis.asOf : dataAsOf(posts.map((p) => p.lastSyncedAt));
  const readPosts = kpis.readPosts ?? posts.filter((p) => p.lastSyncedAt !== null).length;
  /* Post status rides only on what redactForShare left in: every post on the
     dashboard's own export, only the flagged ones on a link that marks them. */
  const showPostStatus = posts.some((p) => p.status && p.status.kind !== "live");
  const postFlexTotal =
    (showPostCreators ? POST_FLEX.creator : 0) +
    POST_FLEX.platform +
    POST_FLEX.posted +
    3 * POST_FLEX.count +
    POST_FLEX.read +
    (showPostStatus ? POST_FLEX.status : 0);
  /* Less a gutter: the cells carry no padding, so a handle sized to the full
     column would touch the platform beside it. */
  const creatorColumnWidth = (POST_ROW_WIDTH * POST_FLEX.creator) / postFlexTotal - 8;

  // Engagement is unknown for posts we never fetched, so those cells are left
  // out of the report rather than printed as a zero or a dash.
  const kpiCells = [
    {
      label: "Views",
      /* A sum over no read post is not a zero: the tile said "0" above a
         campaign of Instagram photos, which publish no view count. */
      value: kpis.viewsKnownPosts === 0 && kpis.posts > 0 ? "\u2014" : fmtNumber(kpis.views),
      note: viewsCoverageNote(kpis.viewsKnownPosts, kpis.posts),
    },
    kpis.engagements !== null
      ? { label: "Engagements", value: fmtNumber(kpis.engagements) }
      : null,
    kpis.engagementRate !== null
      ? { label: "Eng. Rate", value: `${(kpis.engagementRate * 100).toFixed(2)}%` }
      : null,
    // The web report leads with this tile; the PDF simply did not have it.
    { label: "Total Posts", value: fmtNumber(kpis.posts) },
    budget !== null ? { label: "Total Budget", value: fmtCurrency(budget, currency) } : null,
  ].filter((cell): cell is { label: string; value: string; note?: string | null } => cell !== null);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.headerLabel}>Campaign Performance Report</Text>
          <Text style={styles.headerTitle}>{campaignTitle}</Text>
          <Text style={[styles.headerLabel, { marginTop: 8, marginBottom: 0, textTransform: "none" }]}>
            {dataAsOfLine(asOf, { read: readPosts, total: kpis.posts })}
          </Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.sectionTitle}>Key Metrics</Text>
          <View style={styles.kpiGrid}>
            {kpiCells.map((c) => (
              <View key={c.label} style={styles.kpiBox}>
                <Text style={styles.kpiLabel}>{c.label}</Text>
                <Text style={styles.kpiValue}>{c.value}</Text>
                {c.note ? <Text style={styles.kpiNote}>{c.note}</Text> : null}
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Platform Split</Text>
          {platformSplit.length > 0 ? (
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Platform</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Posts</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Views</Text>
              </View>
              {platformSplit.map((row) => (
                <View key={row.platform} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { flex: 2 }]}>{platformLabel(row.platform)}</Text>
                  <Text style={[styles.tableCell, { flex: 1 }]}>{row.posts}</Text>
                  <Text style={[styles.tableCell, { flex: 1 }]}>{fmtNumber(row.views)}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No platform data.</Text>
          )}

          {visibility.showCreators && (
          <>
          <Text style={styles.sectionTitle}>Top Creators</Text>
          {leaderboard.length > 0 ? (
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Creator</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Posts</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Views</Text>
                {showEngagementColumn && <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Eng.</Text>}
                {showStatusColumn && <Text style={[styles.tableHeaderCell, { flex: 1.4 }]}>Status</Text>}
              </View>
              {leaderboard.map((row) => (
                <View key={row.creatorId} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { flex: 2 }]}>{creatorNameText(row.name, row.handle)}</Text>
                  <Text style={[styles.tableCell, { flex: 1 }]}>{row.posts}</Text>
                  <Text style={[styles.tableCell, { flex: 1 }]}>{row.views === null ? "—" : fmtNumber(row.views)}</Text>
                  {showEngagementColumn && (
                    <Text style={[styles.tableCell, { flex: 1 }]}>
                      {row.engagementRate !== null ? (row.engagementRate * 100).toFixed(2) + "%" : "—"}
                    </Text>
                  )}
                  {showStatusColumn && (
                    <Text style={[styles.tableCell, { flex: 1.4 }]}>
                      {row.status ? ACTIVATION_STATUS_LABEL[row.status] ?? row.status : ""}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No creators yet.</Text>
          )}
          </>
          )}

          {/* The post list, which is what a client report fundamentally is.
              The PDF carried a ten-row creator leaderboard and nothing else,
              while the web report at the same URL listed every post. Same rows,
              same redaction — `posts` arrives from redactForShare. */}
          <Text style={styles.sectionTitle}>Posts</Text>
          {postRows.length > 0 ? (
            <View style={styles.postsTable}>
              <View style={styles.tableHeader} fixed>
                {showPostCreators && (
                  <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.creator }]}>Creator</Text>
                )}
                <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.platform }]}>Platform</Text>
                <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.posted }]}>Posted</Text>
                <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.count }]}>Views</Text>
                <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.count }]}>Likes</Text>
                <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.count }]}>Comments</Text>
                <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.read }]}>Read</Text>
                {showPostStatus && <Text style={[styles.tableHeaderCell, { flex: POST_FLEX.status }]}>Status</Text>}
              </View>
              {postRows.map((row) => {
                const creator = row.creator
                  ? creatorNameText(row.creator.name, row.creator.handle)
                  : row.unattributed
                    ? UNKNOWN_CREATOR_LABEL
                    : "—";
                return (
                <View key={row.id} style={styles.tableRow} wrap={false}>
                  {showPostCreators && (
                    <Text
                      style={[
                        styles.tableCell,
                        { flex: POST_FLEX.creator, fontSize: creatorFontSize(creator, creatorColumnWidth) },
                      ]}
                    >
                      {creator}
                    </Text>
                  )}
                  <Text style={[styles.tableCell, { flex: POST_FLEX.platform }]}>{platformLabel(row.platform)}</Text>
                  {/* A dash, not the day the link was added, while the date is
                      still the create route's placeholder; same as the web report. */}
                  <Text style={[styles.tableCell, { flex: POST_FLEX.posted }]}>
                    {row.postedAtUnknown ? "—" : formatDateAbs(row.postedAt)}
                  </Text>
                  <Text style={[styles.tableCell, { flex: POST_FLEX.count }]}>{fmtMaybe(row.views)}</Text>
                  <Text style={[styles.tableCell, { flex: POST_FLEX.count }]}>{fmtMaybe(row.likes)}</Text>
                  <Text style={[styles.tableCell, { flex: POST_FLEX.count }]}>{fmtMaybe(row.comments)}</Text>
                  {/* When these figures were read; words, not a dash, so a
                      never-read row is not mistaken for a missing counter. */}
                  <Text style={[styles.tableCell, { flex: POST_FLEX.read }]}>
                    {row.lastSyncedAt ? formatDateAbs(row.lastSyncedAt) : "Not read"}
                  </Text>
                  {showPostStatus && (
                    <Text style={[styles.tableCell, { flex: POST_FLEX.status }]}>{row.status?.label ?? ""}</Text>
                  )}
                </View>
                );
              })}
            </View>
          ) : (
            <Text style={styles.emptyText}>No posts yet.</Text>
          )}
          {hiddenPosts > 0 && (
            <Text style={[styles.emptyText, { marginTop: 8 }]}>
              {`+${hiddenPosts} more post${hiddenPosts === 1 ? "" : "s"} not shown. Use Export Posts on the online report for the full list.`}
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>{POWERED_BY}</Text>
        </View>
      </Page>
    </Document>
  );
}
