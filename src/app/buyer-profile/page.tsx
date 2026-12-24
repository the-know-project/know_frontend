"use client";
import { BuyerGuard } from "@/src/features/auth/guards/OptimizedAuthGuard";
import { useFetchUserCart } from "@/src/features/cart/hooks/use-fetch-user-cart";
import { useRemoveFromCart } from "@/src/features/cart/hooks/use-remove-from-cart";
import { useUpdateQuantity } from "@/src/features/cart/hooks/use-update-quantity";
import { useCartActions } from "@/src/features/cart/state/cart.store";
import { TCart } from "@/src/features/cart/types/cart.types";
import {
  useToggleExploreContent,
} from "@/src/features/explore/state/explore-content.store";
import { useFetchOrdersSummary } from "@/src/features/orders/hooks/use-fetch-orders-summary";
import { useFetchUserOrders } from "@/src/features/orders/hooks/use-fetch-user-orders";
import { TOrdersData } from "@/src/features/orders/types/orders.types";
import ArtDetails from "@/src/shared/components/art-details";
import { IExploreContent } from "@/src/shared/hooks/interface/shared.interface";
import { Button } from "@/src/shared/ui/button";
import { formatDate } from "@/src/utils/date";
import { IconCaretLeftFilled, IconCaretRightFilled } from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingCart, Trash2 } from "lucide-react";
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
    const activeTabElement = tabRefs.current.get(activeTab);
    if (activeTabElement) {
      setIndicatorStyle({
        left: activeTabElement.offsetLeft,
        width: activeTabElement.offsetWidth,
      });
    }
  }, [activeTab]);

  const { mutateAsync: removeItem } = useRemoveFromCart({ enabled: true });
  const { mutateAsync: updateQuantity } = useUpdateQuantity({
    enabled: true,
  });

  const { data: cartOrdersData, isLoading: cartLoading } = useFetchUserCart();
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

  const { data: pendingOrdersData, isLoading: pendingOrdersLoading } =
    useFetchUserOrders({
      status: "pending",
    });

  const { data: completedOrdersData, isLoading: completedOrdersLoading } =
    useFetchUserOrders({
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
      creatorName: `${item.artistFirstName ?? ""} ${item.artistLastName ?? ""}`.trim(),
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
      creatorName: `${item.artistFirstName ?? ""} ${item.artistLastName ?? ""}`.trim(),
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
      return <LoadingGrid />;
    }

    const cartItems = cartOrdersData?.data || [];

    const cartTotal = formatCartTotal(
      cartOrdersData?.meta,
      "USD",
      currencyRates?.rates,
    );

    if (cartItems.length === 0) {
      return <EmptyState message="Your cart is empty" />;
    }

    return (
      <div className="relative flex w-full flex-col">
        <div className="grid w-full grid-cols-1 items-center justify-center gap-4 lg:grid-cols-2 lg:items-start lg:justify-start lg:gap-6">
          <AnimatePresence>
            {cartItems.map((item, index) => (
              <motion.div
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
                className="relative w-full max-w-[400px] cursor-pointer items-center justify-center overflow-hidden rounded-card bg-surface-raised shadow-card transition-shadow hover:shadow-floating"
              >
                <Image
                  onClick={() =>
                    item.itemType === "asset"
                      ? handleOpenCartArtDetails(item)
                      : router.push(`/collections/${item.collectionId}`)
                  }
                  src={item.url || "/placeholder-art.jpg"}
                  alt={item.title || "Cart item"}
                  quality={100}
                  width={500}
                  height={300}
                  className="w-full rounded-tl-card rounded-tr-card object-cover transition-all duration-300"
                />
                <div className="absolute right-0 bottom-0 left-0 bg-white/10 p-3 backdrop-blur-sm sm:p-4">
                  <h3 className="font-heading text-body-lg font-bold text-white capitalize">
                    {item.title || "Untitled"}
                  </h3>
                  <p className="font-body text-body-sm text-white capitalize">
                    {item.itemType === "collection"
                      ? "Collection"
                      : `${item.artistFirstName ?? ""} ${item.artistLastName ?? ""}`.trim()}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    {/*Price and quantity toggle*/}
                    <div className="flex flex-col items-start gap-2">
                      <div className="font-body flex items-center gap-1 text-body-sm text-white">
                        <span
                          className="font-body motion-preset-expand motion-duration-700 text-body font-semibold tracking-wide text-white"
                          style={{
                            animationDelay: `${index * 100}ms`,
                          }}
                        >
                          {formatCartItemAmount(
                            item,
                            "USD",
                            true,
                            currencyRates?.rates,
                          )}
                        </span>
                      </div>

                      {item.itemType === "asset" ? (
                        <div className="flex w-full max-w-md items-center justify-between">
                        <IconCaretLeftFilled
                          onClick={() =>
                            handleQuantityUpdate({
                              fileId: item.fileId,
                              opts: "remove",
                            })
                          }
                          className="h-4 w-4 text-white sm:h-5 sm:w-5"
                        />
                        <span
                          className="font-body motion-preset-expand motion-duration-600 font-semibold text-white"
                          style={{
                            animationDelay: `${index * 100}ms`,
                          }}
                        >
                          {item.quantity}
                        </span>

                        <IconCaretRightFilled
                          onClick={() =>
                            handleQuantityUpdate({
                              fileId: item.fileId,
                              opts: "add",
                            })
                          }
                          className="h-4 w-4 text-white sm:h-5 sm:w-5"
                        />
                        </div>
                      ) : (
                        <span className="text-body-sm text-white">
                          Collection · quantity 1
                        </span>
                      )}
                    </div>

                    <div className="font-grotesk flex flex-col items-end gap-1 text-right">
                      <button
                        onClick={() =>
                          handleRemoveFromCart(item)
                        }
                        className="font-body group flex items-center gap-1 rounded-control border border-status-danger/30 bg-surface-raised/90 p-2 text-body-sm font-medium text-status-danger shadow-sm transition-colors hover:bg-status-danger/10"
                      >
                        <Trash2 className="h-3 w-3 group-hover:scale-105 group-active:scale-95 sm:h-4 sm:w-4" />
                        <p className="font-bold group-hover:scale-105 group-active:scale-95">
                          Delete
                        </p>
                      </button>
                      <Link
                        href="/checkout"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button className="font-body group flex items-center gap-1 rounded-control border border-border-subtle bg-surface-raised/90 p-2 text-body-sm font-medium text-action-surface shadow-sm transition-colors hover:bg-action-soft">
                          <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
                          <p className="font-bold group-hover:scale-105 group-active:scale-95">
                            Checkout
                          </p>
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/*Checkout & Clear Cart button*/}
        <div className="flex w-full flex-col self-center">
          <div className="mx-auto mt-section flex w-full max-w-sm flex-col items-center justify-center gap-3 sm:max-w-xl">
            <Button
              onClick={handleCheckout}
              className="font-display min-h-11 w-full rounded-control bg-action-surface py-2.5 text-body-sm tracking-wider text-white transition-all duration-300 hover:scale-105 hover:bg-action-surface-hover active:scale-95 sm:py-3 sm:text-body"
            >
              <p>Checkout: {cartTotal}</p>
            </Button>
            <Button
              onClick={handleClearCart}
              className="font-display min-h-11 w-full rounded-control bg-primary py-2.5 text-body-sm tracking-wider text-primary-foreground transition-all duration-300 hover:scale-105 hover:bg-primary/90 active:scale-95 sm:py-3 sm:text-body"
            >
              Clear cart
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const renderPendingOrders = () => {
    const pendingOrders = pendingOrdersData?.data?.orders || [];

    if (pendingOrdersLoading) {
      return <LoadingPendingOrders />;
    }

    if (pendingOrders.length === 0) {
      return <EmptyState message="You have no pending orders" />;
    }

    return (
      <div className="space-y-4 sm:space-y-6 lg:space-y-8">
        <AnimatePresence>
          {pendingOrders.map((order, index) => (
            <motion.div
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
              className="grid grid-cols-1 gap-4 rounded-card border border-border-subtle bg-surface-raised p-card shadow-card lg:grid-cols-2 lg:gap-6"
            >
              {/* Left Side - Artwork Image */}
              <div
                className="flex cursor-pointer items-center justify-center overflow-hidden"
                onClick={() => handleOpenOrderArtDetails(order)}
              >
                <Image
                  src={order.assetUrl ?? "/placeholder-art.jpg"}
                  alt={order.name || "Artwork"}
                  quality={100}
                  width={500}
                  height={300}
                  className="w-full rounded-card object-cover transition-all duration-300"
                />
              </div>

              {/* Right Side - Order Details and Tracking */}
              <div className="flex flex-col justify-between">
                {/* Order Header */}
                <div>
                  <p className="profile_content capitalize">
                    {order.itemType === "collection"
                      ? "Collection"
                      : `${order.artistFirstName ?? ""} ${order.artistLastName ?? ""}`.trim()}
                  </p>
                  <h3 className="order_title">{order.name || "Untitled"}</h3>
                  <div className="mt-3 flex items-center justify-between border-b pb-3 sm:mt-4 sm:pb-4">
                    <p className="order_title">
                      <CurrencyPrice
                        amount={order.totalAmount}
                        sourceCurrency={order.currency}
                        targetCurrency="USD"
                        rates={currencyRates?.rates}
                      />
                    </p>
                    <p className="profile_content">Qty: {order.quantity}</p>
                  </div>
                </div>

                {/* Order Tracking */}
                <div className="mt-4 sm:mt-6">
                  <h4 className="profile_title mb-3">Track your order</h4>
                  <div className="space-y-3 sm:space-y-4">
                    {/* Package Confirmed */}
                    <div className="flex items-start gap-2 sm:gap-3">
                      <div className="mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-brand sm:h-3 sm:w-3"></div>
                      <div className="min-w-0 flex-1">
                        <p className="order_sub_title">Order Confirmed</p>
                        <p className="profile_content">
                          Status: {order.status}
                        </p>
                      </div>
                      <p className="profile_content">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    {/* Processing */}
                    <div className="flex items-start gap-2 sm:gap-3">
                      <div
                        className={`mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full sm:h-3 sm:w-3 ${
                          order.status === "accepted" ||
                          order.status === "fulfilled" ||
                          order.status === "completed"
                            ? "bg-brand"
                            : "bg-border-strong"
                        }`}
                      ></div>
                      <div className="min-w-0 flex-1">
                        <p className="order_sub_title">Processing</p>
                        <p className="profile_content">
                          Your order is being prepared
                        </p>
                      </div>
                      <p className="profile_content">
                        {order.updatedAt ? formatDate(order.updatedAt) : ""}
                      </p>
                    </div>

                    {/* Completed */}
                    <div className="flex items-start gap-2 sm:gap-3">
                      <div
                        className={`mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full sm:h-3 sm:w-3 ${
                          order.status === "completed"
                            ? "bg-status-success"
                            : "bg-border-strong"
                        }`}
                      ></div>
                      <div className="min-w-0 flex-1">
                        <p className="order_sub_title">Completed</p>
                        <p className="profile_content">Order fulfilled</p>
                      </div>
                      <p className="profile_content">
                        {order.completedAt ? formatDate(order.completedAt) : ""}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Order Actions */}
                <div className="mt-4 flex gap-3 sm:mt-6">
                  <button
                    onClick={() => handleOpenOrderArtDetails(order)}
                    className="font-display min-h-11 w-full rounded-control border border-border-subtle bg-surface-raised px-3 py-2 text-body-sm font-medium tracking-wider text-text-secondary transition-colors hover:bg-surface-subtle sm:px-4"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    );
  };

  const renderCompletedOrders = () => {
    const completedOrders = completedOrdersData?.data?.orders || [];

    if (completedOrdersLoading) {
      return <LoadingGrid />;
    }

    if (completedOrders.length === 0) {
      return <EmptyState message="You have no completed orders" />;
    }

    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
        <AnimatePresence>
          {completedOrders.map((order, index) => (
            <motion.div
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
              className="w-full cursor-pointer overflow-hidden rounded-card border border-border-subtle bg-surface-raised shadow-card transition-shadow hover:shadow-floating"
              onClick={() => handleOpenOrderArtDetails(order)}
            >
              <Image
                src={order.assetUrl ?? "/placeholder-art.jpg"}
                alt={order.name || "Artwork"}
                quality={100}
                width={500}
                height={300}
                className="h-[300px] w-full rounded-t-card object-cover object-center"
              />
              <div className="p-3 sm:p-4">
                <h3 className="order_title capitalize">
                  {order.name || "Untitled"}
                </h3>
                <p className="profile_content capitalize">
                  {`${order.artistFirstName} ${order.artistLastName}`}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-left">
                    <p className="order_title">
                    <CurrencyPrice
                      amount={order.totalAmount}
                      sourceCurrency={order.currency}
                      targetCurrency="USD"
                      rates={currencyRates?.rates}
                    />
                  </p>
                    <p className="profile_content">Qty: {order.quantity}</p>
                  </div>
                  <p className="profile_content">
                    {formatDate(order.completedAt || order.updatedAt)}
                  </p>
                </div>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <span className="font-body inline-flex w-fit items-center rounded-pill bg-status-success/10 px-2.5 py-0.5 text-caption font-medium text-status-success">
                    Completed
                  </span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-body text-caption font-medium text-action-strong hover:text-action-hover sm:ml-auto sm:text-body-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <BuyerGuard>
      <div className="page-container -mt-12 flex min-h-screen flex-col items-center justify-center py-section-compact lg:items-start lg:justify-start">
        <ArtDetails />
        {/* Tabs */}
        <div
          ref={tabContainerRef}
          className="relative mb-6 flex w-full justify-around border-b border-border-subtle sm:mb-8"
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              ref={(el) => {
                if (el) tabRefs.current.set(tab, el);
              }}
              onClick={() => setActiveTab(tab)}
              className={`font-display text-body capitalize transition-transform hover:scale-105 active:scale-95 sm:text-body-lg ${
                activeTab === tab
                  ? "font-semibold text-text-primary transition-colors duration-300"
                  : "text-text-muted"
              }`}
            >
              {tab}
            </button>
          ))}
          <div className="absolute right-0 bottom-0 left-0 h-[2px] bg-border-subtle"></div>
          {/* Active section highlight */}
          <div
            className="absolute bottom-0 h-[2px] rounded-full bg-text-primary transition-all duration-300"
            style={{ left: indicatorStyle.left, width: indicatorStyle.width }}
          ></div>
        </div>

        {/* Tab Content */}
        {activeTab === "Cart" && renderCart()}
        {activeTab === "Pending Orders" && renderPendingOrders()}
        {activeTab === "Completed Orders" && renderCompletedOrders()}
      </div>
    </BuyerGuard>
  );
};

const LoadingGrid = () => (
  <div className="grid w-full grid-cols-1 items-center justify-center gap-4 lg:grid-cols-2 lg:items-start lg:justify-start lg:gap-6">
    {[1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="relative w-full max-w-[400px] overflow-hidden rounded-card border border-border-subtle bg-surface-raised shadow-card"
      >
        {/* Pulse Image Skeleton maintaining the same 5:3 aspect ratio as width={500} height={300} */}
        <div className="aspect-[500/300] w-full animate-pulse bg-border-subtle" />
        <div className="absolute right-0 bottom-0 left-0 space-y-2 bg-white/10 p-3 backdrop-blur-sm sm:p-4">
          <div className="h-4 w-3/4 animate-pulse rounded-control bg-white/40 sm:h-5" />
          <div className="h-3 w-1/2 animate-pulse rounded-control bg-white/30 sm:h-4" />
          <div className="flex justify-between pt-2">
            <div className="h-3 w-12 animate-pulse rounded-control bg-white/30 sm:h-4 sm:w-16" />
            <div className="h-3 w-16 animate-pulse rounded-control bg-white/30 sm:h-4 sm:w-20" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

const LoadingPendingOrders = () => (
  <div className="space-y-4 sm:space-y-6 lg:space-y-8">
    {[1, 2, 3].map((i) => (
      <div
        key={i}
        className="grid grid-cols-1 gap-4 rounded-card border border-border-subtle bg-surface-raised p-card shadow-card lg:grid-cols-2 lg:gap-6"
      >
        {/* Left Side - Image Skeleton */}
        <div className="flex items-center justify-center overflow-hidden">
          <div className="h-64 w-full animate-pulse rounded-card bg-border-subtle lg:h-80" />
        </div>

        {/* Right Side - Order Details Skeleton */}
        <div className="flex flex-col justify-between">
          {/* Order Header */}
          <div>
            <div className="h-3 w-1/2 animate-pulse rounded-control bg-border-subtle sm:h-4" />
            <div className="mt-2 h-5 w-3/4 animate-pulse rounded-control bg-border-subtle sm:h-6" />
            <div className="mt-3 flex items-center justify-between border-b pb-3 sm:mt-4 sm:pb-4">
              <div className="h-5 w-20 animate-pulse rounded-control bg-border-subtle sm:h-6 sm:w-24" />
              <div className="h-3 w-16 animate-pulse rounded-control bg-border-subtle sm:h-4" />
            </div>
          </div>

          {/* Order Tracking */}
          <div className="mt-4 sm:mt-6">
            <div className="mb-3 h-4 w-32 animate-pulse rounded-control bg-border-subtle sm:h-5" />
            <div className="space-y-3 sm:space-y-4">
              {[1, 2, 3].map((j) => (
                <div key={j} className="flex items-start gap-2 sm:gap-3">
                  <div className="mt-1 h-2.5 w-2.5 flex-shrink-0 animate-pulse rounded-full bg-border-strong sm:h-3 sm:w-3" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="h-3 w-24 animate-pulse rounded-control bg-border-subtle sm:h-4" />
                    <div className="h-2 w-32 animate-pulse rounded-control bg-border-subtle sm:h-3" />
                  </div>
                  <div className="h-2 w-16 animate-pulse rounded-control bg-border-subtle sm:h-3" />
                </div>
              ))}
            </div>
          </div>

          {/* Order Actions */}
          <div className="mt-4 flex gap-3 sm:mt-6">
            <div className="h-9 flex-1 animate-pulse rounded-control bg-border-subtle sm:h-10" />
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

export default Page;
