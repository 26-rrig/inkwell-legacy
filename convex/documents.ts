import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const create = mutation({
  args: {
    title: v.string(),
    isPublic: v.boolean(),
    pin: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    let pinHash = undefined;
    let isLocked = false;

    if (args.pin && args.pin.trim()) {
      // Simple hash for PIN (in production, use proper bcrypt)
      pinHash = await hashPin(args.pin);
      isLocked = true;
    }

    return await ctx.db.insert("documents", {
      title: args.title,
      isPublic: args.isPublic,
      createdBy: userId,
      lastModified: Date.now(),
      pinHash,
      isLocked,
    });
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    // Get user's private documents
    const privateDocuments = await ctx.db
      .query("documents")
      .withIndex("by_creator", (q) => q.eq("createdBy", userId))
      .collect();

    // Get public documents
    const publicDocuments = await ctx.db
      .query("documents")
      .withIndex("by_public", (q) => q.eq("isPublic", true))
      .collect();

    // Combine and deduplicate
    const allDocuments = [...privateDocuments];
    for (const doc of publicDocuments) {
      if (!allDocuments.find(d => d._id === doc._id)) {
        allDocuments.push(doc);
      }
    }

    return allDocuments
      .map(doc => ({
        ...doc,
        // Don't expose PIN hash to client
        pinHash: undefined,
      }))
      .sort((a, b) => b.lastModified - a.lastModified);
  },
});

export const get = query({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const document = await ctx.db.get(args.id);
    if (!document) {
      return null;
    }

    // Check permissions
    if (!document.isPublic && document.createdBy !== userId) {
      throw new Error("Not authorized to view this document");
    }

    // Don't expose PIN hash to client
    return {
      ...document,
      pinHash: undefined,
    };
  },
});

export const verifyPin = mutation({
  args: {
    id: v.id("documents"),
    pin: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new Error("Document not found");
    }

    // Check permissions
    if (!document.isPublic && document.createdBy !== userId) {
      throw new Error("Not authorized to access this document");
    }

    if (!document.pinHash) {
      return true; // No PIN set
    }

    const isValid = await verifyPinHash(args.pin, document.pinHash);
    return isValid;
  },
});

export const updatePin = mutation({
  args: {
    id: v.id("documents"),
    currentPin: v.optional(v.string()),
    newPin: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new Error("Document not found");
    }

    if (document.createdBy !== userId) {
      throw new Error("Not authorized to edit this document");
    }

    // Verify current PIN if document is locked
    if (document.pinHash && args.currentPin) {
      const isValid = await verifyPinHash(args.currentPin, document.pinHash);
      if (!isValid) {
        throw new Error("Invalid current PIN");
      }
    }

    let pinHash = undefined;
    let isLocked = false;

    if (args.newPin && args.newPin.trim()) {
      pinHash = await hashPin(args.newPin);
      isLocked = true;
    }

    await ctx.db.patch(args.id, {
      pinHash,
      isLocked,
      lastModified: Date.now(),
    });
  },
});

export const updateTitle = mutation({
  args: {
    id: v.id("documents"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new Error("Document not found");
    }

    if (document.createdBy !== userId) {
      throw new Error("Not authorized to edit this document");
    }

    await ctx.db.patch(args.id, {
      title: args.title,
      lastModified: Date.now(),
    });
  },
});

export const updateLastModified = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const document = await ctx.db.get(args.id);
    if (!document) {
      return;
    }

    // Check permissions
    if (!document.isPublic && document.createdBy !== userId) {
      return;
    }

    await ctx.db.patch(args.id, {
      lastModified: Date.now(),
    });
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    if (!args.query.trim()) {
      return [];
    }

    const results = await ctx.db
      .query("documents")
      .withSearchIndex("search_title", (q) =>
        q.search("title", args.query)
      )
      .collect();

    // Filter by permissions and don't expose PIN hash
    return results
      .filter(doc => 
        doc.isPublic || doc.createdBy === userId
      )
      .map(doc => ({
        ...doc,
        pinHash: undefined,
      }));
  },
});

export const delete_ = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new Error("Document not found");
    }

    if (document.createdBy !== userId) {
      throw new Error("Not authorized to delete this document");
    }

    await ctx.db.delete(args.id);
  },
});

// Simple PIN hashing (in production, use proper bcrypt)
async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin + "salt_inkwell_2024");
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPinHash(pin: string, hash: string): Promise<boolean> {
  const pinHash = await hashPin(pin);
  return pinHash === hash;
}
