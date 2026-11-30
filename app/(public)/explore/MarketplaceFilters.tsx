"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Search } from "lucide-react";
import { Dropdown } from "@/components/ds";
import { PlatformGlyph } from "@/components/ui/PlatformGlyph";
import { SHOW_MONEY } from "@/lib/moneyUi";

const PLATFORMS = [
  { key: "", label: "All" },
  { key: "TIKTOK", label: "TikTok" },
  { key: "INSTAGRAM", label: "Instagram" },
  { key: "YOUTUBE", label: "YouTube" },
];

const TYPES = [
  { key: "", label: "All types" },
  { key: "VIEW_BASED", label: "Pay per view" },
  { key: "BUDGET_BASED", label: "Fixed budget" },
  { key: "OPEN_COMMUNITY", label: "Open community" },
];

/* Sorting by rate or by budget left is sorting by money, so those two go with
   the rest of it while SHOW_MONEY is off (lib/moneyUi.ts). A pinned ?sort=rate
   link still sorts; the dropdown just no longer offers it. */
const SORTS = [
  { key: "newest", label: "Newest" },
  ...(SHOW_MONEY
    ? [
        { key: "rate", label: "Highest rate" },
        { key: "budget", label: "Budget remaining" },
      ]
    : []),
];

export default function MarketplaceFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = useState(urlQ);
  const [shownQ, setShownQ] = useState(urlQ);
  if (urlQ !== shownQ) {
    setShownQ(urlQ);
    setQ(urlQ);
  }
  const platform = params.get("platform") ?? "";

  const push = useCallback(
    (next: Record<string, string>) => {
      const usp = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(next)) {
        if (v) usp.set(k, v);
        else usp.delete(k);
      }
      usp.delete("page");
      const qs = usp.toString();
      router.push(qs ? `/explore?${qs}` : "/explore");
    },
    [params, router]
  );

  return (
    <div className="mx-filters">
      <div className="mx-filter-top">
        <form
          role="search"
          className="mx-search"
          onSubmit={(e) => {
            e.preventDefault();
            push({ q });
          }}
        >
          <Search size={18} aria-hidden="true" className="mx-search-icon" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search campaigns or brands"
            aria-label="Search campaigns"
          />
        </form>
        <div className="mx-selects">
          <Dropdown
            ariaLabel="Campaign type"
            align="right"
            minWidth={150}
            value={params.get("type") ?? ""}
            onChange={(v) => push({ type: v })}
            options={TYPES.map((t) => ({ value: t.key, label: t.label }))}
          />
          {SORTS.length > 1 && (
            <Dropdown
              ariaLabel="Sort"
              align="right"
              minWidth={150}
              value={params.get("sort") ?? "newest"}
              onChange={(v) => push({ sort: v })}
              options={SORTS.map((s) => ({ value: s.key, label: s.label }))}
            />
          )}
        </div>
      </div>
      <div className="mx-pills" role="group" aria-label="Platform">
        {PLATFORMS.map((p) => (
          <button
            key={p.key || "all"}
            type="button"
            className="mx-pill"
            aria-pressed={platform === p.key}
            onClick={() => push({ platform: p.key })}
          >
            {p.key && (
              <span aria-hidden="true" className="mx-plat-glyph">
                <PlatformGlyph platform={p.key} size="1.05em" />
              </span>
            )}
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
