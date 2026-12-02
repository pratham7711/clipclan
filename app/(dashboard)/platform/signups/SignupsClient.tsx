"use client";

import { useMemo, useState } from "react";
import { DataTable, ListToolbar, PageHeader, StatusTabs, type DataTableColumn } from "@/components/ds";
import { formatDateAbs, formatCompact, platformLabel, timeAgo } from "@/lib/format";
import type { CreatorSignup, SignupList } from "@/lib/platform/signups";

type Filter = "all" | "connected" | "unverified";

function matches(row: CreatorSignup, q: string): boolean {
  if (!q) return true;
  const hay = [row.name, row.handle, row.email, ...row.accounts.map((a) => a.handle), ...row.orgs].join(" ").toLowerCase();
  return hay.includes(q);
}

const columns: DataTableColumn<CreatorSignup>[] = [
  {
    key: "creator",
    header: "Creator",
    minWidth: 180,
    truncate: (r) => `${r.name} @${r.handle}`,
    render: (r) => (
      <span>
        <strong>{r.name}</strong> <span style={{ color: "var(--cc-text-muted)" }}>@{r.handle}</span>
      </span>
    ),
  },
  {
    key: "signedUp",
    header: "Signed up",
    width: 110,
    phone: true,
    render: (r) => <span title={formatDateAbs(r.signedUpAt)}>{timeAgo(r.signedUpAt)}</span>,
  },
  { key: "email", header: "Email", minWidth: 180, truncate: (r) => r.email, render: (r) => r.email },
  {
    key: "accounts",
    header: "Accounts",
    minWidth: 190,
    truncate: (r) => r.accounts.map((a) => `${platformLabel(a.platform)} @${a.handle}`).join(", ") || undefined,
    render: (r) =>
      r.accounts.length === 0
        ? "None"
        : r.accounts
            .map(
              (a) =>
                `${platformLabel(a.platform)} @${a.handle}${a.followers > 0 ? ` · ${formatCompact(a.followers)}` : ""}${
                  a.origin === "oauth" ? "" : " (typed)"
                }`,
            )
            .join(", "),
  },
  {
    key: "verified",
    header: "Email verified",
    width: 120,
    render: (r) => (r.emailVerifiedAt ? formatDateAbs(r.emailVerifiedAt) : "Not yet"),
  },
  {
    key: "orgs",
    header: "On rosters of",
    minWidth: 130,
    truncate: (r) => r.orgs.join(", ") || undefined,
    render: (r) => (r.orgs.length ? r.orgs.join(", ") : "None"),
  },
  {
    key: "referred",
    header: "Referred by",
    width: 120,
    render: (r) => (r.referredBy ? `@${r.referredBy.handle}` : "—"),
  },
];

export default function SignupsClient({ list }: { list: SignupList }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.rows.filter(
      (r) =>
        matches(r, q) &&
        (filter === "all" || (filter === "connected" ? r.connected : r.emailVerifiedAt === null)),
    );
  }, [list.rows, query, filter]);

  const shownAll = list.rows.length === list.total;

  return (
    <div className="rsp-page">
      <PageHeader
        title="Creator sign-ups"
        subtitle={`${list.total} creator accounts · ${list.verified} verified their email${
          shownAll ? "" : ` · newest ${list.rows.length} listed`
        }`}
      />
      <StatusTabs
        active={filter}
        onChange={(v) => setFilter(v as Filter)}
        ariaLabel="Filter creator sign-ups"
        tabs={[
          { key: "all", label: "All", count: list.rows.length },
          { key: "connected", label: "Connected an account", count: list.connected },
          { key: "unverified", label: "Email not verified", count: list.rows.filter((r) => !r.emailVerifiedAt).length },
        ]}
      />
      <ListToolbar search={{ value: query, onChange: setQuery, placeholder: "Search creators" }} />
      <DataTable
        caption="Creator sign-ups, newest first"
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        phoneExpand
      />
    </div>
  );
}
