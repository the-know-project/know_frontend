"use client";
import { TCart } from "../types/cart.types";
import Link from "next/link";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import {
  formatCartItemsSubtotal,
  formatCartTotal,
} from "../utils/cart-currency.utils";
import type { TCartMeta } from "../dto/cart.dto";

interface ICartSummaryProps {
  items: TCart[];
  meta?: TCartMeta | null;
  onClose?: () => void;
}

export const CartSummary: React.FC<ICartSummaryProps> = ({
  items,
  meta,
  onClose,
}) => {
  const { data: currencyRates } = useCurrencyRates();
  const subtotal = formatCartItemsSubtotal(
    items,
    "USD",
    currencyRates?.rates,
  );
  const total =
    (meta && formatCartTotal(meta, "USD", currencyRates?.rates)) || subtotal;

  return (
    <div className="mt-4 border-t border-border-subtle pt-4">
      <div className="mb-4 space-y-2">
        <div className="font-body flex justify-between text-body-sm">
          <span className="text-text-secondary">Subtotal</span>
          <span className="font-medium text-text-primary">{subtotal}</span>
        </div>
        <div className="font-heading flex justify-between border-t border-border-subtle pt-2 text-heading-4 font-bold text-text-primary">
          <span>Total</span>
          <span>{total}</span>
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
