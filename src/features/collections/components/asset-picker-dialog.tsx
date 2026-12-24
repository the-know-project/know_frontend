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
    );
    try {
      await updateAsset.mutateAsync({
        fileId: asset.fileId,
        isPrivacyToggled: makePrivate,
      });
      toast.success(makePrivate ? "Artwork is private" : "Artwork is public", {
        id: toastId,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update privacy",
        { id: toastId },
      );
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
          className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-panel border border-border-subtle bg-surface-raised shadow-floating"
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
        >
          <header className="flex items-center justify-between border-b border-border-subtle p-5">
            <div>
              <h2 className="font-heading text-heading-4 font-semibold text-text-primary">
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
              className="rounded-full p-2 text-text-secondary hover:bg-surface-subtle disabled:opacity-50"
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
                <p className="font-display text-body-sm tracking-wider text-status-danger">
                  Could not load your artworks.
                </p>
                <button
                  type="button"
                  onClick={() => void assetsQuery.refetch()}
                  className="mt-2 text-body-sm text-action-strong underline hover:text-action-hover"
                >
                  Try again
                </button>
              </div>
            )}
            {!assetsQuery.isLoading &&
              !assetsQuery.isError &&
              assets.length === 0 && (
                <div className="py-12 text-center">
                  <ImagePlus className="mx-auto h-8 w-8 text-text-muted" />
                  <p className="font-display mt-3 text-body-sm tracking-wider text-text-secondary">
                    You haven’t uploaded any artworks yet.
                  </p>
                </div>
              )}
            {assets.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {assets.map((asset) => {
                  const alreadyAdded = existingIds.has(asset.fileId);
                  const selected = selectedAssetIds.includes(asset.fileId);
                  return (
                    <article
                      key={asset.fileId}
                      className={`overflow-hidden rounded-card border transition ${alreadyAdded ? "border-border-subtle opacity-80" : selected ? "border-action-surface ring-2 ring-action-surface" : "border-border-subtle"}`}
                    >
                      <button
                        type="button"
                        disabled={alreadyAdded || addAsset.isPending}
                        aria-pressed={selected || alreadyAdded}
                        onClick={() => toggleAsset(asset.fileId)}
                        className="group relative block w-full text-left disabled:cursor-not-allowed"
                      >
                        <div className="relative aspect-square bg-surface-subtle">
                          {asset.url && (
                            <Image
                              src={asset.highResUrl || asset.url}
                              alt={asset.name}
                              fill
                              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                              className="object-cover"
                            />
                          )}
                          {(selected || alreadyAdded) && (
                            <span className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-action-surface text-white">
                              <Check className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                        <span className="font-body block truncate p-2 text-body-sm font-medium text-text-primary capitalize">
                          {asset.name}
                        </span>
                      </button>
                      <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-2 py-2">
                        <span className="font-body text-caption text-text-muted">
                          {asset.isPrivacyToggled ? "Private" : "Public"}
                        </span>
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
                          className="font-body inline-flex min-h-8 items-center gap-1 rounded-control px-2 text-caption font-medium text-text-secondary transition hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {asset.isPrivacyToggled ? (
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <EyeOff
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          {asset.isPrivacyToggled
                            ? "Make public"
                            : "Make private"}
                        </button>
                      </div>
                      {alreadyAdded && (
                        <p className="font-body border-t border-border-subtle bg-surface-subtle px-2 py-1 text-center text-caption text-text-muted">
                          Already in collection
                        </p>
                      )}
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
                className="font-body mt-5 w-full rounded-control py-3 text-body-sm text-text-secondary hover:bg-surface-subtle"
              >
                {assetsQuery.isFetchingNextPage
                  ? "Loading…"
                  : "Load more artworks"}
              </button>
            )}
            {addAsset.isError && (
              <p
                role="alert"
                className="font-display mt-4 text-center text-body-sm tracking-wider text-status-danger"
              >
                One or more artworks could not be added. Try again.
              </p>
            )}
          </div>
          <footer className="flex items-center justify-between border-t border-border-subtle p-4">
            <span className="font-body text-body-sm text-text-muted">
              {selectedAssetIds.length} selected
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={addAsset.isPending}
                onClick={onClose}
                className="font-display rounded-control border border-border-subtle px-4 py-2 text-body-sm tracking-wider text-text-secondary hover:bg-surface-subtle"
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
