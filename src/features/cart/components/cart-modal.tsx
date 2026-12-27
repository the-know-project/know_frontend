"use client";

import ReactDOM from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { IconShoppingCart, IconTrash, IconX } from "@tabler/icons-react";
import { useFetchUserCart } from "../hooks/use-fetch-user-cart";
import { useClearCart } from "../hooks/use-clear-cart";
import Spinner from "@/src/shared/components/spinner";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useRemoveFromCart } from "../hooks/use-remove-from-cart";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import {
  formatCartItemAmount,
  formatCartTotal,
} from "../utils/cart-currency.utils";
import { TCart } from "../types/cart.types";

export interface ICartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartModal: React.FC<ICartModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { data: cartOrdersData, isLoading: cartLoading } = useFetchUserCart();
  const { mutateAsync: clearCart, isPending: isClearing } = useClearCart();
  const { mutateAsync: removeItem, isPending: isRemoving } = useRemoveFromCart({
    enabled: true,
  });
  const { data: currencyRates } = useCurrencyRates();

  if (!isOpen) return null;

  const cartItems = cartOrdersData?.data || [];
  const cartTotal = formatCartTotal(
    cartOrdersData?.meta,
    "USD",
    currencyRates?.rates,
  );

  const handleRemoveItem = async (item: TCart) => {
    const common = {
      price: item.unitPrice ?? item.price.replace(/[^\d.-]/g, ""),
      quantity: item.quantity,
      url: item.url ?? "/placeholder-art.jpg",
      currency: item.currency,
      title: item.title,
      artistId: item.artistId,
      artistFirstName: item.artistFirstName,
      artistLastName: item.artistLastName,
      artistProfilePicture: item.artistProfilePicture,
      viewCount: item.viewCount,
      tags: item.tags,
    };

    try {
      if (item.itemType === "collection") {
        await removeItem({ ...common, collectionId: item.collectionId });
      } else {
        await removeItem({ ...common, fileId: item.fileId });
      }
    } catch {
      toast.error("Failed to remove item", {
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="Could not remove this item. Please try again." />
        ),
      });
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      toast.success("Cart cleared successfully", {
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="All items removed from your cart." />
        ),
        style: {
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
    } catch (error) {
      toast.error("Failed to clear cart", {
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="Could not clear your cart. Please try again." />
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

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              delay: 0.05,
              ease: "easeInOut",
              duration: 0.09,
            }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="rounded-panel border-border-subtle bg-surface-raised p-card shadow-floating relative z-10 w-[min(32rem,calc(100vw-2rem))] flex-none border"
          >
            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-heading-3 text-text-primary flex items-center gap-2 font-semibold tracking-wider">
                {/*<IconShoppingCart className="text-action-surface h-8 w-8" />*/}
                Your Cart
              </h2>
              <button
                onClick={onClose}
                className="text-text-muted hover:text-text-primary transition-colors"
              >
                <IconX className="h-5 w-5" />
              </button>
            </div>

            {/* Cart Items List */}
            {cartLoading ? (
              <div className="flex h-40 items-center justify-center">
                <Spinner />
              </div>
            ) : cartItems.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center text-center">
                <p className="font-body text-body-sm text-text-muted font-medium capitalize">
                  Your cart is empty
                </p>
                <button
                  onClick={onClose}
                  className="font-display text-caption text-action-strong hover:text-action-hover mt-4 font-semibold uppercase hover:underline"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Scrollable list */}
                <div className="font-body flex max-h-60 flex-col gap-3 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="border-border-subtle flex items-center gap-3 border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div className="rounded-control bg-surface-subtle relative h-12 w-12 flex-shrink-0 overflow-hidden">
                        <Image
                          src={item.url || "/placeholder-art.jpg"}
                          alt={item.title || "Artwork"}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-heading text-body-sm text-text-primary truncate font-semibold">
                          {item.title || "Untitled"}
                        </h4>
                        <p className="text-caption text-text-muted">
                          {item.itemType === "collection"
                            ? "Collection · quantity 1"
                            : `Qty: ${item.quantity}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-right">
                        <span className="text-body-sm text-text-primary font-bold">
                          {formatCartItemAmount(
                            item,
                            "USD",
                            true,
                            currencyRates?.rates,
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item)}
                          disabled={isRemoving}
                          aria-label={`Remove ${item.title} from cart`}
                          className="text-status-danger hover:text-status-danger/80 transition-colors disabled:opacity-50"
                        >
                          <IconTrash className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtotal */}
                <div className="font-body border-border-subtle flex items-center justify-between border-t pt-4">
                  <span className="text-body-sm text-text-secondary font-semibold">
                    Total:
                  </span>
                  <span className="font-heading text-heading-4 text-text-primary font-bold">
                    {cartTotal}
                  </span>
                </div>

                {/* Actions */}
                <div className="mt-2 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      onClose();
                      router.push("/checkout");
                    }}
                    // leave this disabled till payment is resolved
                    disabled={true}
                    className="app-button-action w-full py-2 uppercase"
                  >
                    Checkout
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleClearCart}
                      disabled={isClearing}
                      className="font-display rounded-control border-status-danger/30 bg-status-danger/10 text-caption text-status-danger hover:bg-status-danger/20 flex items-center justify-center gap-1 border py-2 text-center font-semibold tracking-wider uppercase transition-colors"
                    >
                      <IconTrash className="h-4 w-4" />
                      Clear Cart
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        router.push("/buyer-profile");
                      }}
                      className="font-display rounded-control border-border-subtle bg-surface-subtle text-caption text-text-secondary hover:bg-border-subtle border py-2 text-center font-semibold tracking-wider uppercase transition-colors"
                    >
                      View Cart
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default CartModal;
