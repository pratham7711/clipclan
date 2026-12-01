import type { Prisma } from "@/lib/generated/prisma";

/**
 * The lookup for a public report token, for the report page and every
 * /api/share/[token] route.
 *
 * A report link lives as long as its campaign does. Deleting a campaign is a
 * soft delete (deletedAt), and the link used to outlive it: QA on clipclan.app
 * on 2026-12-01 deleted a campaign, and its /share/<token> still served the
 * whole report -- title, creators, views -- to anyone holding the address.
 * With the campaign gone the token matches nothing, so every caller takes the
 * path it already has for a revoked or mistyped link. Restoring the campaign
 * brings the link back, because the token itself is never touched.
 */
export function liveShareWhere(token: string): Prisma.ReportWhereUniqueInput {
  return { shareToken: token, campaign: { is: { deletedAt: null } } };
}
