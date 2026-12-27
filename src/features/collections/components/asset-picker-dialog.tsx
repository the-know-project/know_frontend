"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Eye, EyeOff, ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useAddAssetToCollection } from "../hooks/use-add-asset-to-collection";
import { useArtistAssets } from "../hooks/use-artist-assets";
import { useUpdateAsset } from "@/src/features/profile/artist/hooks/use-update-asset";

interface Props {
  artistId: string;
  collectionId: string;
  existingAssetIds: string[];
  onClose: () => void;
}

export default function AssetPickerDialog({
  artistId,
  collectionId,
  existingAssetIds,
  onClose,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const assetsQuery = useArtistAssets(artistId);
  const addAsset = useAddAssetToCollection();
  const updateAsset = useUpdateAsset();
  const assets =
    assetsQuery.data?.pages.flatMap((page) => page.data.items) ?? [];
  const existingIds = new Set(existingAssetIds);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !addAsset.isPending) onClose();
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [addAsset.isPending, onClose]);

  const toggleAsset = (fileId: string) => {
    setSelectedAssetIds((selected) =>
      selected.includes(fileId)
        ? selected.filter((id) => id !== fileId)
        : [...selected, fileId],
    );
  };

  const togglePrivacy = async (asset: (typeof assets)[number]) => {
    const makePrivate = !asset.isPrivacyToggled;
    const toastId = toast.loading(
      makePrivate ? "Making artwork private" : "Making artwork public",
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
    try {
      await updateAsset.mutateAsync({
        fileId: asset.fileId,
        isPrivacyToggled: makePrivate,
      });
      toast.success(makePrivate ? "Artwork is private" : "Artwork is public", {
        id: toastId,
        icon: <ToastIcon />,
        style: {
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
    } catch (error) {
      toast.error("Could not update artwork privacy", {
        id: toastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription
            description={
              error instanceof Error ? error.message : "Please try again."
            }
          />
        ),
        style: {
          backgroundColor: "var(--status-danger-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
    }
  };

  const handleAddSelected = async () => {
    const assetsToAdd = selectedAssetIds.filter(
      (fileId) => !existingIds.has(fileId),
    );
    if (!assetsToAdd.length) {
      onClose();
      return;
    }

    const toastId = toast.loading("Adding selected assets to collection", {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });
    let addedCount = 0;

    try {
      for (const fileId of assetsToAdd) {
        await addAsset.mutateAsync({ collectionId, fileId });
        addedCount++;
      }
      toast.success("Assets added to collection", {
        id: toastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription
            description={`${addedCount} ${addedCount === 1 ? "asset" : "assets"} added to your collection.`}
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
    } catch (error) {
      toast("Could not add assets to collection", {
        id: toastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription
            description={`${addedCount ? `${addedCount} ${addedCount === 1 ? "asset was" : "assets were"} added before another asset failed. ` : ""}${error instanceof Error ? error.message : "Please try again."}`}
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
      // React Query's mutation state renders the failure message below.
    }
  };

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[140] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !addAsset.isPending)
            onClose();
        }}
      >
        <motion.section
          role="dialog"
          aria-modal="true"
          aria-label="Choose assets to add to this collection"
          className="rounded-panel border-border-subtle bg-surface-raised p-card shadow-floating relative z-10 w-[min(44rem,calc(100vw-2rem))] flex-none border"
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
        >
          <header className="border-border-subtle flex items-center justify-between border-b p-5">
            <div>
              <h2 className="font-heading text-heading-4 text-text-primary font-semibold">
                Add assets
              </h2>
              <p className="body-copy-muted mt-1">
                Select the artworks you want in this collection.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              disabled={addAsset.isPending}
              onClick={onClose}
              className="text-text-secondary hover:bg-surface-subtle rounded-full p-2 disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {assetsQuery.isLoading && (
              <p className="body-copy-muted py-12 text-center">
                Loading your artworks…
              </p>
            )}
            {assetsQuery.isError && (
              <div className="py-10 text-center">
                <p className="font-display text-body-sm text-status-danger tracking-wider">
                  Could not load your artworks.
                </p>
                <button
                  type="button"
                  onClick={() => void assetsQuery.refetch()}
                  className="text-body-sm text-action-strong hover:text-action-hover mt-2 underline"
                >
                  Try again
                </button>
              </div>
            )}
            {!assetsQuery.isLoading &&
              !assetsQuery.isError &&
              assets.length === 0 && (
                <div className="py-12 text-center">
                  <ImagePlus className="text-text-muted mx-auto h-8 w-8" />
                  <p className="font-display text-body-sm text-text-secondary mt-3 tracking-wider">
                    You haven’t uploaded any artworks yet.
                  </p>
                </div>
              )}
            {assets.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {assets.map((asset) => {
                  const alreadyAdded = existingIds.has(asset.fileId);
                  const selected = selectedAssetIds.includes(asset.fileId);
                  return (
                    <article
                      key={asset.fileId}
                      className={`rounded-card relative min-w-0 overflow-hidden transition ${alreadyAdded ? "opacity-80" : selected ? "ring-action-surface ring-2" : ""}`}
                    >
                      <button
                        type="button"
                        disabled={alreadyAdded || addAsset.isPending}
                        aria-pressed={selected || alreadyAdded}
                        onClick={() => toggleAsset(asset.fileId)}
                        className="group relative block w-full text-left disabled:cursor-not-allowed"
                      >
                        <div className="artwork-oak-frame relative w-full shadow-none">
                          <div className="artwork-oak-mat relative aspect-[4/3] w-full overflow-hidden">
                            {asset.url && (
                              <Image
                                src={asset.highResUrl || asset.url}
                                alt={asset.name}
                                fill
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                className="object-contain transition-transform duration-300 select-none"
                              />
                            )}
                          </div>
                          {(selected || alreadyAdded) && (
                            <span className="bg-action-surface absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full text-white">
                              <Check className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                      </button>
                      <div className="flex min-w-0 items-center gap-2 px-2 py-1.5">
                        <button
                          type="button"
                          disabled={alreadyAdded || addAsset.isPending}
                          aria-pressed={selected || alreadyAdded}
                          onClick={() => toggleAsset(asset.fileId)}
                          className="font-heading text-heading-sm text-text-primary min-w-0 flex-1 truncate py-1 text-left font-medium capitalize disabled:cursor-not-allowed"
                        >
                          {asset.name}
                        </button>
                        <button
                          type="button"
                          disabled={updateAsset.isPending}
                          aria-pressed={Boolean(asset.isPrivacyToggled)}
                          aria-label={
                            asset.isPrivacyToggled
                              ? `Make ${asset.name} public`
                              : `Make ${asset.name} private`
                          }
                          onClick={() => void togglePrivacy(asset)}
                          className="font-body text-caption text-text-secondary border-border-subtle hover:bg-surface-subtle inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {asset.isPrivacyToggled ? (
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <EyeOff
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            {assetsQuery.hasNextPage && (
              <button
                type="button"
                disabled={assetsQuery.isFetchingNextPage || addAsset.isPending}
                onClick={() => void assetsQuery.fetchNextPage()}
                className="font-body rounded-control text-body-sm text-text-secondary hover:bg-surface-subtle mt-5 w-full py-3"
              >
                {assetsQuery.isFetchingNextPage
                  ? "Loading…"
                  : "Load more artworks"}
              </button>
            )}
            {addAsset.isError && (
              <p
                role="alert"
                className="font-display text-body-sm text-status-danger mt-4 text-center tracking-wider"
              >
                One or more artworks could not be added. Try again.
              </p>
            )}
          </div>
          <footer className="border-border-subtle flex items-center justify-between border-t p-4">
            <span className="font-body text-body-sm text-text-muted">
              {selectedAssetIds.length} selected
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={addAsset.isPending}
                onClick={onClose}
                className="font-display rounded-control border-border-subtle text-body-sm text-text-secondary hover:bg-surface-subtle border px-4 py-2 tracking-wider"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedAssetIds.length || addAsset.isPending}
                onClick={() => void handleAddSelected()}
                className="app-button-action py-2 disabled:opacity-50"
              >
                {addAsset.isPending ? "Adding…" : "Add selected"}
              </button>
            </div>
          </footer>
        </motion.section>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
