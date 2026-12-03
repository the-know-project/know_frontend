"use client";

import { Copy, Link2, RefreshCw, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { useCollectionPublicLink } from "../hooks/use-collection-public-link";
import { useCreateOrReplaceCollectionPublicLink } from "../hooks/use-create-or-replace-collection-public-link";
import { useDeleteCollectionPublicLink } from "../hooks/use-delete-collection-public-link";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";

interface CollectionPublicLinkDialogProps {
  collectionId: string;
  open: boolean;
  onClose: () => void;
}

async function copyToClipboard(value: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Continue with the legacy copy method when clipboard access is blocked.
    }
  }

  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.left = "-9999px";
  document.body.appendChild(input);

  let copied = false;
  try {
    input.select();
    input.setSelectionRange(0, input.value.length);
    copied = document.execCommand("copy");
  } finally {
    input.remove();
  }
  if (!copied) throw new Error("Clipboard copy failed");
}

export default function CollectionPublicLinkDialog({
  collectionId,
  open,
  onClose,
}: CollectionPublicLinkDialogProps) {
  const [mounted, setMounted] = useState(false);
  const linkQuery = useCollectionPublicLink(collectionId, open);
  const createOrReplace = useCreateOrReplaceCollectionPublicLink();
  const removeLink = useDeleteCollectionPublicLink();
  const link = linkQuery.data?.data;
  const publicUrl =
    link && typeof window !== "undefined"
      ? `${window.location.origin}/collections/shared/${link.token}`
      : "";
  const isMutating = createOrReplace.isPending || removeLink.isPending;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  const handleCreateOrReplace = () => {
    if (
      link &&
      !window.confirm(
        "Replacing this link will immediately invalidate the current URL. Continue?",
      )
    ) {
      return;
    }

    createOrReplace.mutate(
      { collectionId },
      {
        onSuccess: () =>
          toast.success(link ? "Public link replaced" : "Public link created", {
            icon: <ToastIcon />,
            description: (
              <ToastDescription
                description={
                  link
                    ? "Public link replaced successfully"
                    : "Public link created successfully"
                }
              />
            ),
            style: {
              backdropFilter: "-moz-initial",
              opacity: "-moz-initial",
              backgroundColor: " oklch(62.7% 0.194 149.214)",
              fontSize: "15px",
              font: "Space Grotesk",
              color: "#ffffff",
              fontWeight: "bolder",
            },
          }),
      },
    );
  };

  const handleRemove = () => {
    if (!window.confirm("Remove this public link? It will stop working.")) {
      return;
    }

    removeLink.mutate(
      { collectionId },
      {
        onSuccess: () =>
          toast.success("Public link removed", {
            icon: <ToastIcon />,
            description: (
              <ToastDescription description="Public link removed successfully" />
            ),
            style: {
              backdropFilter: "-moz-initial",
              opacity: "-moz-initial",
              backgroundColor: " oklch(62.7% 0.194 149.214)",
              fontSize: "15px",
              font: "Space Grotesk",
              color: "#ffffff",
              fontWeight: "bolder",
            },
          }),
      },
    );
  };

  const handleCopy = async () => {
    try {
      await copyToClipboard(publicUrl);
      toast.success("Link copied", {
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="Public link copied to clipboard" />
        ),
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: " oklch(62.7% 0.194 149.214)",
          fontSize: "15px",
          font: "Space Grotesk",
          color: "#ffffff",
          fontWeight: "bolder",
        },
      });
    } catch {
      toast.error("Copy failed", {
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="Could not copy to clipboard" />
        ),
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "oklch(62.8% 0.258 29.234)",
          fontSize: "15px",
          font: "Space Grotesk",
          color: "#ffffff",
          fontWeight: "bolder",
        },
      });
    }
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
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="collection-public-link-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="collection-public-link-title"
                  className="font-helvetica text-xl font-semibold text-neutral-900 capitalize"
                >
                  Public collection link
                </h2>
                <p className="font-grotesk mt-1 text-sm text-neutral-500">
                  Anyone with this URL can view the collection.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close public link dialog"
                className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {linkQuery.isLoading ? (
              <p className="font-bebas py-8 text-center text-sm tracking-wider text-neutral-500">
                Loading link…
              </p>
            ) : linkQuery.isError ? (
              <div className="mt-6 space-y-3">
                <p
                  role="alert"
                  className="font-bebas text-sm tracking-wider text-red-600"
                >
                  Could not load this collection’s public link.
                </p>
                <button
                  type="button"
                  onClick={() => void linkQuery.refetch()}
                  className="font-bebas inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-sm tracking-wider"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </button>
              </div>
            ) : link ? (
              <div className="mt-6 space-y-4">
                <label className="font-grotesk block text-xs font-medium tracking-wide text-neutral-600 uppercase">
                  Current URL
                  <input
                    readOnly
                    value={publicUrl}
                    aria-label="Current public collection URL"
                    className="font-grotesk mt-1 min-h-11 w-full rounded-lg border border-neutral-300 px-3 text-sm text-neutral-800"
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    disabled={isMutating}
                    className="font-bebas inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1E3A8A] px-3 text-sm tracking-wider text-white hover:bg-blue-900 disabled:opacity-50"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateOrReplace}
                    disabled={isMutating}
                    className="font-bebas inline-flex min-h-10 items-center gap-2 rounded-lg border border-neutral-300 px-3 text-sm tracking-wider text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={isMutating}
                    className="font-bebas inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm tracking-wider text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                <p className="font-grotesk text-sm text-neutral-600">
                  This collection does not have a public link yet.
                </p>
                <button
                  type="button"
                  onClick={handleCreateOrReplace}
                  disabled={isMutating}
                  className="font-bebas inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm tracking-wider text-white hover:bg-blue-900 disabled:opacity-50"
                >
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                  {createOrReplace.isPending
                    ? "Creating…"
                    : "Create public link"}
                </button>
              </div>
            )}

            {(createOrReplace.isError || removeLink.isError) && (
              <p
                role="alert"
                className="font-bebas mt-4 text-sm tracking-wider text-red-600"
              >
                Could not update this public link. Please try again.
              </p>
            )}
            {createOrReplace.isPending && link && (
              <p className="font-bebas mt-3 text-sm tracking-wider text-neutral-500">
                Replacing link…
              </p>
            )}
            {removeLink.isPending && (
              <p className="font-grotesk font-bebas mt-3 text-sm tracking-wider text-neutral-500">
                Removing link…
              </p>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
