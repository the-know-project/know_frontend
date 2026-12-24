"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import {
  Check,
  Ellipsis,
  Eye,
  EyeOff,
  FolderPlus,
  MoreHorizontal,
  Pencil,
  Store,
  Trash2,
  X,
} from "lucide-react";
import ListAssetModal from "./list-asset-modal";
import { useUnlistAsset } from "../artist/hooks/use-unlist-asset";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useDeleteAsset } from "../artist/hooks/use-delete-asset";
import { useUpdateAsset } from "../artist/hooks/use-update-asset";
import { useTokenStore } from "@/src/features/auth/state/store";
import { selectUser } from "@/src/features/auth/state/selectors/token.selectors";

type FiatCurrency = "USD" | "NGN" | "EUR";

interface IProfileEditToggle {
  id: string;

  image: string;
  currency?: string;
  isListed: boolean;
  isPrivacyToggled: boolean;
  onEditPost?: () => void;
  onAddToCollection?: () => void;
}

const ProfileEditToggle: React.FC<IProfileEditToggle> = ({
  image,
  currency,
  id,
  isListed,
  isPrivacyToggled,
  onEditPost,
  onAddToCollection,
}) => {
  const { mutateAsync: unlistAsset } = useUnlistAsset();
  const { mutateAsync: deleteAsset } = useDeleteAsset();
  const { mutateAsync: updateAsset, isPending: isAssetUpdating } =
    useUpdateAsset();
  const user = useTokenStore(selectUser);
  const [editToggled, setEditToggled] = useState(false);
  const [isListModalToggled, setIsListModalToggled] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [currencyEditorOpen, setCurrencyEditorOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<FiatCurrency>(
    currency === "USD" || currency === "NGN" || currency === "EUR"
      ? currency
      : (user?.defaultCurrency ?? "NGN"),
  );
  const toggleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedCurrency(
      currency === "USD" || currency === "NGN" || currency === "EUR"
        ? currency
        : (user?.defaultCurrency ?? "NGN"),
    );
  }, [currency, user?.defaultCurrency]);

  const toggleEdit = () => {
    if (editToggled) setConfirmDelete(false);
    setEditToggled(!editToggled);
  };

  const handleUnlistAsset = async () => {
    const unListingToastId = toast.loading("Unlisting Asset", {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });

    const data = await unlistAsset(id);

    if (data.status === 200) {
      toast.success("Asset unlisted from sale successfully", {
        id: unListingToastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="Your asset has been unlisted successfully." />
        ),
        style: {
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
    } else {
      toast.error("Failed to unlist asset", {
        id: unListingToastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="There was an error unlisting your asset. Please try again." />
        ),
        style: {
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
    }
  };

  const handleListToggle = () => {
    setIsListModalToggled((prev) => !prev);
    setEditToggled(false);
  };

  const handlePrivacyToggle = async () => {
    const makePrivate = !isPrivacyToggled;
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
      await updateAsset({ fileId: id, isPrivacyToggled: makePrivate });
      toast.success(makePrivate ? "Artwork is private" : "Artwork is public", {
        id: toastId,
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

      closeMenu();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update privacy",
        { id: toastId },
      );
    }
  };

  const handleDeleteAsset = async () => {
    const deletingToastId = toast.loading("Deleting Asset", {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });

    const result = await deleteAsset({ fileId: id });

    if (result instanceof Error) {
      toast.error("Failed to delete asset", {
        id: deletingToastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="There was an error deleting your asset. Please try again." />
        ),
        style: {
          backgroundColor: "var(--status-danger-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
      return;
    }

    toast.success("Asset deleted successfully", {
      id: deletingToastId,
      icon: <ToastIcon />,
      description: (
        <ToastDescription description="Your asset has been deleted successfully." />
      ),
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });
  };

  const closeMenu = () => {
    setEditToggled(false);
    setConfirmDelete(false);
    setCurrencyEditorOpen(false);
  };

  const handleSaveCurrency = async () => {
    try {
      await updateAsset({ fileId: id, currency: selectedCurrency });
      toast.success("Listing currency updated");
      closeMenu();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update currency",
      );
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        toggleRef.current &&
        !toggleRef.current.contains(event.target as Node)
      ) {
        setEditToggled(false);
      }
    };

    if (editToggled) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [editToggled]);

  return (
    <section className="flex w-full flex-col">
      <div
        ref={toggleRef}
        className="relative"
        onKeyDown={(event) => {
          if (event.key === "Escape") closeMenu();
        }}
      >
        <button
          onClick={toggleEdit}
          type="button"
          aria-label={
            editToggled ? "Close artwork actions" : "Open artwork actions"
          }
          aria-expanded={editToggled}
          aria-controls={`artwork-actions-${id}`}
          className="group flex h-7 w-7 touch-manipulation items-center justify-center rounded-full border border-border-inverse bg-surface-inverse/85 text-text-inverse shadow-floating backdrop-blur-md transition duration-200 hover:scale-105 hover:bg-surface-inverse focus-visible:ring-2 focus-visible:ring-text-inverse focus-visible:ring-offset-2 focus-visible:ring-offset-surface-inverse focus-visible:outline-none active:scale-95"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
        <AnimatePresence>
          {editToggled && (
            <motion.div
              id={`artwork-actions-${id}`}
              aria-label="Artwork actions"
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="absolute top-12 left-0 z-40 w-60 origin-top-left overflow-hidden rounded-panel border border-border-subtle bg-surface-raised/95 p-1.5 text-text-primary shadow-floating backdrop-blur-xl"
            >
              <div className="flex items-center justify-between px-3 pt-2 pb-2">
                <div>
                  <p className="font-display text-caption tracking-[0.12em] text-text-muted uppercase">
                    Artwork actions
                  </p>
                  <p className="font-body mt-0.5 text-caption text-text-muted">
                    Manage your artwork
                  </p>
                </div>
                <span
                  className={`font-bebas rounded-full px-2 py-1 text-[10px] tracking-wider ${
                    isListed
                      ? "bg-status-success/10 text-status-success"
                      : "bg-surface-subtle text-text-muted"
                  }`}
                >
                  {isListed ? "Listed" : "Unlisted"}
                </span>
              </div>

              <div className="space-y-0.5">
                <button
                  type="button"
                  disabled={isAssetUpdating}
                  aria-pressed={isPrivacyToggled}
                  onClick={() => void handlePrivacyToggle()}
                  className="font-body flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-body-sm font-medium text-text-secondary capitalize transition-colors hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPrivacyToggled ? (
                    <Eye className="h-4 w-4 text-text-muted" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-text-muted" />
                  )}
                  <span>
                    {isAssetUpdating
                      ? "Updating privacy…"
                      : isPrivacyToggled
                        ? "Make public"
                        : "Make private"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onEditPost?.();
                    closeMenu();
                  }}
                  className="font-body flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-body-sm font-medium text-text-secondary capitalize transition-colors hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none"
                >
                  <Pencil className="h-4 w-4 text-text-muted" />
                  <span>Edit artwork</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCollection?.();
                    closeMenu();
                  }}
                  className="font-body flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-body-sm font-medium text-text-secondary capitalize transition-colors hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none"
                >
                  <FolderPlus className="h-4 w-4 text-text-muted" />
                  <span>Add to collection</span>
                </button>
                {isListed &&
                  currency !== "XLM" &&
                  (currencyEditorOpen ? (
                    <div className="space-y-2 rounded-card bg-surface-subtle p-3">
                      <label
                        htmlFor={`listing-currency-${id}`}
                        className="font-body block text-caption font-medium text-text-primary"
                      >
                        Listing currency
                      </label>
                      <select
                        id={`listing-currency-${id}`}
                        value={selectedCurrency}
                        onChange={(event) =>
                          setSelectedCurrency(
                            event.target.value as FiatCurrency,
                          )
                        }
                        className="font-body min-h-10 w-full rounded-control border border-border-subtle bg-surface-raised px-2 text-body-sm text-text-primary focus:border-action focus:outline-none"
                      >
                        <option value="USD">USD</option>
                        <option value="NGN">NGN</option>
                        <option value="EUR">EUR</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setCurrencyEditorOpen(false)}
                          className="font-display min-h-9 flex-1 rounded-control border border-border-subtle bg-surface-raised text-caption font-medium tracking-wider text-text-secondary hover:bg-surface-subtle"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isAssetUpdating}
                          onClick={() => void handleSaveCurrency()}
                          className="app-button-action min-h-9 flex-1 text-caption transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCurrencyEditorOpen(true)}
                      className="font-body flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-body-sm font-medium text-text-secondary capitalize transition-colors hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none"
                    >
                      <Store className="h-4 w-4 text-text-muted" />
                      <span>Change listing currency</span>
                    </button>
                  ))}
                <button
                  type="button"
                  onClick={async () => {
                    if (isListed) await handleUnlistAsset();
                    else handleListToggle();
                    closeMenu();
                  }}
                  className="font-body flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-body-sm font-medium text-text-secondary capitalize transition-colors hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none"
                >
                  <Store className="h-4 w-4 text-text-muted" />
                  <span>{isListed ? "Unlist from sale" : "List for sale"}</span>
                  {isListed && (
                    <Check className="ml-auto h-3.5 w-3.5 text-status-success" />
                  )}
                </button>
              </div>

              <div className="my-1.5 border-t border-border-subtle" />

              {confirmDelete ? (
                <div className="space-y-2 rounded-card bg-status-danger/10 p-3">
                  <p className="font-display text-caption font-semibold tracking-wider text-status-danger">
                    Delete this artwork?
                  </p>
                  <p className="font-body text-caption leading-4 text-status-danger">
                    This action cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="font-display flex min-h-9 flex-1 items-center justify-center gap-1 rounded-control border border-status-danger/30 bg-surface-raised text-caption font-semibold tracking-wider text-text-secondary transition-colors hover:bg-status-danger/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-status-danger"
                    >
                      <X className="h-3.5 w-3.5" /> Keep it
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void handleDeleteAsset();
                        closeMenu();
                      }}
                      className="font-display flex min-h-9 flex-1 items-center justify-center gap-1 rounded-control bg-status-danger-surface text-caption font-semibold tracking-wider text-white transition-colors hover:bg-status-danger-surface/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-status-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="font-body flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-body-sm font-medium text-status-danger transition-colors hover:bg-status-danger/10 focus-visible:bg-status-danger/10 focus-visible:outline-none"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete artwork</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {isListModalToggled && (
          <ListAssetModal
            fileId={id}
            image={image}
            isOpen={isListModalToggled}
            defaultCurrency={
              currency === "XLM"
                ? "XLM"
                : currency === "USD" || currency === "NGN" || currency === "EUR"
                  ? currency
                  : user?.defaultCurrency
            }
            onClose={handleListToggle}
          />
        )}
      </div>
    </section>
  );
};

export default ProfileEditToggle;
