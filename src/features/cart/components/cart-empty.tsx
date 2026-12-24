"use client";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";

interface ICartEmptyProps {
  onClose?: () => void;
}

export const CartEmpty: React.FC<ICartEmptyProps> = ({ onClose }) => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-4 rounded-full bg-surface-subtle p-6">
        <ShoppingCart className="h-12 w-12 text-text-muted" />
      </div>
      <h3 className="font-heading text-heading-3 mb-2 font-semibold text-text-primary">
        Your cart is empty
      </h3>
      <p className="body-copy-muted mb-6 text-center">
        Browse our marketplace and add items to your cart
      </p>
      <Link
        href="/explore"
        onClick={onClose}
        className="app-button w-full max-w-card"
      >
        Start Shopping
      </Link>
    </div>
  );
};
