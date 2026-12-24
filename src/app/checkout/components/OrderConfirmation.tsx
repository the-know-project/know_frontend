"use client";
import Image from "next/image";
import { Button } from "@/src/shared/ui/button";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useFetchUserCart } from "@/src/features/cart/hooks/use-fetch-user-cart";
import { useUpdateQuantity } from "@/src/features/cart/hooks/use-update-quantity";
import { useCartActions } from "@/src/features/cart/state/cart.store";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import Link from "next/link";
import { useCreateOrder } from "@/src/features/orders/hooks/use-create-order";
import { IOrderItems } from "@/src/features/orders/types/orders.types";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import {
  formatCartItemAmount,
  formatCartMetaAmount,
  formatCartTotal,
} from "@/src/features/cart/utils/cart-currency.utils";

export function OrderConfirmation() {
  const router = useRouter();
  const { data: cartOrdersData, isLoading: cartLoading } = useFetchUserCart();
  const { mutateAsync: createOrder } = useCreateOrder();
  const { data: currencyRates } = useCurrencyRates();
  const { mutate: updateQuantity } = useUpdateQuantity({
    enabled: true,
  });
  const { getItemProps } = useCartActions();
  const quantityUpdateTimeouts = useRef(
    new Map<string, ReturnType<typeof setTimeout>>(),
  );

  const handleQuantityUpdate = (ctx: {
    fileId: string;
    opts: "add" | "remove";
  }) => {
    if (ctx.opts === "remove" && getItemProps(ctx.fileId).quantity <= 1) {
      return;
    }

    const existingTimeout = quantityUpdateTimeouts.current.get(ctx.fileId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    const timeout = setTimeout(() => {
      quantityUpdateTimeouts.current.delete(ctx.fileId);
      updateQuantity(ctx);
    }, 50);

    quantityUpdateTimeouts.current.set(ctx.fileId, timeout);
  };

  useEffect(() => {
    return () => {
      quantityUpdateTimeouts.current.forEach((timeout) => {
        clearTimeout(timeout);
      });
      quantityUpdateTimeouts.current.clear();
    };
  }, []);

  const handleSubmit = async () => {
    await handleCreateOrder();
  };

  if (cartLoading) {
    return <LoadingGrid />;
  }

  const cartItems = cartOrdersData?.data || [];
  const cartTotal = formatCartTotal(
    cartOrdersData?.meta,
    "USD",
    currencyRates?.rates,
  );
  const cartSubtotal = formatCartMetaAmount(
    cartOrdersData?.meta,
    "subTotal",
    "USD",
    currencyRates?.rates,
  );
  const cartShippingFee = formatCartMetaAmount(
    cartOrdersData?.meta,
    "fixedShippingFee",
    "USD",
    currencyRates?.rates,
  );

  const handleCreateOrder = async () => {
    const orderToastId = toast.loading(`Placing your order`, {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });

    const payload: IOrderItems = cartItems.map((item) =>
      item.itemType === "collection"
        ? {
            itemType: "collection",
            collectionId: item.collectionId,
            quantity: 1,
          }
        : {
            itemType: "asset",
            fileId: item.fileId,
            name: item.title,
            price: item.unitPrice ?? item.price.replace(/[^\d.-]/g, ""),
            quantity: item.quantity,
            currency: item.currency,
            userId: item.artistId,
          },
    );

    const data = await createOrder({
      items: payload,
    });

    if (data.status === 200) {
      toast("Order created", {
        id: orderToastId,
        icon: <ToastIcon />,
        description: <ToastDescription description={data.message} />,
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

      router.push("/checkout/success");
    } else {
      toast("An error occurred", {
        id: orderToastId,
        icon: <ToastIcon />,
        description: <ToastDescription description={data.message} />,
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-danger-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });
    }
  };

  if (cartItems.length === 0) {
    return <EmptyState message="Your cart is empty" />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-page-gutter py-section-compact sm:space-y-6 sm:px-0">
      {/* Heading */}
      <div>
        <h2 className="font-heading text-body font-semibold text-text-primary capitalize sm:text-body-lg">
          Order Details
        </h2>
        <p className="body-copy-muted">
          Review and confirm your order details.
        </p>
      </div>

      {/* Items */}
      <div className="space-y-4 sm:space-y-6">
        {cartItems.map((item) => (
          <div key={item.id} className="flex gap-3 sm:gap-4">
            <Image
              src={item.url ?? "/placeholder-art.jpg"}
              alt={item.title}
              width={80}
              height={80}
              className="h-20 w-20 flex-shrink-0 rounded-control object-cover sm:h-24 sm:w-24"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <h4 className="font-body text-caption text-text-muted capitalize sm:text-body-sm">
                  {item.itemType === "collection"
                    ? "Collection"
                    : `${item.artistFirstName ?? ""} ${item.artistLastName ?? ""}`.trim()}
                </h4>
                <p className="font-heading text-body-lg font-bold text-text-primary capitalize">
                  {item.title}
                </p>
                <p className="font-body motion-preset-expand motion-duration-700 text-body-sm font-semibold tracking-wide text-text-primary">
                  {formatCartItemAmount(
                    item,
                    "USD",
                    true,
                    currencyRates?.rates,
                  )}
                </p>
              </div>
            </div>

            {item.itemType === "asset" ? (
              <div className="flex h-8 flex-shrink-0 items-center gap-1.5 rounded-control border border-border-subtle bg-surface-raised px-2 sm:h-9 sm:gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleQuantityUpdate({ fileId: item.fileId, opts: "remove" })
                  }
                  className="p-0.5"
                >
                  <Minus className="h-3 w-3 text-text-muted sm:h-4 sm:w-4" />
                </button>
                <span className="font-display w-4 text-center text-caption tracking-wider text-text-primary sm:text-body-sm">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleQuantityUpdate({ fileId: item.fileId, opts: "add" })
                  }
                  className="p-0.5"
                >
                  <Plus className="h-3 w-3 text-text-muted sm:h-4 sm:w-4" />
                </button>
              </div>
            ) : (
              <span className="text-caption text-text-muted">Quantity: 1</span>
            )}
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="font-body space-y-2 border-t border-border-subtle pt-4 text-caption text-text-secondary sm:pt-6 sm:text-body-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-bold text-text-primary">{cartSubtotal}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping (asset items only)</span>
          <span className="font-bold text-text-primary">{cartShippingFee}</span>
        </div>
        <div className="flex justify-between text-caption text-action-strong">
          <button type="button" onClick={() => alert("Apply discount flow")} className="hover:text-action-hover hover:underline">
            Apply discount code
          </button>
        </div>
        <div className="flex justify-between border-t border-border-subtle pt-3 text-body-sm font-semibold text-text-primary sm:pt-4 sm:text-body">
          <span>Total</span>
          <span>{cartTotal}</span>
        </div>
      </div>

      {/* Confirm Button */}
      <div className="pt-3 sm:pt-4">
        <Button
          onClick={handleSubmit}
          className="font-display min-h-11 w-full rounded-control bg-action-surface py-2.5 text-body-sm tracking-wider text-white hover:bg-action-surface-hover sm:py-3 sm:text-body"
        >
          Confirm Order
        </Button>
      </div>
    </div>
  );
}

const LoadingGrid = () => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
    {[1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="w-full overflow-hidden rounded-card border border-border-subtle bg-surface-raised shadow-card"
      >
        <div className="h-[300px] w-full animate-pulse bg-border-subtle" />
        <div className="space-y-2 p-3 sm:space-y-3 sm:p-4">
          <div className="h-4 w-3/4 animate-pulse rounded-control bg-border-subtle sm:h-5" />
          <div className="h-3 w-1/2 animate-pulse rounded-control bg-border-subtle sm:h-4" />
          <div className="flex justify-between">
            <div className="h-3 w-12 animate-pulse rounded-control bg-border-subtle sm:h-4 sm:w-16" />
            <div className="h-3 w-16 animate-pulse rounded-control bg-border-subtle sm:h-4 sm:w-20" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="flex min-h-[300px] flex-col items-center justify-center self-center py-8 sm:min-h-[400px] sm:py-12">
    <div className="rounded-full bg-surface-subtle p-4 sm:p-6">
      <ShoppingCart className="h-10 w-10 text-text-muted sm:h-12 sm:w-12" />
    </div>
    <p className="font-display text-body-sm tracking-wider text-text-secondary">
      {message}
    </p>
    <p className="profile_content">
      Browse our collection to find something you love
    </p>
    <Link href="/explore">
      <button className="font-display mt-4 min-h-11 rounded-control bg-action-surface px-5 py-2 text-caption font-medium tracking-wider text-white transition-colors hover:bg-action-surface-hover sm:mt-6 sm:px-6 sm:py-2.5 sm:text-body-sm">
        Browse Artworks
      </button>
    </Link>
  </div>
);
