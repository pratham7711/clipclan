"use client";

import type React from "react";
import { Skeleton } from "@/components/ds/Skeleton";
import { SectionCard } from "@/components/ds/SectionCard";
import { Card } from "@pratham7711/ui";
import { ChevronLeft, type LucideIcon } from "lucide-react";

export type HeaderTabSkeleton = string | { label: string; icon?: boolean; count?: boolean };
/* Inline, so the line keeps the height of the text it stands in for. */
const INLINE: React.CSSProperties = { display: "inline-block", verticalAlign: "middle" };

export type HeaderSkeletonProps = Parameters<typeof PageHeaderSkeleton>[0];

/**
 * The page header while the page loads, drawn with PageHeader's own classes
 * (.rsp-header.cc-page-band and its parts), so the band, its hairline, the
 * tab strip and the gap to the content are the loaded header's. A title or a
 * tab label that never changes is written out; anything that comes from data
 * is a block. `actions` is the width of each header button, left to right.
 */
export function PageHeaderSkeleton({
  hasAction = true,
  actions,
  title,
  subtitle = true,
  tabs,
  back = false,
  leading = false,
  badges = 0,
  meta = false,
  selectedTab = 0,
}: {
  hasAction?: boolean;
  actions?: number[];
  title?: string;
  subtitle?: boolean | string;
  tabs?: HeaderTabSkeleton[];
  back?: boolean;
  /** Beside the title: a creator's avatar (true), a song's artwork ("thumb") or a post's video frame ("wide"). */
  leading?: boolean | "thumb" | "wide";
  badges?: number;
  meta?: boolean;
  /** The tab the page opens on (the campaign list opens on In progress). */
  selectedTab?: number;
}) {
  const buttons = actions ?? (hasAction ? [132] : []);
  return (
    <header
      className="rsp-header cc-page-band"
      aria-hidden="true"
      data-has-tabs={tabs?.length ? "" : undefined}
      data-has-back={back ? "" : undefined}
    >
      <div className="cc-page-lead">
        {back ? (
          <span className="cc-page-back">
            <ChevronLeft size={16} />
          </span>
        ) : null}
        {leading ? (
          <div className="cc-page-leading">
            {leading === true ? (
              <Skeleton width={40} height={40} radius="50%" />
            ) : (
              <Skeleton width={leading === "wide" ? 60 : 40} height={40} radius="var(--cc-r-control)" />
            )}
          </div>
        ) : null}
        <div className="cc-page-heading">
          <div className="cc-page-titleline">
            <div className="cc-page-title">{title ?? <Skeleton width={220} height={22} style={INLINE} />}</div>
            {badges > 0 ? (
              <div className="cc-page-titlemeta">
                {Array.from({ length: badges }).map((_, i) => (
                  <Skeleton key={i} width={72} height={20} radius="var(--cc-r-pill)" />
                ))}
              </div>
            ) : null}
          </div>
          {subtitle ? (
            <div className="cc-page-subtitle">
              {typeof subtitle === "string" ? subtitle : <Skeleton width={260} height={14} style={INLINE} />}
            </div>
          ) : null}
          {meta ? (
            <div className="cc-page-meta">
              <span><Skeleton width={96} height={12} /></span>
              <span><Skeleton width={64} height={12} /></span>
              <span><Skeleton width={72} height={12} /></span>
            </div>
          ) : null}
        </div>
      </div>
      {buttons.length > 0 ? (
        <div className="cc-page-actions">
          {buttons.map((w, i) => (
            <Skeleton key={i} width={w} height="var(--cc-control-h)" radius="var(--cc-r-control)" />
          ))}
        </div>
      ) : null}
      {tabs?.length ? (
        <div className="cc-page-tabs">
          <div className="cc-tabs" data-variant="underline" role="tablist">
            {tabs.map((t, i) => {
              const tab = typeof t === "string" ? { label: t } : t;
              return (
                <span key={tab.label} className="cc-tab" role="tab" aria-selected={i === selectedTab}>
                  {tab.icon ? <Skeleton width={16} height={16} /> : null}
                  {tab.label}
                  {tab.count ? <Skeleton width={22} height={18} radius="var(--cc-r-pill)" /> : null}
                </span>
              );
            })}
          </div>
        </div>
      ) : null}
    </header>
  );
}

/**
 * A SectionCard while its body loads: the real card head with the title (and
 * the icon, where the loaded card names one) it will have, and `lines`
 * placeholder rows under it -- or `children`, where the body has a shape of
 * its own.
 */
export function SectionCardSkeleton({
  title,
  icon,
  lines = 3,
  height,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  lines?: number;
  height?: number;
  children?: React.ReactNode;
}) {
  return (
    <SectionCard title={title} icon={icon}>
      {children ? (
        children
      ) : height ? (
        <Skeleton width="100%" height={height} radius="var(--cc-r-control)" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--cc-sp-4)" }}>
          {Array.from({ length: lines }).map((_, i) => (
            <Skeleton key={i} width={["88%", "64%", "76%", "52%"][i % 4]} height={14} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}

/**
 * KPI tiles while they load: the same grid (.cc-tiles-balanced) and tile shell
 * (.cc-metric-tile) as the loaded row, so the count, the 12px radius and the
 * height match and nothing shifts when the figures arrive. Pass the count the
 * page will render -- the dashboard drew 2 placeholders and then 4 tiles.
 */
type TileFooter = "line" | "lines" | "delta" | null;

/**
 * `footer`: true gives every tile a caption line; an array sets each tile's
 * own -- "line" for an 18px caption, "lines" for a caption that wraps to two,
 * "delta" for the 22px trend pill.
 */
export function TileGridSkeleton({ count = 4, style, footer = false }: { count?: number; style?: React.CSSProperties; footer?: boolean | TileFooter[] }) {
  const footerOf = (i: number): TileFooter => (Array.isArray(footer) ? (footer[i] ?? null) : footer ? "line" : null);
  return (
    <div className="cc-tiles-balanced" style={style} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cc-metric-tile">
          <Skeleton width={96} height={14} style={{ margin: "3px 0" }} />
          <Skeleton width={120} height={26} style={{ margin: "3px 0" }} />
          {footerOf(i) ? (
            <div className="cc-metric-footer">
              {footerOf(i) === "delta" ? (
                <Skeleton width={60} height={22} radius={999} />
              ) : footerOf(i) === "lines" ? (
                <>
                  <Skeleton width={140} height={12} style={INLINE} />
                  <br />
                  <Skeleton width={96} height={12} style={INLINE} />
                </>
              ) : (
                <Skeleton width={140} height={12} style={INLINE} />
              )}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/**
 * The ListToolbar row: a search box and the controls at its right -- a count
 * of 120px controls, or each control's measured width.
 */
export function ListToolbarSkeleton({ filters = 2 }: { filters?: number | number[] }) {
  const widths = typeof filters === "number" ? Array.from({ length: filters }, () => 120) : filters;
  return (
    <div className="cc-toolbar" aria-hidden="true">
      <div className="cc-toolbar-search">
        <Skeleton width="100%" height="var(--cc-control-h)" radius="var(--cc-r-control)" />
      </div>
      {widths.length > 0 ? (
        <div className="cc-toolbar-end">
          {widths.map((w, i) => (
            <Skeleton key={i} width={w} height="var(--cc-control-h)" radius="var(--cc-r-control)" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * One column of a table skeleton. `label` is the column's header text, which
 * never changes, so it is written out ("" for a column with no visible head).
 * `cell` is what a loaded cell holds: a 40px artwork or a 28px avatar beside
 * a name and a second line ("thumb", "avatar"), a status pill, a row-menu
 * button, an input, or a line of text (the default).
 */
export type SkeletonColumn = {
  width?: number | string;
  align?: "left" | "right";
  label?: string;
  cell?: "text" | "thumb" | "avatar" | "pill" | "menu" | "input" | "none";
};

const LINE_WIDTHS = ["72%", "56%", "64%", "48%"];

function SkeletonCell({ column, row, index }: { column: SkeletonColumn; row: number; index: number }) {
  const right = column.align === "right";
  switch (column.cell) {
    case "thumb":
    case "avatar": {
      const size = column.cell === "thumb" ? 40 : 28;
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <Skeleton width={size} height={size} radius={column.cell === "thumb" ? "var(--cc-r-control)" : "50%"} style={{ flex: "none" }} />
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            <Skeleton width={["70%", "54%", "62%", "48%"][row % 4]} height={14} />
            <Skeleton width={["46%", "38%", "52%", "34%"][row % 4]} height={11} />
          </div>
        </div>
      );
    }
    case "pill":
      return <Skeleton width={84} height={22} radius="var(--cc-r-pill)" />;
    case "menu":
      return <Skeleton width={32} height={32} radius="50%" style={right ? { marginLeft: "auto" } : undefined} />;
    case "input":
      return <Skeleton width="100%" height={32} radius="var(--cc-r-control)" />;
    case "none":
      return null;
    default:
      return (
        <Skeleton
          width={right ? 56 : LINE_WIDTHS[(row + index) % LINE_WIDTHS.length]}
          height={12}
          style={right ? { marginLeft: "auto" } : undefined}
        />
      );
  }
}

/**
 * A DataTable while its first page loads: the same card, 40px head and cell
 * padding, in the columns the table will have, with each row at the loaded
 * row's measured `rowHeight`. (A mounted DataTable with `loading` and no rows
 * draws its own rows, under its real headers.)
 */
export function DataTableSkeleton({
  columns = 5,
  rows = 8,
  rowHeight,
}: {
  columns?: number | SkeletonColumn[];
  rows?: number;
  rowHeight?: number;
}) {
  const cols: SkeletonColumn[] = typeof columns === "number" ? Array.from({ length: columns }, () => ({})) : columns;
  return (
    <div className="cc-dt-card" aria-hidden="true">
      <div className="cc-dt-scroll">
        <table className="cc-dt">
          <colgroup>
            {cols.map((c, i) => (
              <col key={i} style={c.width === undefined ? undefined : { width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {cols.map((c, i) => (
                <th key={i} className="cc-th" data-align={c.align}>
                  {c.label !== undefined ? (
                    c.label
                  ) : (
                    <Skeleton width={56} height={10} style={c.align === "right" ? { marginLeft: "auto" } : undefined} />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r} className="cc-dt-skeleton-row" style={rowHeight ? { height: rowHeight } : undefined}>
                {cols.map((c, i) => (
                  <td key={i} data-align={c.align}>
                    <SkeletonCell column={c} row={r} index={i} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * A grid of placeholder cards. `className`/`style` are the page's own grid
 * (so the columns and gap are the loaded page's), `height` the loaded card's
 * measured height, and `lead` the leading mark: a round avatar, a square
 * cover, or none.
 */
export function CardGridSkeleton({
  count = 6,
  className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  style = { gap: 20 },
  height = 180,
  lead = "avatar",
  stats = 2,
}: {
  count?: number;
  className?: string;
  style?: React.CSSProperties;
  height?: number;
  lead?: "avatar" | "cover" | "none";
  stats?: number;
}) {
  return (
    <div className={className} style={style} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height,
            overflow: "hidden",
            background: "var(--cc-card)",
            border: "1px solid var(--cc-border)",
            borderRadius: "var(--cc-r-card)",
            padding: "var(--cc-card-inset)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
            {lead === "none" ? null : (
              <Skeleton width={lead === "cover" ? 52 : 44} height={lead === "cover" ? 52 : 44} radius={lead === "cover" ? 10 : "50%"} />
            )}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              <Skeleton width="60%" height={16} />
              <Skeleton width="40%" height={13} />
            </div>
          </div>
          {stats > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${stats}, 1fr)`, gap: 10 }}>
              {Array.from({ length: stats }).map((_, j) => (
                <div key={j} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <Skeleton width={56} height={11} />
                  <Skeleton width={44} height={18} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/**
 * /dashboard while it loads: its header (range, granularity, Export; the
 * Overview / Performance / Activity strip), the four KPI tiles with their
 * caption line, then the Views over time card at the chart's 400px.
 */
export function DashboardSkeleton() {
  return (
    <div className="rsp-page">
      <PageHeaderSkeleton
        title="Dashboard"
        subtitle={false}
        actions={[222, 120, 132]}
        tabs={[{ label: "Overview", icon: true }, { label: "Performance", icon: true }, { label: "Activity", icon: true }]}
      />
      <div className="flex flex-col gap-6" aria-hidden="true">
        <TileGridSkeleton count={4} footer={[null, "delta", "line", "delta"]} />
        <SectionCardSkeleton title="Views over time" height={400} />
      </div>
    </div>
  );
}

/**
 * The fallback for a route with no loading screen of its own: the header band
 * and one content block, so nothing in it claims a shape the page will not
 * have.
 */
export function GenericPageSkeleton() {
  return (
    <div className="rsp-page">
      <PageHeaderSkeleton hasAction={false} subtitle={false} />
      <Skeleton width="100%" height={360} radius="var(--cc-r-card)" />
    </div>
  );
}

/**
 * A text line inside the element the loaded text sits in, so the block keeps
 * that element's line height and margins; only the ink is a placeholder.
 */
function Line({ width, height = 12 }: { width: number | string; height?: number }) {
  return <Skeleton width={width} height={height} style={INLINE} />;
}

/**
 * A roster card while the roster loads, built from the card's own classes
 * (.cc-roster-card and its head, meta, stats and foot) so its padding, gaps
 * and the 282px it settles at are the loaded card's.
 */
function RosterCardSkeleton({ index }: { index: number }) {
  return (
    <div className="cc-roster-card">
      <Card variant="solid">
        <div className="cc-roster-card-head">
          <Skeleton width={56} height={56} radius="50%" style={{ flex: "none" }} />
          <div className="cc-roster-card-id">
            <div className="cc-roster-card-link">
              <Line width={["64%", "52%", "58%"][index % 3]} height={15} />
            </div>
            <div className="cc-roster-card-handle">
              <Line width={["44%", "38%", "48%"][index % 3]} />
            </div>
          </div>
        </div>
        <div className="cc-roster-card-meta">
          <Skeleton width={73} height={24} radius="var(--cc-r-pill)" />
          <span className="cc-roster-tags">
            <Skeleton width={53} height={23} radius={6} />
            <Skeleton width={50} height={23} radius={6} />
          </span>
        </div>
        <dl className="cc-roster-card-stats" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
          {[64, 72, 44].map((w) => (
            <div key={w}>
              <dt className="cc-microlabel">
                <Line width={w} height={10} />
              </dt>
              <dd>
                <Line width={48} height={15} />
              </dd>
            </div>
          ))}
        </dl>
        <div className="cc-roster-card-foot">
          <span>
            <Line width={36} />
          </span>
          <span>
            <Line width={80} />
          </span>
        </div>
      </Card>
    </div>
  );
}

/** The Creator roster: platform tabs, the toolbar, then the card grid. */
export function CreatorsListSkeleton() {
  return (
    <div className="rsp-page">
      <PageHeaderSkeleton
        title="Creator roster"
        subtitle={false}
        actions={[111, 100, 136]}
        tabs={["All", "Instagram", "YouTube", "TikTok", "Manual entries"].map((label) => ({ label, count: label === "All" }))}
      />
      <ListToolbarSkeleton filters={[170, 92, 68, 36]} />
      <div className="cc-roster-grid" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <RosterCardSkeleton key={i} index={i} />
        ))}
      </div>
    </div>
  );
}

/** A curated-list card (/lists) from .cc-list-card's own parts. */
export function ListCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div className="cc-list-card">
      <div className="cc-list-card-link">
        <Card variant="outlined">
          <h3 className="cc-panel-title cc-list-card-title">
            <Line width={["58%", "46%", "52%"][index % 3]} height={15} />
          </h3>
          <div className="cc-list-card-status">
            <Skeleton width={104} height={22} radius="var(--cc-r-pill)" />
          </div>
          <div className="cc-list-card-desc">
            <Line width={["64%", "40%", "52%"][index % 3]} />
          </div>
          <div className="cc-list-card-foot">
            <span>
              <span>
                <Line width={76} height={11} />
              </span>
            </span>
            <span>
              <span>
                <Line width={76} height={11} />
              </span>
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}

/** A song card (/songs): artwork, title over artist, then the three stats. */
export function SongCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div className="cc-list-card-link">
      <Card variant="outlined">
        <div style={{ display: "flex", gap: 14, marginBottom: 16 }}>
          <Skeleton width={52} height={52} radius={10} style={{ flex: "none" }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: "var(--cc-t-16)", marginBottom: 2 }}>
              <Line width={["58%", "46%", "52%"][index % 3]} height={15} />
            </div>
            <div style={{ fontSize: "var(--cc-t-13)" }}>
              <Line width={["36%", "30%", "40%"][index % 3]} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {[44, 44, 72].map((w, j) => (
            <div key={j}>
              <div className="cc-microlabel" style={{ marginBottom: 2 }}>
                <Line width={w} height={10} />
              </div>
              <div className="cc-panel-title">
                <Line width={[72, 28, 20][j]} height={15} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, fontSize: "var(--cc-t-12)" }}>
          <Line width={96} height={10} />
        </div>
      </Card>
    </div>
  );
}

/**
 * A listing page: header, optional KPI tiles, the toolbar, then the table.
 * The audit log uses it with its five columns.
 */
export function ListPageSkeleton({
  tiles = 0,
  filters = 2,
  columns = 5,
  rows = 8,
  rowHeight,
  hasAction = true,
  header,
  tileFooter = false,
}: {
  tiles?: number;
  tileFooter?: boolean | TileFooter[];
  filters?: number | number[];
  columns?: number | SkeletonColumn[];
  rows?: number;
  rowHeight?: number;
  hasAction?: boolean;
  header?: HeaderSkeletonProps;
}) {
  return (
    <div className="rsp-page">
      <PageHeaderSkeleton hasAction={hasAction} {...header} />
      {tiles > 0 ? <TileGridSkeleton count={tiles} footer={tileFooter} style={{ marginBottom: 24 }} /> : null}
      <ListToolbarSkeleton filters={filters} />
      <DataTableSkeleton columns={columns} rows={rows} rowHeight={rowHeight} />
    </div>
  );
}

/** A page of cards (lists, songs, plans): header, toolbar, card grid. */
export function CardGridPageSkeleton({
  count = 6,
  toolbar = true,
  filters = 0,
  hasAction = true,
  header,
  children,
}: {
  count?: number;
  toolbar?: boolean;
  filters?: number | number[];
  hasAction?: boolean;
  header?: HeaderSkeletonProps;
  /** The page's own card grid, when CardGridSkeleton is not its shape. */
  children?: React.ReactNode;
}) {
  return (
    <div className="rsp-page">
      <PageHeaderSkeleton hasAction={hasAction} {...header} />
      {toolbar ? <ListToolbarSkeleton filters={filters} /> : null}
      {children ?? <CardGridSkeleton count={count} />}
    </div>
  );
}
