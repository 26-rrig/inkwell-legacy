import { useBlockNoteSync } from "@convex-dev/prosemirror-sync/blocknote";
import { BlockNoteView } from "@blocknote/mantine";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

interface CollaborativeEditorProps {
  documentId: Id<"documents">;
}

const EMPTY_DOC = { type: "doc", content: [] };

export function CollaborativeEditor({ documentId }: CollaborativeEditorProps) {
  const sync = useBlockNoteSync(api.prosemirror, documentId);

  if (sync.isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!sync.editor) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            Document is empty
          </h2>
          <p className="text-gray-500 mb-4">
            This document hasn't been created yet. Click below to initialize it.
          </p>
          <button
            onClick={() => {
              void sync.create(EMPTY_DOC);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Document
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="max-w-4xl mx-auto p-8 h-full">
        <BlockNoteView 
          editor={sync.editor} 
          theme="light"
          className="min-h-full"
        />
      </div>
    </div>
  );
}
