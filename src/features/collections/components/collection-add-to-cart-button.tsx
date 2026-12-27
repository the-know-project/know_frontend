"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LoaderCircle, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ROUTE_PATHS } from "@/src/features/auth/data/route.path";
import type { IRole } from "@/src/features/auth/types/auth.types";
import { useAddToCart } from "@/src/features/cart/hooks/use-add-to-cart";
import { useUpdateProfile } from "@/src/features/profile/hooks/use-update-profile";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";

interface CollectionAddToCartButtonProps {
  collectionId: string;
  ownerId: string;
  price: string | null | undefined;
  currency: string | null | undefined;
  title: string;
  imageUrl?: string | null;
  bannerUrl?: string | null;
  artistFirstName?: string | null;
  artistLastName?: string | null;
  activeRole: IRole;
  isAuthenticated: boolean;
  viewerId?: string;
}

export default function CollectionAddToCartButton({
  collectionId,
  ownerId,
  price,
  currency,
  title,
  imageUrl,
  bannerUrl,
  artistFirstName,
  artistLastName,
  activeRole,
  isAuthenticated,
  viewerId,
}: CollectionAddToCartButtonProps) {
  const router = useRouter();
  const [rolePromptOpen, setRolePromptOpen] = useState(false);
  const addCollection = useAddToCart({ enabled: isAuthenticated });
  const updateProfile = useUpdateProfile();
  const isOwner = Boolean(viewerId && viewerId === ownerId);
  const purchasable = Number.isFinite(Number(price)) && Number(price) > 0;
  const itemCurrency = currency || "USD";

  const addToCart = async () => {
    if (!isAuthenticated) {
      router.push(ROUTE_PATHS.AUTH.LOGIN);
      return;
    }
    if (isOwner || !purchasable) return;
    try {
      await addCollection.mutateAsync({
        collectionId,
        price: price!,
        quantity: 1,
        url: imageUrl || bannerUrl || "/placeholder-art.jpg",
        currency: itemCurrency,
        title,
        itemType: "collection",
        artistId: ownerId,
        artistFirstName: artistFirstName ?? undefined,
        artistLastName: artistLastName ?? undefined,
        artistProfilePicture: imageUrl,
      });
      toast.success("Collection added to cart", {
        icon: <ToastIcon />,
        description: (
          <ToastDescription
            description={`${title} has been added to your cart.`}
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
    } catch (error) {
      toast.error(
        "Could not add this collection to your cart. Please try again.",
        {
          icon: <ToastIcon />,
          description: (
            <ToastDescription
              description={
                error instanceof Error ? error.message : "Please try again."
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
        },
      );
    }
  };

  const handleAddClick = () => {
    if (!isAuthenticated) {
      router.push(ROUTE_PATHS.AUTH.LOGIN);
      return;
    }
    if (isOwner || !purchasable) return;
    if (activeRole !== "BUYER") {
      setRolePromptOpen(true);
      return;
    }
    void addToCart();
  };

  const switchToBuyerAndAdd = async () => {
    try {
      await updateProfile.mutateAsync({ role: "BUYER" });
      setRolePromptOpen(false);
      await addToCart();
    } catch {
      toast.error("Could not switch to buyer role. Please try again.");
    }
  };

  if (isOwner) return null;

  return (
    <>
      {purchasable && (
        <div className="mt-5 flex justify-start">
          <button
            type="button"
            onClick={handleAddClick}
            disabled={addCollection.isPending}
            className="app-button-action inline-flex items-center justify-center gap-2 py-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {addCollection.isPending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <div className="flex items-center gap-2">
                <p>Add to cart</p>
                <ShoppingCart className="h-5 w-5" />
              </div>
            )}
          </button>
        </div>
      )}

      <AnimatePresence>
        {rolePromptOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 px-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="collection-buyer-role-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="rounded-panel border-border-subtle bg-surface-raised shadow-floating w-full max-w-md border p-6"
            >
              <h2
                id="collection-buyer-role-title"
                className="font-heading text-heading-3 text-text-primary font-semibold"
              >
                Switch to buyer?
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-3">
                Collection purchases are available in the buyer role. Switch
                roles to add this collection to your cart.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRolePromptOpen(false)}
                  disabled={updateProfile.isPending || addCollection.isPending}
                  className="font-display rounded-control border-border-subtle text-caption text-text-secondary hover:bg-surface-subtle min-h-11 border px-4 font-semibold tracking-wider disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void switchToBuyerAndAdd()}
                  disabled={updateProfile.isPending || addCollection.isPending}
                  className="app-button-action min-h-11 px-4 disabled:opacity-50"
                >
                  {updateProfile.isPending ? "Switching…" : "Switch and add"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
