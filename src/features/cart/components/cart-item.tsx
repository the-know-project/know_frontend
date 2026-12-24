"use client";
import { Trash2, Plus, Minus } from "lucide-react";
import Image from "next/image";
import { useCartActions } from "../state/cart.store";
import { TCart } from "../types/cart.types";

interface ICartItemProps {
  item: TCart;
}

export const CartItem: React.FC<ICartItemProps> = ({ item }) => {
  const { removeFromCart, incrementQuantity, decrementQuantity } =
    useCartActions();

  const handleIncrement = () => {
    incrementQuantity(item.fileId);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      decrementQuantity(item.fileId);
    } else {
      removeFromCart(item.fileId);
    }
  };

  const handleRemove = () => {
    removeFromCart(item.fileId);
  };

  const unitPrice = Number(item.price.replace(/[^\d.-]/g, "")) || 0;
  const subtotal = unitPrice * item.quantity;

  return (
    <div className="flex gap-4 border-b border-border-subtle py-4">
      {/* Image */}
      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-control bg-surface-subtle">
        <Image
          src={item.url || "/placeholder.png"}
          alt="Product"
          fill
          className="object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col">
        <div className="mb-2 flex justify-between">
          <h4 className="font-heading text-body font-semibold text-text-primary">
            Artwork #{item.fileId.slice(0, 8)}
          </h4>
          <button
            onClick={handleRemove}
            className="text-status-danger transition-colors hover:text-status-danger/80"
            aria-label="Remove item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <p className="font-body mb-2 text-body-sm text-text-muted">${unitPrice.toFixed(2)}</p>

        <div className="mt-auto flex items-center justify-between">
          {/* Quantity Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDecrement}
              className="rounded-control p-1 text-text-secondary transition-colors hover:bg-surface-subtle"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="font-body w-8 text-center text-body-sm font-medium text-text-primary">
              {item.quantity}
            </span>
            <button
              onClick={handleIncrement}
              className="rounded-control p-1 text-text-secondary transition-colors hover:bg-surface-subtle"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Subtotal */}
          <span className="font-heading font-semibold text-text-primary">
            ${subtotal.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};
