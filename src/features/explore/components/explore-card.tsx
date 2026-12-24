"use client";

import { formatViewCount } from "@/src/utils/number-format";
import {
  IconShoppingCart,
  IconShoppingCartFilled,
  IconThumbUp,
  IconThumbUpFilled,
} from "@tabler/icons-react";
import Image from "next/image";
import { useEffect, useMemo } from "react";
import { useCart } from "../../cart/hooks/use-cart";
import { useCartHydration } from "../../cart/state/cart.store";
import { useAssetLike } from "../hooks/use-asset-like";
import { useToggleExploreContent } from "../state/explore-content.store";
import { ShoppingCart } from "lucide-react";
import { useTokenStore } from "../../auth/state/store";
import { selectUserId } from "../../auth/state/selectors/token.selectors";
import { isImageKitUrl } from "@/src/utils/image-url";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";

interface ExploreCardProps {
  id: number | string;
  userId: string;
  artistName: string;
  artName: string;
  artWork: string;
  highResUrl: string;
  extraUrls?: string[];
  highResExtraUrls?: string[];
  price: number;
  currency?: string;
  size: {
    width?: number;
    height?: number;
    depth?: number;
    diameter?: number;
    aspectRatio?: string;
    weight?: number;
    weightUnit?: string;
    dimensionUnit?: string;
  };
  numOfViews: number;
  createdAt: Date;
  artistImage: string;
  likeCount: number;
  isListed: boolean;
  role: string;
  description: string | null;
  categories: string[];
  tags: string[] | undefined;
  onArtistClick?: () => void;
}

const ExploreCard: React.FC<ExploreCardProps> = ({
  id,
  userId,
  artistName,
  price,
  currency,
  size,
  numOfViews,
  createdAt,
  artName,
  artWork,
  highResUrl,
  extraUrls,
  highResExtraUrls,
  description,
  artistImage,
  likeCount,
  isListed,
  role,
  categories,
  tags,
  onArtistClick,
}) => {
  const isCartHydrated = useCartHydration();

  const {
    isLiked,
    likeCount: currentLikeCount,
    toggleLike,
    isLoading,
  } = useAssetLike({
    assetId: id,
    initialLikeCount: likeCount,
  });

  const toggleExploreContent = useToggleExploreContent();
  const artistId = useTokenStore(selectUserId);

  const showCartButton = useMemo(() => {
    return isCartHydrated && role.toLowerCase() === "buyer" && isListed;
  }, [isCartHydrated, role, isListed]);

  const { isItemInCart, toggleCart } = useCart({
    ctx: {
      fileId: id as string,
      price: price,
      quantity: 1,
      url: artWork,
    },
    enabled: showCartButton,
  });

  const processAddToCart = (userId: string, artistId: string) => {
    if (userId === artistId) {
      toast("Invalid action", {
        icon: <ToastIcon />,
        description: (
          <ToastDescription
            description={`Can not add your own artwork to the cart`}
          />
        ),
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

      return;
    }

    toggleCart();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable Ctrl+S, Ctrl+Shift+I, F12, etc.
      if (
        (e.ctrlKey && e.key === "s") ||
        (e.ctrlKey && e.shiftKey && e.key === "I") ||
        e.key === "F12"
      ) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    return false;
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.preventDefault();
    return false;
  };

  return (
    <section
      className="explore_card_wrapper transition-all"
      onContextMenu={handleContextMenu}
    >
      <div className="artwork-oak-frame group relative flex w-full flex-col shadow-lg transition-transform duration-300 hover:-translate-y-0.5 active:scale-[0.99]">
        <div className="artwork-oak-mat relative aspect-[3/4] w-full overflow-hidden">
          <Image
            src={highResUrl || artWork}
            unoptimized={isImageKitUrl(highResUrl || artWork)}
            alt="Artwork"
            quality={100}
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
            className="cursor-pointer object-contain transition-transform duration-300 select-none"
            onClick={() => {
              const viewportPosition = {
                scrollY: window.scrollY,
                viewportHeight: window.innerHeight,
              };
              toggleExploreContent(
                id as string,
                {
                  id: id as string,
                  userId: userId,
                  artName,
                  artWorkUrl: artWork,
                  highResUrl,
                  extraUrls,
                  highResExtraUrls,
                  description,
                  creatorProfileUrl: artistImage,
                  creatorName: artistName,
                  categories,
                  tags,
                  price: price,
                  currency,
                  size: size,
                  numOfLikes: likeCount,
                  numOfViews: numOfViews,
                  numOfComments: 0,
                  isListed: isListed,
                  createdAt: createdAt,
                },
                viewportPosition,
              );
            }}
            priority
          />
        </div>

        {highResExtraUrls && highResExtraUrls.length > 0 && (
          <div className="font-heading absolute top-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-border-inverse bg-action-surface/30 text-caption font-black tracking-wider text-text-inverse shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-105 active:scale-95">
            <p>{highResExtraUrls.length}</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onArtistClick}
            aria-label={`View ${artistName}'s profile`}
            className="explore_logo_wrapper rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
            disabled={!onArtistClick}
          >
            <Image
              src={artistImage}
              alt="logo"
              width={30}
              height={30}
              className="rounded-full object-cover object-center select-none"
              style={{
                userSelect: "none",
              }}
              onContextMenu={handleContextMenu}
              onDragStart={handleDragStart}
            />
          </button>

          <div className="flex flex-col items-start">
            <p className="font-heading text-body text-text-primary capitalize sm:text-body-lg">
              {artistName}
            </p>
            <h3 className="font-body text-body-sm font-normal text-text-primary underline">
              {artName}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {showCartButton && (
            <button
              onClick={() => processAddToCart(artistId!, userId)}
              className="group"
            >
              {isCartHydrated && isItemInCart ? (
                <IconShoppingCartFilled
                  width={30}
                  height={30}
                  className="text-action-surface transition-all duration-200 group-hover:scale-105 group-active:scale-95"
                />
              ) : (
                <IconShoppingCart
                  width={30}
                  height={30}
                  className="text-text-muted transition-all duration-200 group-hover:scale-105 group-active:scale-95"
                />
              )}
            </button>
          )}
          <button
            onClick={toggleLike}
            disabled={isLoading}
            className="transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-50"
          >
            {isLiked ? (
              <IconThumbUpFilled
                width={30}
                height={30}
                className="text-action-surface"
              />
            ) : (
              <IconThumbUp
                width={30}
                height={30}
                className="text-text-muted"
              />
            )}
          </button>

          <p className="font-body text-body font-bold text-text-primary">
            {formatViewCount(currentLikeCount)}
          </p>
        </div>
      </div>
    </section>
  );
};

export default ExploreCard;
