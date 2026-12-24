"use client";

import { useState } from "react";
import { ArtistGuard } from "@/src/features/auth/guards/OptimizedAuthGuard";

export default function EditorPage() {
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [category, setCategory] = useState<string[]>([]);
  const [thumbnail, setThumbnail] = useState<string>("/Art1.png"); // Default thumbnail

  const handleCheckbox = (cat: string) => {
    setCategory((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  return (
    <ArtistGuard>
      <div className="page-container section-spacing-compact">
        {/* Top Bar */}
        <div className="mb-8 flex items-center justify-between">
          <button className="font-body text-body-sm text-text-secondary hover:text-text-primary">
            Cancel
          </button>
          <div className="space-x-2">
            <button className="font-body min-h-10 rounded-control border border-border-subtle bg-surface-raised px-3 text-body-sm text-text-secondary hover:bg-surface-subtle">
              Save as draft
            </button>
            <button className="app-button-action py-2">Publish Now</button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 gap-section-compact lg:grid-cols-3">
          {/* Left Side (Title + Image) */}
          <div className="lg:col-span-2">
            <input
              className="font-heading mb-6 w-full border-0 border-b border-border-subtle bg-transparent pb-2 text-heading-2 font-semibold text-text-primary outline-none placeholder:text-text-muted"
              placeholder="Title of your project"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <div className="mb-6 w-full">
              <img
                src={thumbnail}
                alt="Uploaded Image"
                className="max-h-[500px] w-full rounded-card object-cover"
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Insert Block (Basic Blocks) */}
            <div>
              <h3 className="font-heading text-heading-4 mb-2 font-semibold text-text-primary">
                Insert Block
              </h3>
              <ul className="font-body space-y-2 text-body-sm text-text-secondary">
                <li>➕ Text</li>
                <li>🖼️ Image</li>
                <li>🎥 Video</li>
              </ul>
            </div>

            {/* Tags */}
            <div>
              <label className="font-body mb-1 block text-body-sm font-medium text-text-secondary">
                Tags
              </label>
              <input
                type="text"
                placeholder="Add tags..."
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="app-form-control app-form-control-compact"
              />
            </div>

            {/* Art Category */}
            <div>
              <label className="font-body mb-2 block text-body-sm font-medium text-text-secondary">
                Art Category
              </label>
              <div className="flex flex-wrap gap-3">
                {[
                  "Illustration",
                  "Drawing",
                  "Photography",
                  "Sculpture",
                  "Digital Art",
                  "Calligraphy",
                ].map((cat) => (
                  <label key={cat} className="font-body flex items-center gap-2 text-body-sm text-text-secondary">
                    <input
                      type="checkbox"
                      className="accent-action-surface"
                      checked={category.includes(cat)}
                      onChange={() => handleCheckbox(cat)}
                    />
                    {cat}
                  </label>
                ))}
              </div>
            </div>

            {/* Thumbnail */}
            <div>
              <h4 className="font-heading text-body-sm mb-2 font-medium text-text-primary">
                Thumbnail
              </h4>
              <img
                src={thumbnail}
                alt="Thumbnail"
                className="h-24 w-32 rounded-control border border-border-subtle object-cover"
              />
              <p className="font-body mt-1 text-caption text-text-muted">
                Crop/Select Thumbnail (coming soon)
              </p>
            </div>
          </div>
        </div>
      </div>
    </ArtistGuard>
  );
}
