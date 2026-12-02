/**
 * Creator sign-ups: every creator-app account across every org, newest first.
 *
 * Platform admins only, by the same guard as /platform/feedback: notFound() for
 * anyone else, so listCreatorSignups() is never reached for them.
 */
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isPlatformAdmin } from "@/lib/billing/subscription";
import { listCreatorSignups } from "@/lib/platform/signups";
import SignupsClient from "./SignupsClient";

export const dynamic = "force-dynamic";

export default async function CreatorSignupsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isPlatformAdmin(session.user.email ?? null)) notFound();
  return <SignupsClient list={await listCreatorSignups()} />;
}
