"use client";

import { BlankProfilePicture } from "@/src/constants/constants";
import { useToggleExploreContent } from "../state/explore-content.store";
import type { IExploreContent } from "@/src/shared/hooks/interface/shared.interface";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { SemanticSearchAsset } from "../types/semantic-search.types";
import type {
  ArtistSearchResult,
  CollectionSearchResult,
  ExploreSearchMode,
} from "../types/keyword-search.types";
import { useOpenArtistPortal } from "../hooks/use-open-artist-portal";
import { ImageIcon, Layers, Sparkles, Users, X } from "lucide-react";
import { useRouter } from "next/navigation";

interface SemanticSearchDialogProps {
  query: string;
  open: boolean;
  onClose: () => void;
  mode: ExploreSearchMode;
  onModeChange: (mode: ExploreSearchMode) => void;
  semanticResults: SemanticSearchAsset[];
  assetResults: SemanticSearchAsset[];
  artistResults: ArtistSearchResult[];
  collectionResults: CollectionSearchResult[];
  isLoading: boolean;
  error: Error | null;
}

const toExploreContent = (asset: SemanticSearchAsset): IExploreContent => ({
  id: asset.fileId,
  userId: asset.userId ?? "",
  creatorProfileUrl: asset.imageUrl || BlankProfilePicture,
  creatorName:
    [asset.firstName, asset.lastName].filter(Boolean).join(" ") || "Artist",
  artName: asset.fileName,
  description: asset.description,
  artWorkUrl: asset.url,
  highResUrl: asset.highResUrl || asset.url,
  extraUrls: asset.extraUrls,
  highResExtraUrls: asset.highResExtraUrls || asset.extraUrls,
  categories: asset.categories || [],
  tags: asset.tags,
  price: asset.price ?? 0,
  currency: asset.currency,
  quantity: asset.quantity,
  size: asset.size || {},
  numOfLikes: asset.numOfLikes || 0,
  numOfViews: asset.numOfViews || 0,
  numOfComments: 0,
  isListed: Boolean(asset.isListed),
  createdAt: asset.createdAt ? new Date(asset.createdAt) : new Date(),
});

const SemanticSearchDialog = ({
  query,
  open,
  onClose,
  mode,
  onModeChange,
  semanticResults,
  assetResults,
  artistResults,
  collectionResults,
  isLoading,
  error,
}: SemanticSearchDialogProps) => {
  const toggleExploreContent = useToggleExploreContent();
  const openArtistPortal = useOpenArtistPortal();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const openDetails = (asset: SemanticSearchAsset) => {
    toggleExploreContent(asset.fileId, toExploreContent(asset));
    onClose();
  };

  const openArtist = (artist: ArtistSearchResult) => {
    openArtistPortal(artist.id);
    onClose();
  };

  const openCollection = (collection: CollectionSearchResult) => {
    router.push(`/collections/${encodeURIComponent(collection.id)}`);
    onClose();
  };

  const activeAssetResults =
    mode === "semantic" ? semanticResults : assetResults;
  const modeName = {
    semantic: "Artwork",
    asset: "Asset",
    people: "People",
    collection: "Collection",
  }[mode];
  const loadingMessage = {
    semantic: "Finding artwork…",
    asset: "Searching artwork…",
    people: "Finding artists…",
    collection: "Finding collections…",
  }[mode];
  const errorMessage = {
    semantic: "Artwork search couldn’t be completed.",
    asset: "Asset search couldn’t be completed.",
    people: "Artist search couldn’t be completed.",
    collection: "Collection search couldn’t be completed.",
  }[mode];
  const emptyMessage = {
    semantic: "No artwork matched this search.",
    asset: "No artwork matched this search.",
    people: "No artists matched this search.",
    collection: "No collections matched this search.",
  }[mode];

  const searchModes = [
    { id: "semantic", label: "Semantic", Icon: Sparkles },
    { id: "asset", label: "Asset", Icon: ImageIcon },
    { id: "people", label: "People", Icon: Users },
    { id: "collection", label: "Collection", Icon: Layers },
  ] as const;

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 px-3 py-6 backdrop-blur-md sm:px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={`${mode} search results for ${query}`}
            className="max-h-[84vh] w-full max-w-4xl overflow-hidden rounded-panel border border-border-subtle bg-surface-raised shadow-floating"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <header className="border-b border-border-subtle px-5 py-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-display text-caption tracking-widest text-text-muted uppercase">
                    {modeName} search
                  </p>
                  <h2 className="font-heading text-body-lg max-w-full truncate font-semibold text-text-primary capitalize">
                    “{query}”
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-3 py-1 text-body-sm text-text-secondary hover:bg-surface-subtle"
                  aria-label="Close search results"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div
                role="group"
                aria-label="Search mode"
                className="mt-4 flex flex-wrap gap-2"
              >
                {searchModes.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={`Search ${label.toLowerCase()}`}
                    aria-pressed={mode === id}
                    onClick={() => onModeChange(id)}
                    className={`font-display inline-flex items-center gap-2 rounded-pill border px-3 py-1.5 text-body-sm tracking-wider transition-colors focus-visible:ring-2 focus-visible:ring-action focus-visible:outline-none ${
                      mode === id
                        ? "border-action-surface/25 bg-action-surface text-white shadow-sm"
                        : "border-border-subtle text-text-secondary hover:border-border-strong hover:bg-surface-subtle"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </header>
            <div className="max-h-[calc(84vh-76px)] overflow-x-hidden overflow-y-auto p-4 sm:p-5">
              {isLoading ? (
                <p
                  className="body-copy-muted py-12 text-center"
                  role="status"
                >
                  {loadingMessage}
                </p>
              ) : error ? (
                <div className="py-12 text-center">
                  <p className="font-display text-body-sm tracking-wider text-status-danger">
                    {errorMessage}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-3 text-body-sm text-action-strong underline hover:text-action-hover"
                  >
                    Close
                  </button>
                </div>
              ) : mode === "semantic" || mode === "asset" ? (
                activeAssetResults.length === 0 ? (
                  <p className="body-copy-muted py-12 text-center">
                    {emptyMessage}
                  </p>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {activeAssetResults.map((asset) => (
                      <li
                        key={asset.fileId}
                        className="min-w-0 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => openDetails(asset)}
                          className="flex w-full min-w-0 gap-3 overflow-hidden rounded-card border border-border-subtle bg-surface-raised p-2 text-left transition hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                        >
                          <img
                            src={asset.highResUrl || asset.url}
                            alt=""
                            className="h-24 w-24 shrink-0 rounded-control bg-surface-subtle object-cover"
                          />
                          <span className="min-w-0 flex-1 overflow-hidden py-1">
                            <span className="font-heading block truncate text-body-sm text-text-primary capitalize">
                              {asset.fileName}
                            </span>
                            <span className="font-body mt-1 block text-body-sm text-text-secondary uppercase">
                              {asset.formattedPrice ?? "Price unavailable"}
                            </span>
                            <span className="font-display mt-1 block max-w-full truncate text-caption tracking-wider text-text-muted">
                              {[
                                ...(asset.categories || []),
                                ...(asset.tags || []),
                              ].join(" · ") || "Artwork"}
                            </span>
                            {mode === "semantic" &&
                              asset.similarity != null && (
                                <span className="font-body mt-1 block text-caption text-text-muted uppercase">
                                  {Math.round(asset.similarity * 100)}%
                                  relevance
                                </span>
                              )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )
              ) : mode === "people" ? (
                artistResults.length === 0 ? (
                  <p className="body-copy-muted py-12 text-center">
                    {emptyMessage}
                  </p>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {artistResults.map((artist) => (
                      <li key={artist.id} className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openArtist(artist)}
                          className="flex w-full min-w-0 items-center gap-3 rounded-card border border-border-subtle bg-surface-raised p-3 text-left transition hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                        >
                          <img
                            src={artist.imageUrl || BlankProfilePicture}
                            alt=""
                            className="h-14 w-14 shrink-0 rounded-full bg-surface-subtle object-cover"
                          />
                          <span className="min-w-0">
                            <span className="font-heading block truncate text-body-sm text-text-primary">
                              {[artist.firstName, artist.lastName]
                                .filter(Boolean)
                                .join(" ") ||
                                artist.username ||
                                "Artist"}
                            </span>
                            {artist.username && (
                              <span className="font-body mt-1 block truncate text-body-sm text-text-muted">
                                @{artist.username}
                              </span>
                            )}
                            {artist.description && (
                              <span className="font-body mt-1 line-clamp-2 block text-caption text-text-secondary">
                                {artist.description}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )
              ) : collectionResults.length === 0 ? (
                <p className="body-copy-muted py-12 text-center">
                  {emptyMessage}
                </p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {collectionResults.map((collection) => (
                    <li key={collection.id} className="min-w-0 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => openCollection(collection)}
                        className="flex w-full min-w-0 gap-3 overflow-hidden rounded-card border border-border-subtle bg-surface-raised p-2 text-left transition hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                      >
                        <img
                          src={
                            collection.bannerUrl ||
                            collection.imageUrl ||
                            BlankProfilePicture
                          }
                          alt=""
                          className="h-24 w-24 shrink-0 rounded-control bg-surface-subtle object-cover"
                        />
                        <span className="min-w-0 flex-1 overflow-hidden py-1">
                          <span className="font-heading block truncate text-body-sm text-text-primary">
                            {collection.title}
                          </span>
                          <span className="font-body mt-1 block truncate text-body-sm text-text-secondary">
                            {[collection.firstName, collection.lastName]
                              .filter(Boolean)
                              .join(" ") ||
                              (collection.username
                                ? `@${collection.username}`
                                : "Collection")}
                          </span>
                          {collection.description && (
                            <span className="font-display mt-1 line-clamp-2 block text-caption tracking-wider text-text-muted">
                              {collection.description}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default SemanticSearchDialog;
