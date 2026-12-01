"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookmarkPlus, MoreHorizontal, Trash2 } from "lucide-react";
import { MenuButton, useConfirm } from "@/components/ds";
import { SaveAsTemplateDialog } from "./templates/SaveAsTemplateDialog";
import { fetchSetupSource, type SetupSourceResponse } from "./templates/useStartFromSources";
import { CAMPAIGN_DELETE_DESCRIPTION } from "@/lib/campaigns/deleteCopy";

/**
 * The campaign header's overflow menu: "Save as template" and "Delete
 * campaign". An overflow rather than more labelled buttons: the header row
 * already carries Share Campaign and each section's own actions, and both are
 * occasional. Each item shows only to a role that may use it -- the setup read
 * answers canSave, the campaign read answers canDelete -- so a viewer sees no
 * dead control, and the menu is absent when neither applies.
 */
export function CampaignMoreMenu({
  campaignId,
  campaignTitle,
  canDelete,
}: {
  campaignId: string;
  campaignTitle: string;
  canDelete: boolean;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [source, setSource] = useState<SetupSourceResponse | null>(null);
  /* Whether the setup read has answered. Until it has, the menu stays away: a
     menu opened inside that second listed Delete alone, and Save as template
     appeared only on reopening it (measured on prod, 2026-12-01). */
  const [settled, setSettled] = useState(false);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void fetchSetupSource("campaign", campaignId)
      .then((read) => {
        if (live && read.ok) setSource(read.source);
      })
      .finally(() => {
        if (live) setSettled(true);
      });
    return () => {
      live = false;
    };
  }, [campaignId]);

  async function remove() {
    const ok = await confirm({
      verb: "delete",
      subject: campaignTitle,
      description: CAMPAIGN_DELETE_DESCRIPTION,
      confirmLabel: "Delete campaign",
    });
    if (!ok) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/campaigns/${campaignId}`, { method: "DELETE" });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error ?? `Delete failed (${res.status})`);
      }
      router.push("/campaigns");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete campaign");
      setDeleting(false);
    }
  }

  const canSave = Boolean(source?.canSave);
  if (!settled || (!canSave && !canDelete)) return null;

  return (
    <span className="cc-page-more" data-action-group="campaign-more">
      <MenuButton
        align="right"
        label="More campaign actions"
        trigger={
          <span className="cc-icon-btn" title="More actions">
            <MoreHorizontal size={18} aria-hidden="true" />
          </span>
        }
        items={[
          ...(canSave
            ? [{ label: "Save as template", icon: <BookmarkPlus size={15} />, onClick: () => setOpen(true) }]
            : []),
          ...(canDelete
            ? [{
                label: deleting ? "Deleting…" : "Delete campaign",
                icon: <Trash2 size={15} />,
                onClick: () => void remove(),
                disabled: deleting,
                danger: true,
              }]
            : []),
        ]}
      />
      {error && (
        <span role="alert" className="cc-campaign-cell-error">
          {error}
        </span>
      )}
      {open && source && (
        <SaveAsTemplateDialog
          campaignId={campaignId}
          campaignTitle={campaignTitle}
          initial={source}
          onClose={() => setOpen(false)}
        />
      )}
    </span>
  );
}
