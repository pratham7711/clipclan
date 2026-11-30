"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import type { Leaderboard, LeaderboardEntry, MyReferrals } from "@/lib/portal/referrals";
import styles from "./referral.module.css";

const POLL_MS = 30_000;

type Race = {
  board: Leaderboard | null;
  mine: MyReferrals | null;
  signedIn: boolean;
  link: string | null;
  closesAt: string;
};

const RaceContext = createContext<Race | null>(null);

function useRace(): Race {
  const race = useContext(RaceContext);
  if (!race) throw new Error("useRace outside RaceProvider");
  return race;
}

/** Holds the live figures and refreshes them every 30 seconds while the tab is visible. */
export function RaceProvider({
  initialBoard,
  initialMine,
  signedIn,
  link,
  live,
  children,
}: {
  initialBoard: Leaderboard | null;
  initialMine: MyReferrals | null;
  signedIn: boolean;
  link: string | null;
  live: boolean;
  children: ReactNode;
}) {
  const [board, setBoard] = useState(initialBoard);
  const [mine, setMine] = useState(initialMine);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/referral/leaderboard");
      if (res.ok) setBoard(await res.json());
    } catch {
      /* Keep what is on screen; the next tick tries again. */
    }
    if (!signedIn) return;
    try {
      const res = await fetch("/api/portal/referral", { cache: "no-store" });
      if (res.ok) setMine(await res.json());
    } catch {
      /* As above. */
    }
  }, [signedIn]);

  useEffect(() => {
    if (!live) return;
    const tick = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = window.setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [live, refresh]);

  const closesAt = board?.closesAt ?? initialBoard?.closesAt ?? "";
  return <RaceContext.Provider value={{ board, mine, signedIn, link, closesAt }}>{children}</RaceContext.Provider>;
}

/** "12d 4h left", filled in after mount so the server and browser render the same HTML. */
export function Countdown({ fallback }: { fallback: string }) {
  const { closesAt } = useRace();
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const end = Date.parse(closesAt);
    if (!Number.isFinite(end)) return;
    const update = () => {
      const ms = end - Date.now();
      if (ms <= 0) return setText("Closed");
      const d = Math.floor(ms / 86_400_000);
      const h = Math.floor((ms % 86_400_000) / 3_600_000);
      const m = Math.floor((ms % 3_600_000) / 60_000);
      setText(d > 0 ? `${d}d ${h}h left` : `${h}h ${m}m left`);
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [closesAt]);
  return <span suppressHydrationWarning>{text ?? fallback}</span>;
}

/** Rows whose count went up since the last refresh, for a brief highlight. */
function useRisen(entries: LeaderboardEntry[]): Set<string> {
  const last = useRef<Map<string, number>>(new Map(entries.map((e) => [e.handle, e.counted])));
  const [risen, setRisen] = useState<Set<string>>(new Set());
  useEffect(() => {
    const up = new Set(entries.filter((e) => e.counted > (last.current.get(e.handle) ?? 0)).map((e) => e.handle));
    last.current = new Map(entries.map((e) => [e.handle, e.counted]));
    if (up.size === 0) return;
    setRisen(up);
    const id = window.setTimeout(() => setRisen(new Set()), 2400);
    return () => window.clearTimeout(id);
  }, [entries]);
  return risen;
}

function Rows({ entries, me }: { entries: LeaderboardEntry[]; me: string | null }) {
  const risen = useRisen(entries);
  return (
    <ol className={styles.rows}>
      {entries.map((e) => (
        <li
          key={e.handle}
          className={styles.row}
          data-top={e.rank === 1 ? "" : undefined}
          data-risen={risen.has(e.handle) ? "" : undefined}
          data-me={me && me.toLowerCase() === e.handle.toLowerCase() ? "" : undefined}
        >
          <span className={styles.rank}>{e.rank}</span>
          <span className={styles.handle}>@{e.handle}</span>
          <span className={styles.count}>
            {e.counted}
            <span className={styles.countUnit}>{e.counted === 1 ? " referral" : " referrals"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The top of the race, shown on the prize's screen in the hero. */
export function HeroBoard({ status }: { status: "soon" | "open" | "closed" }) {
  const { board, mine } = useRace();
  const entries = board?.entries.slice(0, 5) ?? [];
  return (
    <div className={styles.screen}>
      <div className={styles.screenHead}>
        <span className={styles.live} data-idle={status === "open" ? undefined : ""}>
          <span className={styles.liveDot} aria-hidden />
          {status === "open" ? "Live" : status === "soon" ? "Soon" : "Final"}
        </span>
        <span className={styles.screenTitle}>Top referrers</span>
      </div>
      {entries.length > 0 ? (
        <Rows entries={entries} me={mine?.handle ?? null} />
      ) : (
        <p className={styles.screenEmpty}>No counted referrals yet. The first one takes #1.</p>
      )}
      <a href="#leaderboard" className={styles.screenMore}>
        Full leaderboard
      </a>
    </div>
  );
}

export function FullBoard() {
  const { board, mine } = useRace();
  if (board && !board.available)
    return <p className={styles.notice}>The leaderboard opens when the race does.</p>;
  const entries = board?.entries ?? [];
  if (entries.length === 0)
    return <p className={styles.notice}>No counted referrals yet. Share your link and yours could be the first.</p>;
  return (
    <>
      <Rows entries={entries} me={mine?.handle ?? null} />
      <p className={styles.boardFoot}>
        {board?.totalCounted ?? 0} counted {board?.totalCounted === 1 ? "referral" : "referrals"} so far. Refreshes every 30
        seconds.
      </p>
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard blocked: the link stays selectable in the field. */
    }
  };
  return (
    <button type="button" className="mb-btn mb-btn-ink" onClick={copy}>
      {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

export function YourLink({ open }: { open: boolean }) {
  const { signedIn, link, mine } = useRace();
  if (!signedIn || !link) {
    return (
      <div className={styles.linkCard}>
        <h2 className={styles.linkTitle}>Get your link</h2>
        <p className={styles.linkBody}>Sign up as a creator and your personal referral link appears here.</p>
        <div className="mb-actions">
          <Link href="/portal/register" className="mb-btn mb-btn-ink">
            Sign up
          </Link>
          <Link href="/portal/login?callbackUrl=%2Freferral" className="mb-textlink">
            Sign in
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className={styles.linkCard}>
      <h2 className={styles.linkTitle}>Your link</h2>
      <div className={styles.linkRow}>
        <input className={styles.linkField} value={link} readOnly aria-label="Your referral link" onFocus={(e) => e.currentTarget.select()} />
        <CopyButton text={link} />
      </div>
      {!open && <p className={styles.linkBody}>Referrals are recorded only while the race is open.</p>}
      {mine?.available && (
        <dl className={styles.stats}>
          <div>
            <dt>Counted</dt>
            <dd>{mine.counted}</dd>
          </div>
          <div>
            <dt>Waiting for email</dt>
            <dd>{mine.waitingForEmail}</dd>
          </div>
          <div>
            <dt>Waiting to connect</dt>
            <dd>{mine.waitingForConnect}</dd>
          </div>
          <div>
            <dt>Your rank</dt>
            <dd>{mine.rank ? `#${mine.rank}` : "–"}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
