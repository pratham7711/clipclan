"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Plug, Sparkles, Terminal, Unplug } from "lucide-react";
import { Sticker } from "@/app/LandingSticker";
import { BrandLoader } from "@/components/brand/BrandLogo";

type Tool = { name: string; label: string; readOnly: boolean };
type Connection = { clientId: string; name: string; connectedAt: string; lastUsedAt: string | null };
type ClientTab = "claude" | "claude-code" | "other";

const PROMPTS = [
  "Which of my campaigns got the most views in the last 7 days?",
  "How is my newest campaign doing? Show its top 5 posts.",
  "Which creators have the best engagement rate across my campaigns?",
  "List posts on my active campaigns that haven't been measured yet.",
  "Show how this post grew after it went live: <paste the post link>",
  "When were my campaign's numbers last refreshed? Refresh them if it has been over a day.",
];

const PROMPT_HUES = ["amber", "cyan", "coral", "pink", "violet", "amber"] as const;

const TOOL_GROUPS: { key: string; label: string; names: string[] }[] = [
  { key: "campaigns", label: "Campaigns", names: ["list_campaigns", "get_campaign", "get_campaign_performance", "refresh_campaign"] },
  { key: "posts", label: "Posts", names: ["list_posts", "get_post", "get_post_timeseries"] },
  { key: "creators", label: "Creators", names: ["list_creators", "search_creators", "get_creator_performance", "list_activations"] },
  { key: "workspace", label: "Workspace", names: ["get_org_kpis", "get_refresh_status", "list_payouts"] },
];

function groupTools(tools: Tool[]) {
  const known = new Set(TOOL_GROUPS.flatMap((g) => g.names));
  return TOOL_GROUPS.map((g) => ({
    ...g,
    tools: [
      ...g.names.flatMap((n) => tools.filter((t) => t.name === n)),
      ...(g.key === "workspace" ? tools.filter((t) => !known.has(t.name)) : []),
    ],
  })).filter((g) => g.tools.length > 0);
}

function toolsHeading(tools: Tool[]): string {
  const writes = tools.filter((t) => !t.readOnly).length;
  const tail = writes === 0 ? "all read-only" : writes === 1 ? "all read-only but one" : `${writes} of them not read-only`;
  return `${tools.length} tools, ${tail}.`;
}

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
    } catch {
      setCopied(null);
    }
  }, []);
  return { copied, copy };
}

function CopyIcon({ done }: { done: boolean }) {
  return done ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />;
}

function CopyButton({ copied, onCopy, label }: { copied: boolean; onCopy: () => void; label: string }) {
  return (
    <button type="button" className="mcp-copy" onClick={onCopy} aria-label={label}>
      <CopyIcon done={copied} />
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function CodeLine({ id, text, copied, onCopy, label }: { id: string; text: string; copied: boolean; onCopy: () => void; label: string }) {
  return (
    <div className="mcp-code" data-testid={id}>
      <code>{text}</code>
      <CopyButton copied={copied} onCopy={onCopy} label={label} />
    </div>
  );
}

function when(iso: string | null): string {
  if (!iso) return "not used yet";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function McpConnect({
  brandName,
  mcpUrl,
  signedIn,
  apiAccess,
  tools,
}: {
  brandName: string;
  mcpUrl: string;
  signedIn: boolean;
  apiAccess: boolean | null;
  tools: Tool[];
}) {
  const { copied, copy } = useCopy();
  const [tab, setTab] = useState<ClientTab>("claude");
  const [connections, setConnections] = useState<Connection[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const claudeLink =
    "https://claude.ai/customize/connectors?modal=add-custom-connector" +
    `&connectorName=${encodeURIComponent(brandName)}&connectorUrl=${encodeURIComponent(mcpUrl)}`;
  const serverName = brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const claudeCodeCommand = `claude mcp add --transport http ${serverName} ${mcpUrl}`;

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    fetch("/api/oauth/connections")
      .then((r) => (r.ok ? r.json() : { connections: [] }))
      .then((j) => live && setConnections(j.connections ?? []))
      .catch(() => live && setConnections([]));
    return () => {
      live = false;
    };
  }, [signedIn]);

  const disconnect = async (clientId: string) => {
    setBusy(clientId);
    try {
      const res = await fetch(`/api/oauth/connections?clientId=${encodeURIComponent(clientId)}`, { method: "DELETE" });
      if (res.ok) setConnections((list) => (list ?? []).filter((c) => c.clientId !== clientId));
    } finally {
      setBusy(null);
    }
  };

  const tabs: { key: ClientTab; label: string; icon: typeof Sparkles }[] = [
    { key: "claude", label: "Claude", icon: Sparkles },
    { key: "claude-code", label: "Claude Code", icon: Terminal },
    { key: "other", label: "Other apps", icon: Plug },
  ];

  const steps: Record<ClientTab, { title: string; body: ReactNode }[]> = {
    claude: [
      {
        title: "Add it",
        body: (
          <>
            Press{" "}
            <a href={claudeLink} target="_blank" rel="noopener noreferrer">
              Add to Claude
            </a>
            , or in Claude open Customize → Connectors → Add custom connector and paste the server URL.
          </>
        ),
      },
      { title: "Sign in", body: <>Press Connect, sign in to {brandName} and press Allow.</> },
      { title: "Ask", body: <>Turn the connector on in a chat and ask about your campaigns.</> },
    ],
    "claude-code": [
      {
        title: "Add it",
        body: (
          <CodeLine
            id="mcp-claude-code-command"
            text={claudeCodeCommand}
            copied={copied === "cc"}
            onCopy={() => copy("cc", claudeCodeCommand)}
            label="Copy the Claude Code command"
          />
        ),
      },
      {
        title: "Sign in",
        body: (
          <>
            Type <code>/mcp</code> in Claude Code, pick <code>{serverName}</code>, choose Authenticate, then press Allow.
          </>
        ),
      },
      { title: "Ask", body: <>Ask about your campaigns in any session.</> },
    ],
    other: [
      { title: "Add it", body: <>Add a remote MCP server (Streamable HTTP) with the server URL.</> },
      { title: "Sign in", body: <>When the app asks, sign in to {brandName} and press Allow.</> },
      { title: "Ask", body: <>Its tools appear in the app.</> },
    ],
  };

  return (
    <>
      <section className="mb-shell mx-hero-wrap" aria-labelledby="mcp-title">
        <div className="mx-hero mcp-hero" data-hue="violet">
          <div className="mx-hero-copy">
            <span className="mb-who mb-who-lg" data-side="agency">
              {brandName} MCP
            </span>
            <h1 id="mcp-title" className="mx-title">
              Your campaigns, inside <Sticker hue="paper">Claude.</Sticker>
            </h1>
            <p className="mx-lede">
              Ask about campaigns, posts and creators in plain words. Claude reads your workspace live, signed in as you. No
              keys to copy.
            </p>
            <div className="mb-actions">
              <a
                href={claudeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-btn mb-btn-ink"
                data-testid="mcp-add-to-claude"
              >
                Add to Claude
                <ArrowUpRight size={18} aria-hidden />
              </a>
              <button type="button" className="mb-btn mb-btn-line" onClick={() => copy("hero-url", mcpUrl)} data-testid="mcp-copy-url">
                <CopyIcon done={copied === "hero-url"} />
                {copied === "hero-url" ? "Copied" : "Copy server URL"}
              </button>
            </div>
          </div>
          <div className="mcp-hero-side">
            <div className="mcp-url">
              <span className="mcp-url-label">Server URL</span>
              <code data-testid="mcp-url">{mcpUrl}</code>
            </div>
            <ol className="mx-steps" aria-label="How connecting works">
              <li className="mx-step">Add the server URL to Claude</li>
              <li className="mx-step">Sign in to {brandName} and press Allow</li>
              <li className="mx-step">Ask about your campaigns</li>
            </ol>
          </div>
        </div>
      </section>

      <section id="connect" className="mcp-sec" aria-labelledby="mcp-connect-title">
        <div className="mb-shell">
          <div className="mcp-head">
            <h2 id="mcp-connect-title" className="mb-h2">
              Connect in three steps.
            </h2>
            <div className="mx-pills" role="group" aria-label="Choose your app">
              {tabs.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    type="button"
                    aria-pressed={tab === t.key}
                    className="mx-pill"
                    onClick={() => setTab(t.key)}
                    data-testid={`mcp-tab-${t.key}`}
                  >
                    <Icon size={16} aria-hidden />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
          <ol className="mcp-steps" aria-live="polite" data-testid={`mcp-steps-${tab}`}>
            {steps[tab].map((step) => (
              <li key={step.title}>
                <strong>{step.title}</strong>
                <div className="mcp-step-body">{step.body}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="ask" className="mcp-sec" aria-labelledby="mcp-ask-title">
        <div className="mb-shell">
          <div className="mcp-head">
            <h2 id="mcp-ask-title" className="mb-h2">
              Ask it like you would ask a <Sticker hue="amber">teammate.</Sticker>
            </h2>
          </div>
          <ul className="mcp-prompts">
            {PROMPTS.map((p, i) => (
              <li key={p} className="mcp-prompt" data-hue={PROMPT_HUES[i % PROMPT_HUES.length]}>
                <p>{p}</p>
                <CopyButton copied={copied === `p${i}`} onCopy={() => copy(`p${i}`, p)} label={`Copy: ${p}`} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="tools" className="mcp-sec" aria-labelledby="mcp-tools-title">
        <div className="mb-shell">
          <div className="mcp-head">
            <h2 id="mcp-tools-title" className="mb-h2">
              {toolsHeading(tools)}
            </h2>
          </div>
          <div className="mcp-tools" data-testid="mcp-tools">
            {groupTools(tools).map((g) => (
              <section key={g.key} className="mcp-tool-group" aria-labelledby={`mcp-tools-${g.key}`}>
                <h3 id={`mcp-tools-${g.key}`}>{g.label}</h3>
                <ul>
                  {g.tools.map((t) => (
                    <li key={t.name}>
                      <span className="mcp-tool-label">
                        {t.label}
                        {!t.readOnly && <span className="mcp-tool-flag">Not read-only</span>}
                      </span>
                      <code>{t.name}</code>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section id="trust" className="mcp-sec" aria-labelledby="mcp-trust-title">
        <div className="mb-shell">
          <div className="mcp-head">
            <h2 id="mcp-trust-title" className="mb-h2">
              It sees what you see. Nothing more.
            </h2>
          </div>
          <ul className="mcp-trust">
            <li>
              <strong>Signed in as you</strong>
              <span>It reads only the campaigns, posts and creators your role can open.</span>
            </li>
            <li>
              <strong>Reads, with one exception</strong>
              <span>Refreshing a campaign&rsquo;s numbers is the only thing it can start, at most once every 30 minutes per campaign.</span>
            </li>
            <li>
              <strong>Disconnect any time</strong>
              <span>Every app you connect is listed below. Disconnecting ends its access straight away.</span>
            </li>
          </ul>
        </div>
      </section>

      <section id="connected" className="mcp-sec mcp-sec-last" aria-labelledby="mcp-connected-title">
        <div className="mb-shell">
          <div className="mcp-head">
            <h2 id="mcp-connected-title" className="mb-h2">
              Connected apps
            </h2>
          </div>
          {!signedIn ? (
            <p className="mcp-lead">
              <Link href="/login?callbackUrl=%2Fmcp%23connected">Sign in</Link> to see and disconnect the apps you have connected.
            </p>
          ) : (
            <div className="mcp-connected" data-testid="mcp-connected">
              {apiAccess === false && (
                <p className="mcp-note" role="status">
                  Your workspace&rsquo;s plan doesn&rsquo;t include API access, so apps can&rsquo;t connect yet.
                </p>
              )}
              {connections === null ? (
                <BrandLoader size={32} label="Loading connected apps" />
              ) : connections.length === 0 ? (
                <p className="mcp-muted">No apps connected yet.</p>
              ) : (
                <ul className="mcp-conn-list">
                  {connections.map((c) => (
                    <li key={c.clientId} className="mcp-conn">
                      <div>
                        <strong>{c.name}</strong>
                        <span className="mcp-muted">
                          Connected {when(c.connectedAt)} · last used {when(c.lastUsedAt)}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="mb-btn mb-btn-line mb-btn-sm"
                        onClick={() => disconnect(c.clientId)}
                        disabled={busy === c.clientId}
                      >
                        <Unplug size={16} aria-hidden />
                        {busy === c.clientId ? "Disconnecting…" : "Disconnect"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <details className="mcp-details">
            <summary>Use an API key instead</summary>
            <p>
              For scripts and servers: create a key in <Link href="/settings/api-keys">Settings → API keys</Link> and send it
              as <code>Authorization: Bearer &lt;key&gt;</code>. A key reads the whole workspace; signing in reads only what
              you can see.
            </p>
          </details>
        </div>
      </section>
    </>
  );
}
