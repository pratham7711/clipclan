/* The body of the delete-campaign confirm, shared by the campaigns list row and
   the campaign page. The route soft-deletes, so the default "This can't be
   undone." would be untrue; and a deleted campaign's report link stops serving
   (lib/reports/liveShareLink), which the reader should know before confirming. */
export const CAMPAIGN_DELETE_DESCRIPTION =
  "The campaign stops appearing in lists and reports, and its share link stops working. Its posts and creators are kept, so an admin can restore it.";
