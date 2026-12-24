"use client";

import ArtDetails from "@/src/shared/components/art-details";
import { useEffect } from "react";
import { useBulkCartActions } from "../../cart/hooks/use-cart";
import { useFetchUserCart } from "../../cart/hooks/use-fetch-user-cart";
import { TCart } from "../../cart/types/cart.types";
import { useInfiniteScroll } from "../hooks/use-infinite-scroll";
import { useSimpleInfiniteAssets } from "../hooks/use-simple-infinite-assets";
import {
  useIsExploreContentToggled,
  useToggleExploreContent,
} from "../state/explore-content.store";
import { TAsset } from "../types/explore.types";
import ExploreCard from "./explore-card";
import { ExploreCardSkeletonGrid } from "./explore-card-skeleton";
import InfiniteLoadingIndicator from "./infinite-loading-indicator";
import { useCanFetchData } from "../../auth/hooks/use-optimized-auth";
import { useFetchUserFollowing } from "../../metrics/hooks/use-fetch-user-following";
import { useArtistPortalStore } from "../state/artist-portal.store";

interface ExploreCanvasProps {
  categories?: string[];
  filters?: {
    priceMin?: number;
    priceMax?: number;
    sortBy?: "latest" | "oldest";
    available?: boolean;
  };
  isInitialized?: boolean;
  isFollowing?: boolean;
}

const ExploreCanvasContent = ({
  categories = [],
  filters = {},
  isFollowing = false,
}: ExploreCanvasProps) => {
  const openArtistPortal = useArtistPortalStore(
    (state) => state.openArtistPortal,
  );
  const assetsHookResult = useSimpleInfiniteAssets({
    categories,
    filters,
    isFollowing,
    limit: 12,
  });

  const { isExploreContentToggled, toggledContentId, exploreContent } =
    useIsExploreContentToggled();
  const { following } = useFetchUserFollowing({
    limit: 20,
  });
  const toggleExploreContent = useToggleExploreContent();

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        isExploreContentToggled &&
        toggledContentId
      ) {
        toggleExploreContent(toggledContentId, exploreContent);
      }
    };

    if (isExploreContentToggled) {
      document.addEventListener("keydown", handleEscKey);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [isExploreContentToggled, toggledContentId, toggleExploreContent]);

  const cartActions = useBulkCartActions();
  const cartData = useFetchUserCart();

  const infiniteScrollResult = useInfiniteScroll({
    onLoadMore: assetsHookResult.loadMore,
    hasNextPage: assetsHookResult.hasNextPage,
    isLoadingMore: assetsHookResult.isLoadingMore,
    threshold: 200,
    enabled: true,
  });

  const {
    assets,
    isLoading,
    isLoadingMore,
    hasNextPage,
    error,
    isEmpty,
    canLoadMore,
    role,
  } = assetsHookResult;

  const { initCart } = cartActions;
  const { isLoading: isCartLoading, data: cartDataResult } = cartData;
  const { sentinelRef } = infiniteScrollResult;

  useEffect(() => {
    if (
      !isCartLoading &&
      cartDataResult &&
      typeof cartDataResult === "object" &&
      !Array.isArray(cartDataResult) &&
      "data" in cartDataResult &&
      cartDataResult.data
    ) {
      const transformedCartData = cartDataResult.data.map((item: TCart) => {
        const unitPrice = Number(
          item.unitPrice ?? item.price.replace(/[^\d.-]/g, ""),
        );
        const common = {
          quantity: item.quantity,
          price: Number.isFinite(unitPrice) ? unitPrice : 0,
          unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
          currency: item.currency,
          url: item.url ?? "/placeholder-art.jpg",
          title: item.title,
        };

        return item.itemType === "collection"
          ? {
              ...common,
              collectionId: item.collectionId,
              itemType: "collection" as const,
            }
          : {
              ...common,
              fileId: item.fileId,
              itemType: "asset" as const,
            };
      });

      initCart(transformedCartData);
    }
  }, [isCartLoading, cartDataResult, initCart]);

  if (isLoading && assets.length === 0) {
    return <ExploreCardSkeletonGrid />;
  }

  if (error) {
    return (
      <section className="flex w-full flex-col items-center justify-center py-20">
        <div className="text-center">
          <p className="font-display mb-4 text-body-lg tracking-wider text-status-danger">
            Something went wrong
          </p>
          <button
            onClick={() => window.location.reload()}
            className="app-button-action py-2"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  if (isEmpty) {
    return (
      <section className="flex w-full flex-col items-center justify-center py-20">
        <div className="text-center">
          <p className="body-copy-muted text-center tracking-wider">
            You've reached the end of the gallery
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center">
      <ArtDetails />
      <section className="flex w-full flex-col items-center justify-center">
        <div className="grid w-full grid-cols-1 gap-x-5 gap-y-[50px] pb-[4rem] md:grid-cols-2 lg:grid-cols-3">
          {assets.map((item: TAsset, index: number) => (
            <div
              key={item.fileId}
              className="motion-preset-expand motion-duration-700"
              style={{
                animationDelay: `${Math.min(index, 20) * 50}ms`,
              }}
            >
              <ExploreCard
                id={item.fileId}
                userId={item.userId}
                artWork={item.url}
                highResUrl={item.highResUrl}
                extraUrls={item.extraUrls}
                highResExtraUrls={item.highResExtraUrls}
                artName={item.fileName}
                description={item.description}
                artistImage={item.imageUrl}
                artistName={`${item.firstName} ${item.lastName}`}
                likeCount={item.numOfLikes}
                isListed={item.isListed}
                role={role!}
                categories={item.categories}
                tags={item.tags}
                price={item.price}
                currency={item.currency}
                size={item.size}
                numOfViews={item.numOfViews}
                createdAt={item.createdAt}
                onArtistClick={() => openArtistPortal(item.userId)}
              />
            </div>
          ))}
        </div>

        {isLoadingMore && <InfiniteLoadingIndicator className="mt-8" />}

        {/* Sentinel element for intersection observer */}
        {canLoadMore && (
          <div
            ref={sentinelRef}
            className="mt-8 flex h-10 w-full items-center justify-center"
          />
        )}

        {!hasNextPage && assets.length > 0 && (
          <div className="absolute right-0 bottom-0 left-0 w-full pt-[50px] text-center">
            <p className="body-copy-muted text-center tracking-wider">
              You've reached the end of the gallery
            </p>
          </div>
        )}
      </section>
    </section>
  );
};

const ExploreCanvas = (props: ExploreCanvasProps) => {
  const canFetch = useCanFetchData();

  if (!canFetch) {
    return <ExploreCardSkeletonGrid />;
  }
  return <ExploreCanvasContent {...props} />;
};

export default ExploreCanvas;
