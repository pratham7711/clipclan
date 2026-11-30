/**
 * Keeps the rows that belong to a roster creator.
 *
 * A connection a creator made before any agency rostered them has no Creator
 * and so no org. Everything that reads on an org's behalf (grants, audience
 * readings, the refresh cron, Page posts) has nothing to do with it until an
 * agency adds that creator, so those readers skip it here.
 */
export type Rostered<T extends { creator: unknown }> = T & { creator: NonNullable<T["creator"]> } & (T extends {
  creatorId: unknown;
}
  ? { creatorId: string }
  : unknown);

export function withRosterCreator<T extends { creator: unknown; creatorId?: string | null }>(
  rows: T[],
): Rostered<T>[] {
  return rows.filter(
    (r): r is Rostered<T> => r.creator != null && (r.creatorId === undefined || r.creatorId !== null),
  );
}
