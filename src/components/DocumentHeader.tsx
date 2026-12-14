import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface DocumentHeaderProps {
  document: {
    _id: Id<"documents">;
    title: string;
    isPublic: boolean;
    createdBy: string;
    lastModified: number;
  };
}

export function DocumentHeader({ document }: DocumentHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(document.title);
  
  const updateTitle = useMutation(api.documents.updateTitle);

  useEffect(() => {
    setTitle(document.title);
  }, [document._id, document.title]);

  const handleSave = async () => {
    const updatedTitle = title.trim();
    if (!updatedTitle || updatedTitle === document.title) {
      setIsEditing(false);
      return;
    }

    try {
      await updateTitle({
        id: document._id,
        title: updatedTitle,
      });
      setIsEditing(false);
    } catch {
      toast.error("Failed to update document title");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      void handleSave();
    } else if (e.key === "Escape") {
      setTitle(document.title);
      setIsEditing(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      {isEditing ? (
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => {
            void handleSave();
          }}
          onKeyDown={handleKeyDown}
          className="text-xl font-semibold text-gray-900 bg-transparent border-b-2 border-blue-500 outline-none"
          autoFocus
        />
      ) : (
        <h1
          onClick={() => setIsEditing(true)}
          className="text-xl font-semibold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
          title="Click to edit title"
        >
          {document.title}
        </h1>
      )}
      
      <div className="flex items-center gap-2">
        <span className={`text-xs px-2 py-1 rounded-full ${
          document.isPublic 
            ? "bg-green-100 text-green-700" 
            : "bg-gray-100 text-gray-600"
        }`}>
          {document.isPublic ? "Public" : "Private"}
        </span>
        <span className="text-sm text-gray-500">
          Last modified {new Date(document.lastModified).toLocaleString()}
        </span>
      </div>
    </div>
  );
}
