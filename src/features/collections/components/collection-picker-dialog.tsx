"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Folder, Plus, X } from "lucide-react";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useAddAssetToCollection } from "../hooks/use-add-asset-to-collection";
import { useArtistCollections } from "../hooks/use-artist-collections";

interface Props {
  artistId: string;
  fileId: string;
  onClose: () => void;
}

export default function CollectionPickerDialog({
  artistId,
  fileId,
  onClose,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState<
    string | null
  >(null);
  const collectionsQuery = useArtistCollections(artistId);
  const addAsset = useAddAssetToCollection();
  const collections =
    collectionsQuery.data?.pages.flatMap((page) => page.data.items) ?? [];

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [onClose]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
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
          aria-label="Add artwork to a collection"
          className="rounded-panel border-border-subtle bg-surface-raised p-card shadow-floating relative z-10 w-[min(32rem,calc(100vw-2rem))] flex-none border"
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
        >
          <header className="border-border-subtle flex items-center justify-between border-b p-5">
            <div>
              <h2 className="font-heading text-heading-4 text-text-primary font-semibold">
                Add to collection
              </h2>
              <p className="body-copy-muted mt-1">
                Choose one of your collections for this artwork.
              </p>
            </div>

            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="text-text-secondary hover:bg-surface-subtle rounded-full p-2"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="max-h-[60vh] space-y-2 overflow-y-auto p-4">
            {collectionsQuery.isLoading && (
              <p className="body-copy-muted py-8 text-center">
                Loading collections…
              </p>
            )}
            {collectionsQuery.isError && (
              <div className="py-6 text-center">
                <p className="font-display text-body-sm text-status-danger tracking-wider">
                  Could not load your collections.
                </p>
                <button
                  type="button"
                  onClick={() => void collectionsQuery.refetch()}
                  className="text-body-sm text-action-strong hover:text-action-hover mt-2 underline"
                >
                  Try again
                </button>
              </div>
            )}
            {!collectionsQuery.isLoading &&
              !collectionsQuery.isError &&
              collections.length === 0 && (
                <p className="body-copy-muted py-6 text-center">
                  You haven’t created a collection yet.
                </p>
              )}
            {collections.map((collection) => (
              <button
                key={collection.id}
                type="button"
                disabled={addAsset.isPending}
                onClick={() => {
                  setSelectedCollectionId(collection.id);
                  const toastId = toast.loading(
                    `Adding asset to collection: ${collection.title}`,
                    {
                      style: {
                        backgroundColor: "var(--status-success-surface)",
                        fontSize: "var(--font-size-toast-compact)",
                        fontFamily: "var(--font-family-body)",
                        color: "var(--status-foreground)",
                        fontWeight: "var(--weight-ui)",
                      },
                    },
                  );
                  addAsset.mutate(
                    { collectionId: collection.id, fileId },
                    {
                      onSuccess: () => {
                        toast.success("Asset added to collection", {
                          id: toastId,
                          icon: <ToastIcon />,
                          description: (
                            <ToastDescription
                              description={`Added to “${collection.title}”.`}
                            />
                          ),
                          style: {
                            backdropFilter: "-moz-initial",
                            opacity: "-moz-initial",
                            backgroundColor: "var(--status-success-surface)",
                            fontSize: "var(--font-size-toast)",
                            fontFamily: "var(--font-family-body)",
                            color: "var(--status-foreground)",
                            fontWeight: "var(--weight-display)",
                          },
                        });
                        onClose();
                      },
                      onError: (error) => {
                        toast("Could not add asset to collection", {
                          id: toastId,
                          icon: <ToastIcon />,
                          description: (
                            <ToastDescription
                              description={
                                error instanceof Error
                                  ? error.message
                                  : "Please try again."
                              }
                            />
                          ),
                          style: {
                            backdropFilter: "-moz-initial",
                            opacity: "-moz-initial",
                            backgroundColor: "var(--status-danger-surface)",
                            fontSize: "var(--font-size-toast)",
                            fontFamily: "var(--font-family-body)",
                            color: "var(--status-foreground)",
                            fontWeight: "var(--weight-display)",
                          },
                        });
                      },
                    },
                  );
                }}
                className="rounded-card border-border-subtle hover:bg-surface-subtle flex w-full items-center gap-3 border p-3 text-left transition disabled:opacity-60"
              >
                <span className="rounded-control bg-surface-subtle text-text-muted flex h-12 w-12 items-center justify-center">
                  <Folder className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-heading text-text-primary block truncate font-medium">
                    {collection.title}
                  </span>
                  <span className="font-body text-body-sm text-text-muted capitalize">
                    {collection.assetCount ?? 0} assets
                  </span>
                </span>
                <span className="font-body text-body-sm text-text-muted">
                  {selectedCollectionId === collection.id && addAsset.isPending
                    ? "Adding…"
                    : "Add"}
                </span>
              </button>
            ))}
            {collectionsQuery.hasNextPage && (
              <button
                type="button"
                disabled={collectionsQuery.isFetchingNextPage}
                onClick={() => void collectionsQuery.fetchNextPage()}
                className="font-display rounded-control text-body-sm text-text-secondary hover:bg-surface-subtle w-full py-3 tracking-wider"
              >
                {collectionsQuery.isFetchingNextPage
                  ? "Loading…"
                  : "Load more collections"}
              </button>
            )}
            {addAsset.isError && (
              <p
                role="alert"
                className="font-display text-body-sm text-status-danger text-center tracking-wider"
              >
                Could not add this artwork. It may already be in the collection.
              </p>
            )}
          </div>
          <footer className="border-border-subtle border-t p-4">
            <Link
              href="/collections/new"
              onClick={onClose}
              className="app-button-action min-h-11 w-full py-2 transition-transform hover:scale-105 active:scale-90"
            >
              <Plus className="h-4 w-4" />
              Create a collection
            </Link>
          </footer>
        </motion.section>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
