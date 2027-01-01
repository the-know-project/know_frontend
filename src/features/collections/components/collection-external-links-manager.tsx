"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, Plus, Save, Trash2, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { CollectionExternalLink } from "../types/collection.types";
import {
  getCollectionMutationErrorMessage,
  showCollectionMutationLoading,
  showCollectionMutationResult,
} from "../utils/collection-toast";
import {
  useCreateCollectionExternalLink,
  useDeleteCollectionExternalLink,
  useReorderCollectionExternalLinks,
  useUpdateCollectionExternalLink,
} from "../hooks/use-manage-collection-external-links";

interface CollectionExternalLinksManagerProps {
  collectionId: string;
  links: CollectionExternalLink[];
  open: boolean;
  onClose: () => void;
  onChanged?: () => void;
}

export default function CollectionExternalLinksManager({
  collectionId,
  links,
  open,
  onClose,
  onChanged,
}: CollectionExternalLinksManagerProps) {
  const [mounted, setMounted] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [titleDrafts, setTitleDrafts] = useState<Record<string, string>>({});
  const [thumbnailFiles, setThumbnailFiles] = useState<Record<string, File>>(
    {},
  );
  const createThumbnailInput = useRef<HTMLInputElement>(null);
  const thumbnailInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const createLink = useCreateCollectionExternalLink();
  const updateLink = useUpdateCollectionExternalLink();
  const deleteLink = useDeleteCollectionExternalLink();
  const reorderLinks = useReorderCollectionExternalLinks();
  const isMutating =
    createLink.isPending ||
    updateLink.isPending ||
    deleteLink.isPending ||
    reorderLinks.isPending;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setTitleDrafts(
      Object.fromEntries(links.map((link) => [link.id, link.title])),
    );
  }, [links]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const toastId = showCollectionMutationLoading("Adding external link");
    createLink.mutate(
      {
        collectionId,
        title: title.trim(),
        url: url.trim(),
        thumbnail,
      },
      {
        onSuccess: () => {
          setTitle("");
          setUrl("");
          setThumbnail(null);
          if (createThumbnailInput.current) {
            createThumbnailInput.current.value = "";
          }
          onChanged?.();
          showCollectionMutationResult(
            toastId,
            "success",
            "External link added",
            `“${title.trim()}” was added to the collection.`,
          );
        },
        onError: (error) => {
          showCollectionMutationResult(
            toastId,
            "error",
            "Could not add external link",
            getCollectionMutationErrorMessage(error),
          );
        },
      },
    );
  };

  const handleUpdate = (link: CollectionExternalLink) => {
    const nextTitle = titleDrafts[link.id] ?? link.title;
    const nextThumbnail = thumbnailFiles[link.id];
    if (nextTitle === link.title && !nextThumbnail) return;

    const toastId = showCollectionMutationLoading("Saving external link");
    updateLink.mutate(
      {
        collectionId,
        linkId: link.id,
        ...(nextTitle !== link.title ? { title: nextTitle.trim() } : {}),
        ...(nextThumbnail ? { thumbnail: nextThumbnail } : {}),
      },
      {
        onSuccess: () => {
          setThumbnailFiles((files) => {
            const nextFiles = { ...files };
            delete nextFiles[link.id];
            return nextFiles;
          });
          if (thumbnailInputs.current[link.id]) {
            thumbnailInputs.current[link.id]!.value = "";
          }
          onChanged?.();
          showCollectionMutationResult(
            toastId,
            "success",
            "External link saved",
            `Changes to “${nextTitle.trim()}” were saved.`,
          );
        },
        onError: (error) => {
          showCollectionMutationResult(
            toastId,
            "error",
            "Could not save external link",
            getCollectionMutationErrorMessage(error),
          );
        },
      },
    );
  };

  const handleRemoveThumbnail = (link: CollectionExternalLink) => {
    const toastId = showCollectionMutationLoading("Removing link thumbnail");
    updateLink.mutate(
      {
        collectionId,
        linkId: link.id,
        removeThumbnail: true,
      },
      {
        onSuccess: () => {
          setThumbnailFiles((files) => {
            const nextFiles = { ...files };
            delete nextFiles[link.id];
            return nextFiles;
          });
          if (thumbnailInputs.current[link.id]) {
            thumbnailInputs.current[link.id]!.value = "";
          }
          onChanged?.();
          showCollectionMutationResult(
            toastId,
            "success",
            "Link thumbnail removed",
            `“${link.title}” will use its platform icon.`,
          );
        },
        onError: (error) => {
          showCollectionMutationResult(
            toastId,
            "error",
            "Could not remove link thumbnail",
            getCollectionMutationErrorMessage(error),
          );
        },
      },
    );
  };

  const handleDelete = (link: CollectionExternalLink) => {
    if (!window.confirm(`Delete “${link.title}”?`)) return;
    const toastId = showCollectionMutationLoading("Deleting external link");
    deleteLink.mutate(
      { collectionId, linkId: link.id },
      {
        onSuccess: () => {
          onChanged?.();
          showCollectionMutationResult(
            toastId,
            "success",
            "External link deleted",
            `“${link.title}” was removed from the collection.`,
          );
        },
        onError: (error) => {
          showCollectionMutationResult(
            toastId,
            "error",
            "Could not delete external link",
            getCollectionMutationErrorMessage(error),
          );
        },
      },
    );
  };

  const moveLink = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= links.length) return;
    const linkIds = links.map((link) => link.id);
    [linkIds[index], linkIds[nextIndex]] = [linkIds[nextIndex], linkIds[index]];
    const toastId = showCollectionMutationLoading("Saving external link order");
    reorderLinks.mutate(
      { collectionId, linkIds },
      {
        onSuccess: () => {
          onChanged?.();
          showCollectionMutationResult(
            toastId,
            "success",
            "External link order saved",
            "Your collection links were reordered.",
          );
        },
        onError: (error) => {
          showCollectionMutationResult(
            toastId,
            "error",
            "Could not reorder external links",
            getCollectionMutationErrorMessage(error),
          );
        },
      },
    );
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isMutating) onClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="collection-external-links-title"
            className="rounded-panel border-border-subtle bg-surface-raised p-card shadow-floating relative z-10 max-h-[90vh] w-[min(42rem,calc(100vw-2rem))] overflow-y-auto border"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="collection-external-links-title"
                  className="font-heading text-heading-4 text-text-primary font-semibold"
                >
                  Manage external links
                </h2>
                <p className="body-copy-muted mt-1">
                  Add links and choose the order they appear on your collection.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isMutating}
                aria-label="Close external links manager"
                className="text-text-secondary hover:bg-surface-subtle rounded-full p-2 disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              className="border-border-subtle bg-surface-subtle mt-6 space-y-3 rounded-xl border p-4"
              onSubmit={handleCreate}
            >
              <h3 className="font-heading text-body-lg text-text-primary font-semibold">
                Add a link
              </h3>
              <label className="font-body text-body-sm text-text-secondary block">
                Title
                <input
                  required
                  maxLength={255}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="app-form-control mt-1"
                  placeholder="My Instagram"
                />
              </label>
              <label className="font-body text-body-sm text-text-secondary block">
                URL
                <input
                  required
                  type="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  className="app-form-control mt-1"
                  placeholder="https://…"
                />
              </label>
              <div>
                <label className="font-body text-body-sm text-text-secondary block">
                  Optional thumbnail
                  <input
                    ref={createThumbnailInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) =>
                      setThumbnail(event.target.files?.[0] ?? null)
                    }
                    className="app-form-control mt-1"
                  />
                </label>
                <p className="font-body text-caption text-text-muted mt-1">
                  Use a JPG, PNG, WebP, or GIF image up to 5 MB.
                </p>
              </div>
              <button
                type="submit"
                disabled={isMutating || !title.trim() || !url.trim()}
                className="app-button-action inline-flex min-h-10 items-center gap-2 px-4 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {createLink.isPending ? "Adding…" : "Add link"}
              </button>
              {createLink.isError && (
                <p role="alert" className="text-status-danger text-body-sm">
                  Could not add this link. Check the URL and image, then try
                  again.
                </p>
              )}
            </form>

            <section className="mt-6" aria-labelledby="managed-links-title">
              <h3
                id="managed-links-title"
                className="font-heading text-body-lg text-text-primary font-semibold"
              >
                Your links
              </h3>
              {links.length === 0 ? (
                <p className="body-copy-muted mt-3">
                  No external links yet. Add one above to get started.
                </p>
              ) : (
                <ol className="mt-3 space-y-3">
                  {links.map((link, index) => {
                    const selectedThumbnail = thumbnailFiles[link.id];
                    const titleDraft = titleDrafts[link.id] ?? link.title;
                    const inputKey = selectedThumbnail
                      ? `${link.id}-${selectedThumbnail.name}-${selectedThumbnail.lastModified}`
                      : link.id;
                    return (
                      <li
                        key={link.id}
                        className="border-border-subtle bg-surface-raised rounded-xl border p-3"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                          <div className="min-w-0 flex-1 space-y-2">
                            <label className="font-body text-caption text-text-muted block">
                              Title
                              <input
                                maxLength={255}
                                value={titleDraft}
                                onChange={(event) =>
                                  setTitleDrafts((drafts) => ({
                                    ...drafts,
                                    [link.id]: event.target.value,
                                  }))
                                }
                                className="app-form-control mt-1"
                              />
                            </label>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-body text-caption text-action-surface block truncate underline"
                            >
                              {link.url}
                            </a>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                key={inputKey}
                                ref={(element) => {
                                  thumbnailInputs.current[link.id] = element;
                                }}
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                aria-label={`Upload thumbnail for ${link.title}`}
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  setThumbnailFiles((files) => {
                                    const nextFiles = { ...files };
                                    if (file) nextFiles[link.id] = file;
                                    else delete nextFiles[link.id];
                                    return nextFiles;
                                  });
                                }}
                                className="sr-only"
                              />
                              <button
                                type="button"
                                disabled={isMutating}
                                onClick={() =>
                                  thumbnailInputs.current[link.id]?.click()
                                }
                                className="font-body text-caption text-text-secondary hover:bg-surface-subtle rounded-md border px-2 py-1 disabled:opacity-50"
                              >
                                {selectedThumbnail
                                  ? selectedThumbnail.name
                                  : link.thumbnailUrl
                                    ? "Replace thumbnail"
                                    : "Add thumbnail"}
                              </button>
                              {link.thumbnailUrl && !selectedThumbnail && (
                                <button
                                  type="button"
                                  disabled={isMutating}
                                  onClick={() => handleRemoveThumbnail(link)}
                                  className="font-body text-caption text-status-danger rounded-md px-2 py-1 disabled:opacity-50"
                                >
                                  Remove thumbnail
                                </button>
                              )}
                              {(titleDraft !== link.title ||
                                selectedThumbnail) && (
                                <button
                                  type="button"
                                  disabled={isMutating || !titleDraft.trim()}
                                  onClick={() => handleUpdate(link)}
                                  className="font-body text-caption text-action-surface inline-flex items-center gap-1 rounded-md px-2 py-1 disabled:opacity-50"
                                >
                                  <Save
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  {updateLink.isPending ? "Saving…" : "Save"}
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1 sm:flex-col">
                            <button
                              type="button"
                              disabled={isMutating || index === 0}
                              onClick={() => moveLink(index, -1)}
                              aria-label={`Move ${link.title} up`}
                              className="text-text-secondary hover:bg-surface-subtle rounded-md p-2 disabled:opacity-30"
                            >
                              <ChevronUp
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              type="button"
                              disabled={
                                isMutating || index === links.length - 1
                              }
                              onClick={() => moveLink(index, 1)}
                              aria-label={`Move ${link.title} down`}
                              className="text-text-secondary hover:bg-surface-subtle rounded-md p-2 disabled:opacity-30"
                            >
                              <ChevronDown
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => handleDelete(link)}
                              aria-label={`Delete ${link.title}`}
                              className="text-status-danger hover:bg-status-danger/10 rounded-md p-2 disabled:opacity-30"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
              {updateLink.isError && (
                <p
                  role="alert"
                  className="text-status-danger text-caption mt-2"
                >
                  Could not update the link. Please try again.
                </p>
              )}
              {deleteLink.isError && (
                <p
                  role="alert"
                  className="text-status-danger text-caption mt-2"
                >
                  Could not delete the link. Please try again.
                </p>
              )}
              {reorderLinks.isError && (
                <p
                  role="alert"
                  className="text-status-danger text-caption mt-2"
                >
                  Could not save the new link order. Please try again.
                </p>
              )}
            </section>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
