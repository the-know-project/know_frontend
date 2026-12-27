"use client";
import { BuyerGuard } from "@/src/features/auth/guards/OptimizedAuthGuard";
import { useFetchUserCart } from "@/src/features/cart/hooks/use-fetch-user-cart";
import { useRemoveFromCart } from "@/src/features/cart/hooks/use-remove-from-cart";
import { useUpdateQuantity } from "@/src/features/cart/hooks/use-update-quantity";
import { useCartActions } from "@/src/features/cart/state/cart.store";
import { TCart } from "@/src/features/cart/types/cart.types";
import { useToggleExploreContent } from "@/src/features/explore/state/explore-content.store";
import { useFetchOrdersSummary } from "@/src/features/orders/hooks/use-fetch-orders-summary";
import { useFetchUserOrders } from "@/src/features/orders/hooks/use-fetch-user-orders";
import { TOrdersData } from "@/src/features/orders/types/orders.types";
import ArtDetails from "@/src/shared/components/art-details";
import { IExploreContent } from "@/src/shared/hooks/interface/shared.interface";
import { Button } from "@/src/shared/ui/button";
import { formatDate } from "@/src/utils/date";
import { IconCaretLeftFilled, IconCaretRightFilled } from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { Folder, ShoppingCart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useClearCart } from "@/src/features/cart/hooks/use-clear-cart";
import { useRouter } from "next/navigation";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import { CurrencyPrice } from "@/src/features/currency/components/currency-price";
import {
  formatCartItemAmount,
  formatCartItemsSubtotal,
  formatCartTotal,
} from "@/src/features/cart/utils/cart-currency.utils";

const tabs = ["Cart", "Pending Orders", "Completed Orders"];

const Page = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Cart");
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const tabContainerRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const updateIndicator = () => {
      const activeTabElement = tabRefs.current.get(activeTab);
      if (!activeTabElement) return;

      setIndicatorStyle({
        left: activeTabElement.offsetLeft,
        width: activeTabElement.offsetWidth,
      });
    };
    const tabContainer = tabContainerRef.current;
    if (!tabContainer) return;

    updateIndicator();
    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(tabContainer);
    window.addEventListener("resize", updateIndicator);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [activeTab]);

  const { mutateAsync: removeItem } = useRemoveFromCart({ enabled: true });
  const { mutateAsync: updateQuantity } = useUpdateQuantity({
    enabled: true,
  });

  const {
    data: cartOrdersData,
    isLoading: cartLoading,
    isError: cartError,
    refetch: refetchCart,
  } = useFetchUserCart();
  const { data: currencyRates } = useCurrencyRates();
  const { getItemProps } = useCartActions();
  const quantityUpdateTimeouts = useRef(
    new Map<string, ReturnType<typeof setTimeout>>(),
  );
  const { mutateAsync: clearUserCart } = useClearCart();

  const handleQuantityUpdate = (ctx: {
    fileId: string;
    opts: "add" | "remove";
  }) => {
    if (
      ctx.opts === "remove" &&
      getItemProps({ fileId: ctx.fileId }).quantity <= 1
    ) {
      return;
    }

    const existingTimeout = quantityUpdateTimeouts.current.get(ctx.fileId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    const timeout = setTimeout(async () => {
      quantityUpdateTimeouts.current.delete(ctx.fileId);
      const data = await updateQuantity(ctx);

      if (data.status !== 200) {
        toast("An error occurred", {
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
    }, 50);

    quantityUpdateTimeouts.current.set(ctx.fileId, timeout);
  };

  const handleCheckout = () => {
    router.push("/checkout");
  };

  useEffect(() => {
    return () => {
      quantityUpdateTimeouts.current.forEach((timeout) => {
        clearTimeout(timeout);
      });
      quantityUpdateTimeouts.current.clear();
    };
  }, []);

  const {
    data: pendingOrdersData,
    isLoading: pendingOrdersLoading,
    isError: pendingOrdersError,
    refetch: refetchPendingOrders,
  } = useFetchUserOrders({
    status: "pending",
  });

  const {
    data: completedOrdersData,
    isLoading: completedOrdersLoading,
    isError: completedOrdersError,
    refetch: refetchCompletedOrders,
  } = useFetchUserOrders({
    status: "completed",
  });

  const { data: ordersSummary } = useFetchOrdersSummary();

  const toggleExploreContent = useToggleExploreContent();

  const openArtDetails = (id: string, content: IExploreContent) => {
    const viewportPosition = {
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
    };
    toggleExploreContent(id, content, viewportPosition);
  };

  const handleOpenOrderArtDetails = (item: TOrdersData) => {
    if (item.itemType === "collection") {
      if (item.collectionId) router.push(`/collections/${item.collectionId}`);
      return;
    }
    if (!item.fileId) return;

    const content: IExploreContent = {
      id: item.fileId,
      userId: item.sellerId ?? item.sellerid ?? "",
      creatorProfileUrl: item.artistProfilePicture || "",
      creatorName:
        `${item.artistFirstName ?? ""} ${item.artistLastName ?? ""}`.trim(),
      artName: item.name,
      description: null,
      artWorkUrl: item.assetUrl ?? "",
      highResUrl: item.highResUrl ?? "",
      extraUrls: [],
      highResExtraUrls: [],
      categories: [],
      price: item.price,
      priceIsFormatted: true,
      size: {
        width: item.size?.width || 0,
        height: item.size?.height || 0,
        length: item.size?.length || 0,
        depth: item.size?.depth || 0,
        diameter: item.size?.diameter || 0,
        weight: item.size?.weight || 0,
      },
      tags: item.tags || [],
      numOfLikes: 0,
      numOfViews: item.viewCount || 0,
      numOfComments: 0,
      isListed: true,
      createdAt: new Date(item.createdAt),
    };
    toggleExploreContent(item.fileId, content);
  };

  const handleOpenCartArtDetails = (item: TCart) => {
    if (item.itemType !== "asset") return;
    const content: IExploreContent = {
      id: item.fileId,
      userId: item.artistId ?? "",
      creatorProfileUrl: item.artistProfilePicture || "",
      creatorName:
        `${item.artistFirstName ?? ""} ${item.artistLastName ?? ""}`.trim(),
      artName: item.title,
      description: null,
      artWorkUrl: item.url ?? "",
      highResUrl: item.highResUrl ?? "",
      extraUrls: [],
      highResExtraUrls: [],
      categories: [],
      price: item.price,
      priceIsFormatted: true,
      size: {
        width: item.size?.width || 0,
        height: item.size?.height || 0,
        length: item.size?.length || 0,
        depth: item.size?.depth || 0,
        diameter: item.size?.diameter || 0,
        weight: item.size?.weight || 0,
        weightUnit: item.size?.weightUnit || "kg",
        dimensionUnit: item.size?.dimensionUnit || "cm",
        aspectRatio: item.size?.aspectRatio || "1:1",
      },
      tags: item.tags || [],
      numOfLikes: 0,
      numOfViews: item.viewCount || 0,
      numOfComments: 0,
      isListed: true,
      createdAt: new Date(item.createdAt ?? Date.now()),
    };

    openArtDetails(item.fileId, content);
  };

  const handleRemoveFromCart = async (item: TCart) => {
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

    if (item.itemType === "collection") {
      await removeItem({ ...common, collectionId: item.collectionId });
    } else {
      await removeItem({ ...common, fileId: item.fileId });
    }
  };

  const handleClearCart = async () => {
    const clearCartToastId = toast.loading(`Clearing user cart`, {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });

    const data = await clearUserCart();

    if (data.status === 200) {
      toast("Cart Cleared", {
        id: clearCartToastId,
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
    } else {
      toast("An error occurred", {
        id: clearCartToastId,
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

  const variants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  const renderCart = () => {
    if (cartLoading) {
      return <CartLoadingState />;
    }

    if (cartError) {
      return (
        <ErrorState
          message="We couldn’t load your cart. Please try again."
          onRetry={refetchCart}
        />
      );
    }

    const cartItems = cartOrdersData?.data || [];
    const cartSubtotal = formatCartItemsSubtotal(
      cartItems,
      "USD",
      currencyRates?.rates,
    );

    const cartTotal = formatCartTotal(
      cartOrdersData?.meta,
      "USD",
      currencyRates?.rates,
    );

    if (cartItems.length === 0) {
      return <CartEmptyState />;
    }

    return (
      <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
        <div className="space-y-4 sm:space-y-5">
          <AnimatePresence>
            {cartItems.map((item, index) => (
              <motion.article
                key={item.id}
                variants={variants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                transition={{
                  delay: Math.min(index, 20) * 0.05,
                  ease: "easeInOut",
                  duration: 0.09,
                }}
                className="rounded-card border-border-subtle bg-surface-raised shadow-card grid min-w-0 grid-cols-1 gap-4 border p-4 sm:grid-cols-[minmax(8rem,11rem)_minmax(0,1fr)] sm:gap-5 sm:p-5"
              >
                <div className="w-full max-w-[11rem] justify-self-center sm:max-w-none">
                  {item.itemType === "asset" ? (
                    <button
                      type="button"
                      onClick={() => handleOpenCartArtDetails(item)}
                      aria-label={`View details for ${item.title || "artwork"}`}
                      className="group rounded-card focus-visible:ring-action-strong block w-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                      <div className="artwork-oak-frame w-full shadow-lg transition-transform duration-300 group-hover:-translate-y-0.5">
                        <div className="artwork-oak-mat relative aspect-[3/4] w-full overflow-hidden">
                          <Image
                            src={item.url || "/placeholder-art.jpg"}
                            alt={
                              item.title ? `Artwork: ${item.title}` : "Artwork"
                            }
                            quality={90}
                            fill
                            sizes="(max-width: 639px) 50vw, 11rem"
                            className="object-contain"
                          />
                        </div>
                      </div>
                    </button>
                  ) : (
                    <Link
                      href={`/collections/${item.collectionId}`}
                      aria-label={`Open collection ${item.title || "Untitled"}`}
                      className="group rounded-card border-border-subtle bg-surface-subtle hover:shadow-card focus-visible:ring-action-strong block overflow-hidden border transition duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                      <div className="bg-border-subtle text-text-muted group-hover:bg-border-strong flex aspect-[4/3] items-center justify-center transition-colors">
                        <Folder
                          aria-hidden="true"
                          className="h-14 w-14"
                          strokeWidth={1.1}
                        />
                      </div>
                      <div className="p-3">
                        {/*<p className="font-heading text-body-sm text-text-primary font-semibold capitalize">
                          {item.title || "Untitled collection"}
                        </p>
                        <p className="font-body text-caption text-text-muted mt-1">
                          Collection
                        </p>*/}
                      </div>
                    </Link>
                  )}
                </div>

                <div className="flex min-w-0 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {item.itemType === "asset" ? (
                          <button
                            type="button"
                            onClick={() => handleOpenCartArtDetails(item)}
                            className="font-heading text-heading-4 text-text-primary hover:text-action-strong text-left font-semibold capitalize focus-visible:underline focus-visible:outline-none"
                          >
                            {item.title || "Untitled"}
                          </button>
                        ) : (
                          <Link
                            href={`/collections/${item.collectionId}`}
                            className="font-heading text-heading-4 text-text-primary hover:text-action-strong font-semibold capitalize focus-visible:underline focus-visible:outline-none"
                          >
                            {item.title || "Untitled collection"}
                          </Link>
                        )}
                        <p className="font-body text-body-sm text-text-muted mt-1">
                          {item.itemType === "collection"
                            ? "Collection"
                            : `${item.artistFirstName ?? ""} ${item.artistLastName ?? ""}`.trim() ||
                              "Artwork"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFromCart(item)}
                        aria-label={`Remove ${item.title || "item"} from cart`}
                        className="font-body rounded-control text-body-sm text-status-danger hover:bg-status-danger/10 focus-visible:ring-status-danger inline-flex min-h-10 shrink-0 items-center gap-2 px-3 font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>

                    <div className="border-border-subtle mt-5 grid grid-cols-2 gap-4 border-t pt-4">
                      <div>
                        <p className="font-body text-caption text-text-muted">
                          Unit price
                        </p>
                        <p className="font-heading text-body text-text-primary mt-1 font-semibold">
                          {formatCartItemAmount(
                            item,
                            "USD",
                            false,
                            currencyRates?.rates,
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="font-body text-caption text-text-muted">
                          Quantity
                        </p>
                        {item.itemType === "asset" ? (
                          <div className="rounded-control border-border-subtle bg-surface-subtle mt-1 inline-flex min-h-9 items-center border">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityUpdate({
                                  fileId: item.fileId,
                                  opts: "remove",
                                })
                              }
                              aria-label={`Decrease quantity of ${item.title || "artwork"}`}
                              disabled={item.quantity <= 1}
                              className="rounded-control text-text-secondary hover:bg-border-subtle flex h-9 w-9 items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <IconCaretLeftFilled
                                aria-hidden="true"
                                className="h-4 w-4"
                              />
                            </button>
                            <span className="font-body text-body-sm text-text-primary min-w-8 text-center font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityUpdate({
                                  fileId: item.fileId,
                                  opts: "add",
                                })
                              }
                              aria-label={`Increase quantity of ${item.title || "artwork"}`}
                              className="rounded-control text-text-secondary hover:bg-border-subtle flex h-9 w-9 items-center justify-center transition-colors"
                            >
                              <IconCaretRightFilled
                                aria-hidden="true"
                                className="h-4 w-4"
                              />
                            </button>
                          </div>
                        ) : (
                          <p className="font-body text-body-sm text-text-primary mt-1 font-medium">
                            {item.quantity}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-border-subtle mt-5 flex items-center justify-between gap-3 border-t pt-4">
                    <p className="font-body text-body-sm text-text-muted">
                      Item total
                    </p>
                    <p className="font-heading text-body text-text-primary font-semibold">
                      {formatCartItemAmount(
                        item,
                        "USD",
                        true,
                        currencyRates?.rates,
                      )}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        <aside className="rounded-card border-border-subtle bg-surface-raised shadow-card border p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-heading text-heading-4 text-text-primary font-semibold">
            Order summary
          </h2>
          <div className="font-body text-body-sm mt-5 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span className="text-text-secondary">Subtotal</span>
              <span className="text-text-primary font-medium">
                {cartSubtotal}
              </span>
            </div>
            <div className="border-border-subtle flex items-center justify-between gap-4 border-t pt-4">
              <span className="font-heading text-body text-text-primary font-semibold">
                Total
              </span>
              <span className="font-heading text-body text-text-primary font-semibold">
                {cartTotal || cartSubtotal}
              </span>
            </div>
          </div>
          <p className="font-body text-caption text-text-muted mt-4">
            Shipping and applicable fees are included where available.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button
              type="button"
              onClick={handleCheckout}
              className="font-display rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover sm:text-body min-h-11 w-full py-2.5 font-semibold text-white transition-colors sm:py-3"
              // leave this disabled till payments is solved
              disabled={true}
            >
              <span className="inline-flex items-center justify-center gap-2">
                <ShoppingCart aria-hidden="true" className="h-4 w-4" />
                Continue to checkout
              </span>
            </Button>
            <Button
              type="button"
              onClick={handleClearCart}
              className="font-body rounded-control border-border-subtle bg-surface-subtle text-body-sm text-text-primary hover:bg-border-subtle min-h-11 w-full border py-2.5 font-medium transition-colors sm:py-3"
            >
              Clear cart
            </Button>
          </div>
        </aside>
      </div>
    );
  };

  const renderOrderItemVisual = (order: TOrdersData) => {
    if (order.itemType === "collection") {
      const collectionVisual = (
        <>
          <div className="bg-border-subtle text-text-muted group-hover:bg-border-strong flex aspect-[4/3] items-center justify-center transition-colors">
            <Folder
              aria-hidden="true"
              className="h-14 w-14"
              strokeWidth={1.1}
            />
          </div>
          <div className="p-3">
            {/*<p className="font-heading text-body-sm text-text-primary font-semibold capitalize">
              {order.name || "Untitled collection"}
            </p>
            <p className="font-body text-caption text-text-muted mt-1">
              Collection
            </p>*/}
          </div>
        </>
      );
      const className =
        "group block overflow-hidden rounded-card border border-border-subtle bg-surface-subtle transition duration-300 hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action-strong focus-visible:ring-offset-2";

      return order.collectionId ? (
        <Link
          href={`/collections/${order.collectionId}`}
          aria-label={`Open collection ${order.name || "Untitled"}`}
          className={className}
        >
          {collectionVisual}
        </Link>
      ) : (
        <div
          aria-label={`Collection ${order.name || "Untitled"}`}
          role="img"
          className={className}
        >
          {collectionVisual}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleOpenOrderArtDetails(order)}
        aria-label={`View details for ${order.name || "artwork"}`}
        className="group rounded-card focus-visible:ring-action-strong block w-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <div className="artwork-oak-frame w-full shadow-lg transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="artwork-oak-mat relative aspect-[3/4] w-full overflow-hidden">
            <Image
              src={order.assetUrl || "/placeholder-art.jpg"}
              alt={order.name ? `Artwork: ${order.name}` : "Artwork"}
              quality={90}
              fill
              sizes="(max-width: 767px) 50vw, 16rem"
              className="object-contain"
            />
          </div>
        </div>
      </button>
    );
  };

  const renderPendingOrders = () => {
    const pendingOrders = pendingOrdersData?.data?.orders || [];

    if (pendingOrdersLoading) {
      return <OrderLoadingState />;
    }

    if (pendingOrdersError) {
      return (
        <ErrorState
          message="We couldn’t load your pending orders. Please try again."
          onRetry={refetchPendingOrders}
        />
      );
    }

    if (pendingOrders.length === 0) {
      return <EmptyState message="You have no pending orders" />;
    }

    return (
      <div className="space-y-4 sm:space-y-5">
        <AnimatePresence>
          {pendingOrders.map((order, index) => (
            <motion.article
              key={order.id}
              variants={variants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{
                delay: Math.min(index, 20) * 0.05,
                ease: "easeInOut",
                duration: 0.09,
              }}
              className="rounded-card border-border-subtle bg-surface-raised shadow-card grid min-w-0 grid-cols-1 gap-5 border p-4 sm:p-5 md:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] md:gap-6"
            >
              <div className="w-full max-w-[16rem] justify-self-center sm:max-w-none">
                {renderOrderItemVisual(order)}
              </div>
              <div className="flex min-w-0 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-body text-caption text-text-muted font-medium tracking-wide uppercase">
                        Pending order
                      </p>
                      <p className="font-body text-body-sm text-text-secondary mt-2">
                        {order.itemType === "collection"
                          ? "Collection"
                          : `${order.artistFirstName ?? ""} ${order.artistLastName ?? ""}`.trim() ||
                            "Artwork"}
                      </p>
                      <h3 className="font-heading text-heading-4 text-text-primary mt-1 font-semibold capitalize">
                        {order.name || "Untitled"}
                      </h3>
                    </div>
                    <span className="font-body rounded-pill bg-action-soft text-caption text-action-strong inline-flex items-center px-3 py-1 font-medium capitalize">
                      {order.status}
                    </span>
                  </div>

                  <div className="border-border-subtle mt-5 grid grid-cols-2 gap-4 border-y py-4">
                    <div>
                      <p className="font-body text-caption text-text-muted">
                        Order total
                      </p>
                      <p className="font-heading text-body text-text-primary mt-1 font-semibold">
                        <CurrencyPrice
                          amount={order.totalAmount}
                          sourceCurrency={order.currency}
                          targetCurrency="USD"
                          rates={currencyRates?.rates}
                        />
                      </p>
                    </div>
                    <div>
                      <p className="font-body text-caption text-text-muted">
                        Quantity
                      </p>
                      <p className="font-heading text-body text-text-primary mt-1 font-semibold">
                        {order.quantity}
                      </p>
                    </div>
                  </div>

                  <section aria-label="Order progress" className="mt-5">
                    <h4 className="font-heading text-body-sm text-text-primary font-semibold">
                      Track your order
                    </h4>
                    <div className="mt-3 space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="bg-brand mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" />
                        <div className="min-w-0 flex-1">
                          <p className="font-body text-body-sm text-text-primary font-medium">
                            Order confirmed
                          </p>
                          <p className="font-body text-caption text-text-muted">
                            Status: {order.status}
                          </p>
                        </div>
                        <time className="font-body text-caption text-text-muted shrink-0">
                          {formatDate(order.createdAt)}
                        </time>
                      </div>
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                            ["accepted", "fulfilled", "completed"].includes(
                              order.status,
                            )
                              ? "bg-brand"
                              : "bg-border-strong"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-body text-body-sm text-text-primary font-medium">
                            Processing
                          </p>
                          <p className="font-body text-caption text-text-muted">
                            Your order is being prepared
                          </p>
                        </div>
                        <time className="font-body text-caption text-text-muted shrink-0">
                          {order.updatedAt ? formatDate(order.updatedAt) : ""}
                        </time>
                      </div>
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                            order.status === "completed"
                              ? "bg-status-success"
                              : "bg-border-strong"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-body text-body-sm text-text-primary font-medium">
                            Completed
                          </p>
                          <p className="font-body text-caption text-text-muted">
                            Order fulfilled
                          </p>
                        </div>
                        <time className="font-body text-caption text-text-muted shrink-0">
                          {order.completedAt
                            ? formatDate(order.completedAt)
                            : ""}
                        </time>
                      </div>
                    </div>
                  </section>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenOrderArtDetails(order)}
                    className="font-body rounded-control border-border-subtle bg-surface-subtle text-body-sm text-text-primary hover:bg-border-subtle focus-visible:ring-action-strong inline-flex min-h-11 flex-1 items-center justify-center border px-4 py-2 font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    View details
                  </button>
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-body rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover focus-visible:ring-action-strong inline-flex min-h-11 flex-1 items-center justify-center px-4 py-2 font-medium text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    Order details
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    );
  };

  const renderCompletedOrders = () => {
    const completedOrders = completedOrdersData?.data?.orders || [];

    if (completedOrdersLoading) {
      return <OrderLoadingState />;
    }

    if (completedOrdersError) {
      return (
        <ErrorState
          message="We couldn’t load your completed orders. Please try again."
          onRetry={refetchCompletedOrders}
        />
      );
    }

    if (completedOrders.length === 0) {
      return <EmptyState message="You have no completed orders" />;
    }

    return (
      <div className="space-y-4 sm:space-y-5">
        <AnimatePresence>
          {completedOrders.map((order, index) => (
            <motion.article
              key={order.id}
              variants={variants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{
                delay: Math.min(index, 20) * 0.05,
                ease: "easeInOut",
                duration: 0.09,
              }}
              className="rounded-card border-border-subtle bg-surface-raised shadow-card grid min-w-0 grid-cols-1 gap-5 border p-4 sm:p-5 md:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] md:gap-6"
            >
              <div className="w-full max-w-[16rem] justify-self-center sm:max-w-none">
                {renderOrderItemVisual(order)}
              </div>
              <div className="flex min-w-0 flex-col justify-between">
                <div>
                  <p className="font-body text-caption text-text-muted font-medium tracking-wide uppercase">
                    Completed order
                  </p>
                  <p className="font-body text-body-sm text-text-secondary mt-2">
                    {order.itemType === "collection"
                      ? "Collection"
                      : `${order.artistFirstName ?? ""} ${order.artistLastName ?? ""}`.trim() ||
                        "Artwork"}
                  </p>
                  <h3 className="font-heading text-heading-4 text-text-primary mt-1 font-semibold capitalize">
                    {order.name || "Untitled"}
                  </h3>

                  <div className="border-border-subtle mt-5 grid grid-cols-2 gap-4 border-y py-4">
                    <div>
                      <p className="font-body text-caption text-text-muted">
                        Order total
                      </p>
                      <p className="font-heading text-body text-text-primary mt-1 font-semibold">
                        <CurrencyPrice
                          amount={order.totalAmount}
                          sourceCurrency={order.currency}
                          targetCurrency="USD"
                          rates={currencyRates?.rates}
                        />
                      </p>
                    </div>
                    <div>
                      <p className="font-body text-caption text-text-muted">
                        Quantity
                      </p>
                      <p className="font-heading text-body text-text-primary mt-1 font-semibold">
                        {order.quantity}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-body rounded-pill bg-status-success/10 text-caption text-status-success inline-flex items-center px-3 py-1 font-medium">
                      Completed
                    </span>
                    <time className="font-body text-caption text-text-muted mt-2 block">
                      {formatDate(order.completedAt || order.updatedAt)}
                    </time>
                  </div>
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-body rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover focus-visible:ring-action-strong inline-flex min-h-11 items-center justify-center px-4 py-2 font-medium text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    View order details
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <BuyerGuard>
      <div className="page-container py-section-compact mx-auto flex min-h-screen w-full max-w-6xl flex-col items-stretch">
        <ArtDetails />
        <header className="mb-8 w-full space-y-3 sm:mb-10">
          <h1 className="font-display text-heading-lg text-text-primary sm:text-display-sm font-semibold">
            Your purchases
          </h1>
          <p className="font-body text-body-base text-text-muted max-w-prose">
            Review your cart and keep track of your orders.
          </p>
        </header>
        <div
          ref={tabContainerRef}
          role="tablist"
          aria-label="Buyer profile sections"
          className="border-border-subtle relative mb-8 flex w-full gap-4 overflow-x-auto border-b sm:mb-10 sm:gap-8"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab}
              id={`buyer-profile-tab-${index}`}
              ref={(el) => {
                if (el) tabRefs.current.set(tab, el);
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls="buyer-profile-panel"
              tabIndex={activeTab === tab ? 0 : -1}
              onClick={() => setActiveTab(tab)}
              onKeyDown={(event) => {
                const currentIndex = tabs.indexOf(tab);
                let nextIndex = currentIndex;

                if (event.key === "ArrowRight") {
                  nextIndex = (currentIndex + 1) % tabs.length;
                } else if (event.key === "ArrowLeft") {
                  nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                } else if (event.key === "Home") {
                  nextIndex = 0;
                } else if (event.key === "End") {
                  nextIndex = tabs.length - 1;
                }

                if (nextIndex !== currentIndex) {
                  event.preventDefault();
                  const nextTab = tabs[nextIndex];
                  setActiveTab(nextTab);
                  tabRefs.current.get(nextTab)?.focus();
                }
              }}
              className={`font-display text-body-sm focus-visible:ring-action-strong sm:text-body relative z-10 min-w-max px-2 py-4 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:px-4 ${
                activeTab === tab
                  ? "text-text-primary font-semibold"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              {tab}
            </button>
          ))}
          <div className="bg-border-subtle absolute right-0 bottom-0 left-0 h-[2px]"></div>
          {/* Active section highlight */}
          <div
            className="bg-text-primary absolute bottom-0 h-[2px] rounded-full transition-all duration-300"
            style={{ left: indicatorStyle.left, width: indicatorStyle.width }}
          ></div>
        </div>

        <section
          id="buyer-profile-panel"
          role="tabpanel"
          aria-labelledby={`buyer-profile-tab-${tabs.indexOf(activeTab)}`}
          tabIndex={0}
          className="focus-visible:ring-action-strong w-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {activeTab === "Cart" && renderCart()}
          {activeTab === "Pending Orders" && renderPendingOrders()}
          {activeTab === "Completed Orders" && renderCompletedOrders()}
        </section>
      </div>
    </BuyerGuard>
  );
};

const CartLoadingState = () => (
  <div
    role="status"
    aria-label="Loading cart"
    aria-busy="true"
    className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8"
  >
    <div className="space-y-4 sm:space-y-5">
      {[1, 2].map((item) => (
        <div
          key={item}
          className="rounded-card border-border-subtle bg-surface-raised shadow-card grid grid-cols-1 gap-4 border p-4 sm:grid-cols-[minmax(8rem,11rem)_minmax(0,1fr)] sm:gap-5 sm:p-5"
        >
          <div className="rounded-card bg-border-subtle mx-auto aspect-[3/4] w-full max-w-[11rem] animate-pulse sm:mx-0" />
          <div className="space-y-4 py-1">
            <div className="rounded-control bg-border-subtle h-5 w-3/4 animate-pulse" />
            <div className="rounded-control bg-border-subtle h-4 w-1/2 animate-pulse" />
            <div className="rounded-control bg-surface-subtle h-12 w-full animate-pulse" />
            <div className="rounded-control bg-border-subtle h-5 w-1/3 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
    <div className="rounded-card border-border-subtle bg-surface-raised shadow-card space-y-5 border p-5 sm:p-6">
      <div className="rounded-control bg-border-subtle h-6 w-1/2 animate-pulse" />
      <div className="rounded-control bg-surface-subtle h-10 animate-pulse" />
      <div className="rounded-control bg-border-subtle h-11 animate-pulse" />
      <div className="rounded-control bg-border-subtle h-11 animate-pulse" />
    </div>
  </div>
);

const CartEmptyState = () => (
  <div className="rounded-card border-border-subtle bg-surface-raised shadow-card flex min-h-[20rem] w-full flex-col items-center justify-center border px-5 py-12 text-center sm:min-h-[24rem]">
    <div className="bg-surface-subtle text-text-muted flex h-14 w-14 items-center justify-center rounded-full">
      <ShoppingCart aria-hidden="true" className="h-7 w-7" />
    </div>
    <h2 className="font-display text-heading-4 text-text-primary mt-5 font-semibold">
      Your cart is empty
    </h2>
    <p className="font-body text-body-sm text-text-muted mt-2 max-w-sm">
      Browse our collection to find something you love.
    </p>
    <Link
      href="/explore"
      className="font-display rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover focus-visible:ring-action-strong mt-6 inline-flex min-h-11 items-center justify-center px-5 py-2 font-medium text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      Browse artworks
    </Link>
  </div>
);

const OrderLoadingState = () => (
  <div
    role="status"
    aria-label="Loading orders"
    aria-busy="true"
    className="space-y-4 sm:space-y-5"
  >
    {[1, 2].map((item) => (
      <div
        key={item}
        className="rounded-card border-border-subtle bg-surface-raised shadow-card grid min-w-0 grid-cols-1 gap-5 border p-4 sm:p-5 md:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] md:gap-6"
      >
        <div className="mx-auto w-full max-w-[16rem] sm:mx-0 sm:max-w-none">
          <div className="artwork-oak-frame w-full shadow-lg">
            <div className="artwork-oak-mat bg-border-subtle aspect-[3/4] w-full animate-pulse" />
          </div>
        </div>
        <div className="space-y-5 py-1">
          <div className="space-y-3">
            <div className="rounded-control bg-border-subtle h-3 w-1/3 animate-pulse" />
            <div className="rounded-control bg-border-subtle h-4 w-1/2 animate-pulse" />
            <div className="rounded-control bg-border-subtle h-6 w-3/4 animate-pulse" />
          </div>
          <div className="rounded-control bg-surface-subtle h-16 animate-pulse" />
          <div className="space-y-3">
            <div className="rounded-control bg-border-subtle h-4 w-1/3 animate-pulse" />
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center gap-3">
                <div className="bg-border-strong h-2.5 w-2.5 animate-pulse rounded-full" />
                <div className="rounded-control bg-border-subtle h-4 flex-1 animate-pulse" />
                <div className="rounded-control bg-border-subtle h-3 w-16 animate-pulse" />
              </div>
            ))}
          </div>
          <div className="rounded-control bg-border-subtle h-11 animate-pulse" />
        </div>
      </div>
    ))}
  </div>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="rounded-card border-border-subtle bg-surface-raised shadow-card flex min-h-[20rem] w-full flex-col items-center justify-center border px-5 py-12 text-center sm:min-h-[24rem]">
    <div className="bg-surface-subtle text-text-muted flex h-14 w-14 items-center justify-center rounded-full">
      <ShoppingCart aria-hidden="true" className="h-7 w-7" />
    </div>
    <h2 className="font-display text-heading-4 text-text-primary mt-5 font-semibold">
      {message}
    </h2>
    <p className="font-body text-body-sm text-text-muted mt-2 max-w-sm">
      Browse our collection to find something you love.
    </p>
    <Link
      href="/explore"
      className="font-display rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover focus-visible:ring-action-strong mt-6 inline-flex min-h-11 items-center justify-center px-5 py-2 font-medium text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      Browse artworks
    </Link>
  </div>
);

const ErrorState = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <div
    role="alert"
    className="rounded-card border-status-danger/30 bg-surface-raised shadow-card flex min-h-[18rem] w-full flex-col items-center justify-center border px-5 py-10 text-center"
  >
    <p className="font-body text-body-sm text-text-primary max-w-md">
      {message}
    </p>
    <Button
      type="button"
      onClick={onRetry}
      className="font-display rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover mt-5 min-h-11 px-5 py-2 font-medium text-white transition-colors"
    >
      Try again
    </Button>
  </div>
);

export default Page;
