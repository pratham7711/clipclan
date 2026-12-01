/**
 * Every Recharts tooltip must say what colour its rows are.
 *
 * Left to itself, Recharts draws a white box and prints each row in its
 * series colour. In the dark theme a series drawn in --cc-primary is near
 * white, so the figure is white on white: LKM hovered the Spotify Daily
 * streams chart on 2026-12-01 and saw nothing (measured 1.04:1). The contrast
 * E2E walks pages without hovering, so it never sees a tooltip; this guard
 * reads the source instead.
 *
 * A tooltip passes when it draws its own content (content=), spreads the
 * shared props from components/charts/chartTheme, or sets itemStyle.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOTS = ["app", "components"];

function walk(dir: string, out: string[]) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.tsx$/.test(e.name)) out.push(p);
  }
}

/** The local name Recharts' Tooltip is imported under, or null. */
export function rechartsTooltipName(source: string): string | null {
  for (const m of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']recharts["']/g)) {
    for (const spec of m[1].split(",")) {
      const [name, alias] = spec.trim().split(/\s+as\s+/);
      if (name === "Tooltip") return (alias ?? name).trim();
    }
  }
  return null;
}

/** Each opening tag of `name`, from "<" to its closing ">" outside braces. */
export function openingTags(source: string, name: string): { line: number; tag: string }[] {
  const out: { line: number; tag: string }[] = [];
  const start = new RegExp(`<${name}(?=[\\s/>])`, "g");
  for (const m of source.matchAll(start)) {
    let depth = 0;
    let i = m.index! + m[0].length;
    for (; i < source.length; i++) {
      const c = source[i];
      if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
    }
    out.push({ line: source.slice(0, m.index).split("\n").length, tag: source.slice(m.index, i + 1) });
  }
  return out;
}

export function setsRowColour(tag: string): boolean {
  return /\bcontent=|\{\s*\.\.\.[^}]*\b(chartTooltipProps|reportTooltipProps)\b|\bitemStyle=/.test(tag);
}

describe("chart tooltips", () => {
  it("every Recharts Tooltip sets its row colour", () => {
    const files: string[] = [];
    for (const r of ROOTS) walk(path.join(process.cwd(), r), files);
    const bare: string[] = [];
    let seen = 0;
    for (const abs of files) {
      const source = readFileSync(abs, "utf8");
      const name = rechartsTooltipName(source);
      if (!name) continue;
      for (const { line, tag } of openingTags(source, name)) {
        seen++;
        if (!setsRowColour(tag)) bare.push(`${path.relative(process.cwd(), abs)}:${line}`);
      }
    }
    expect(seen).toBeGreaterThan(20);
    expect(bare).toEqual([]);
  });

  it("flags the tooltip LKM hovered, and passes the shapes that are safe", () => {
    const before = `import { Bar, Tooltip } from "recharts";
      <Tooltip
        formatter={(v: unknown) => [v, "Streams"]}
        labelStyle={{ fontSize: "var(--cc-t-12)" }}
        contentStyle={{ fontSize: "var(--cc-t-12)", borderRadius: 8 }}
      />`;
    const [tag] = openingTags(before, rechartsTooltipName(before)!);
    expect(tag.line).toBe(2);
    expect(setsRowColour(tag.tag)).toBe(false);

    for (const safe of [
      `<Tooltip {...chartTooltipProps} formatter={(v) => [v, "Views"]} />`,
      `<Tooltip {...(report ? reportTooltipProps : chartTooltipProps)} />`,
      `<Tooltip content={<TooltipBox suffix="added" />} />`,
      `<Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={TOOLTIP_ITEM_STYLE} />`,
    ]) {
      expect(setsRowColour(openingTags(safe, "Tooltip")[0].tag)).toBe(true);
    }
  });

  it("follows an aliased import and ignores other components named Tooltip", () => {
    expect(rechartsTooltipName(`import { Tooltip as RTooltip, Area } from "recharts";`)).toBe("RTooltip");
    expect(rechartsTooltipName(`import { Tooltip } from "@pratham7711/ui";`)).toBeNull();
    expect(openingTags(`<TooltipBox /><Tooltip />`, "Tooltip")).toHaveLength(1);
  });
});
