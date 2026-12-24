"use client";
import { Trash2, Plus, Minus } from "lucide-react";
import Image from "next/image";
import { TCart } from "../types/cart.types";
import { useRemoveFromCart } from "../hooks/use-remove-from-cart";
import { useUpdateQuantity } from "../hooks/use-update-quantity";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import { formatCartItemAmount } from "../utils/cart-currency.utils";

interface ICartItemProps {
  item: TCart;
}

export const CartItem: React.FC<ICartItemProps> = ({ item }) => {
  const { mutate: removeItem } = useRemoveFromCart({ enabled: true });
  const { mutate: updateQuantity } = useUpdateQuantity({ enabled: true });
  const { data: currencyRates } = useCurrencyRates();
  const common = {
    price: item.unitPrice ?? item.price.replace(/[^\d.-]/g, ""),
    quantity: item.quantity,
    url: item.url ?? "/placeholder.png",
    currency: item.currency,
    title: item.title,
    artistId: item.artistId,
    artistFirstName: item.artistFirstName,
    artistLastName: item.artistLastName,
    artistProfilePicture: item.artistProfilePicture,
    viewCount: item.viewCount,
    tags: item.tags,
  };
  const target =
    item.itemType === "collection"
      ? { collectionId: item.collectionId }
      : { fileId: item.fileId };

  const handleIncrement = () => {
    if (item.itemType === "asset") {
      updateQuantity({ fileId: item.fileId, opts: "add" });
    }
  };

  const handleDecrement = () => {
    if (item.itemType !== "asset") return;
    if (item.quantity > 1) {
      updateQuantity({ fileId: item.fileId, opts: "remove" });
    } else {
      removeItem({ ...common, ...target });
    }
  };

  const handleRemove = () => {
    removeItem({ ...common, ...target });
  };

  return (
    <div className="border-border-subtle flex gap-4 border-b py-4">
      {/* Image */}
      <div className="rounded-control bg-surface-subtle relative h-20 w-20 flex-shrink-0 overflow-hidden">
        <Image
          src={item.url || "/placeholder.png"}
          alt={item.title || "Cart item"}
          fill
          className="object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col">
        <div className="mb-2 flex justify-between">
          <h4 className="font-heading text-body text-text-primary font-semibold">
            {item.title ||
              (item.itemType === "asset"
                ? `Artwork #${item.fileId.slice(0, 8)}`
                : "Collection")}
          </h4>
          <button
            onClick={handleRemove}
            className="text-status-danger hover:text-status-danger/80 transition-colors"
            aria-label="Remove item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <p className="font-body text-body-sm text-text-muted mb-2">
          {item.itemType === "collection"
            ? "Collection · quantity 1"
            : "Artwork"}
        </p>

        <div className="mt-auto flex items-center justify-between">
          {/* Quantity Controls */}
          {item.itemType === "asset" ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDecrement}
                className="rounded-control text-text-secondary hover:bg-surface-subtle p-1 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-body text-body-sm text-text-primary w-8 text-center font-medium">
                {item.quantity}
              </span>
              <button
                onClick={handleIncrement}
                className="rounded-control text-text-secondary hover:bg-surface-subtle p-1 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <span className="text-body-sm text-text-muted">Quantity: 1</span>
          )}

          {/* Subtotal */}
          <span className="font-heading text-text-primary font-semibold">
            {formatCartItemAmount(item, "USD", true, currencyRates?.rates)}
          </span>
        </div>
      </div>
    </div>
  );
};
