"use client";
import { TCart } from "../types/cart.types";
import Link from "next/link";

interface ICartSummaryProps {
  items: TCart[];
  onClose?: () => void;
}

export const CartSummary: React.FC<ICartSummaryProps> = ({
  items,
  onClose,
}) => {
  const subtotal = items.reduce(
    (total, item) =>
      total + (Number(item.price.replace(/[^\d.-]/g, "")) || 0) * item.quantity,
    0,
  );
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  return (
    <div className="mt-4 border-t border-border-subtle pt-4">
      <div className="mb-4 space-y-2">
        <div className="font-body flex justify-between text-body-sm">
          <span className="text-text-secondary">Subtotal</span>
          <span className="font-medium text-text-primary">${subtotal.toFixed(2)}</span>
        </div>
        <div className="font-body flex justify-between text-body-sm">
          <span className="text-text-secondary">Tax (10%)</span>
          <span className="font-medium text-text-primary">${tax.toFixed(2)}</span>
        </div>
        <div className="font-heading flex justify-between border-t border-border-subtle pt-2 text-heading-4 font-bold text-text-primary">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>

      <Link
        href="/checkout"
        onClick={onClose}
        className="app-button mb-2 w-full"
      >
        Proceed to Checkout
      </Link>

      <button
        onClick={onClose}
        className="font-body block min-h-11 w-full rounded-control border border-border-subtle bg-surface-subtle py-3 text-center text-body-sm font-medium text-text-primary transition-colors hover:bg-border-subtle"
      >
        Continue Shopping
      </button>
    </div>
  );
};
