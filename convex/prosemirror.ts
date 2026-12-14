import { components } from "./_generated/api";
import { ProsemirrorSync } from "@convex-dev/prosemirror-sync";
import { getAuthUserId } from "@convex-dev/auth/server";
import { DataModel } from "./_generated/dataModel";
import { GenericQueryCtx, GenericMutationCtx } from "convex/server";

const prosemirrorSync = new ProsemirrorSync(components.prosemirrorSync);

async function checkPermissions(
  ctx: GenericQueryCtx<DataModel> | GenericMutationCtx<DataModel>,
  documentId: string
) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const document = await ctx.db.get(documentId as any);
  if (!document) {
    // Document doesn't exist in our database yet, but user is authenticated
    // This can happen when ProseMirror creates a document before our app does
    return;
  }

  // Type guard to ensure we have a documents table entry
  if (!("isPublic" in document) || !("createdBy" in document)) {
    throw new Error("Invalid document type");
  }

  // Check permissions
  if (!document.isPublic && document.createdBy !== userId) {
    throw new Error("Not authorized to access this document");
  }
}

export const {
  getSnapshot,
  submitSnapshot,
  latestVersion,
  getSteps,
  submitSteps,
} = prosemirrorSync.syncApi<DataModel>({
  checkRead: checkPermissions,
  checkWrite: checkPermissions,
  onSnapshot: async (ctx, id, snapshot, version) => {
    // Update the document's last modified time when content changes
    const document = await ctx.db.get(id as any);
    if (document) {
      await ctx.db.patch(id as any, {
        lastModified: Date.now(),
      });
    }
  },
});
