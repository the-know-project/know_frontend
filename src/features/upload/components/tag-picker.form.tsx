"use client";

import { useState } from "react";
import { useUploadContext } from "../context/upload-context";
import { Input } from "@/src/shared/ui/input";
import { IconX } from "@tabler/icons-react";
import { Tag } from "lucide-react";

interface TagPickerFormProps {
  onSaveDraft?: (tags: string[]) => void;
}

const TagPickerForm: React.FC<TagPickerFormProps> = ({ onSaveDraft }) => {
  const { uploadData, updateTags } = useUploadContext();
  const [inputValue, setInputValue] = useState("");
  const [animatingTag, setAnimatingTag] = useState<string | null>(null);

  const handleAddTag = (tag: string) => {
    if (tag.trim() && !uploadData.tags.includes(tag.trim())) {
      const trimmedTag = tag.trim();
      const newTags = [...uploadData.tags, trimmedTag];
      updateTags(newTags);

      // Trigger animation
      setAnimatingTag(trimmedTag);
      setTimeout(() => setAnimatingTag(null), 600);

      if (onSaveDraft) {
        onSaveDraft(newTags);
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = uploadData.tags.filter((tag) => tag !== tagToRemove);
    updateTags(newTags);
    if (onSaveDraft) {
      onSaveDraft(newTags);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    handleAddTag(inputValue);
    setInputValue("");
  };

  return (
    <section className="editor_container">
      <div className="space-y-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="text"
            aria-label="Add a tag"
            placeholder="Type a keyword"
            className="placeholder:font-body font-body min-h-11 min-w-0 flex-1 rounded-control border-border-subtle bg-surface-raised text-body-sm text-text-primary placeholder:text-text-muted focus-visible:border-action focus-visible:ring-2 focus-visible:ring-action/20"
            value={inputValue}
            onChange={handleInputChange}
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="font-display min-h-11 rounded-control bg-action-surface px-4 text-body-sm tracking-wider text-white transition hover:scale-105 hover:bg-action-surface-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add
          </button>
        </form>

        {/* Display Tags */}
        {uploadData.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {uploadData.tags.map((tag, index) => (
              <div
                key={index}
                className={`font-display flex min-h-9 transform items-center gap-2 rounded-pill border border-border-subtle bg-surface-subtle px-3 py-1 text-body-sm font-medium tracking-wider text-text-secondary capitalize transition-all duration-500 ${
                  animatingTag === tag
                    ? "scale-110 animate-pulse shadow-lg"
                    : "scale-100 hover:scale-105"
                } `}
              >
                <span className="inline-flex items-center gap-1">
                  <Tag
                    className="h-4 w-4 text-text-secondary"
                    aria-hidden="true"
                  />
                  {tag}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  aria-label={`Remove ${tag} tag`}
                  className="rounded-full p-1 text-text-muted transition-colors hover:bg-border-subtle hover:text-text-primary"
                >
                  <IconX className="h-4 w-4 text-text-secondary" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tag Count */}
        <div className="font-display text-caption text-text-primary">
          {uploadData.tags.length} tag{uploadData.tags.length !== 1 ? "s" : ""}{" "}
          added
        </div>
      </div>
    </section>
  );
};

export default TagPickerForm;
