"use client";
import {
  IconEye,
  IconPencil,
  IconThumbUp,
  IconThumbUpFilled,
} from "@tabler/icons-react";
import Image from "next/image";
import { formatViewCount } from "@/src/utils/number-format";
import { useAssetLike } from "@/src/features/explore/hooks/use-asset-like";
import { useRoleStore } from "../../auth/state/store";
import ProfileEditToggle from "./profile-edit-toggle";
import { useIsEditProfileToggled } from "../artist/store/artist-profile.store";
import { BlankProfilePicture } from "@/src/constants/constants";
import { isImageKitUrl } from "@/src/utils/image-url";
import { useState, useEffect } from "react";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import { CurrencyPrice } from "@/src/features/currency/components/currency-price";
import { CurrencySelector } from "@/src/features/currency/components/currency-selector";
import type { FiatCurrency } from "@/src/features/currency/types/currency.types";
import { logger } from "@/src/utils/logger";

interface IProfileCard {
  id: number | string;
  title: string;
  views: string | number;
  createdAt: string;
  image: string;
  role?: string;
  currency?: string;
  price?: number | string;

  isListed: boolean;
  isPrivacyToggled?: boolean;
  onClick?: () => void;
  onEditPost?: () => void;
  showEditControls?: boolean;
  onAddToCollection?: () => void;
  showLikeControl?: boolean;
  likeCount?: number;
}

interface ProfileCardLikeButtonProps {
  assetId: string | number;
  title: string;
  initialLikeCount: number;
}

const ProfileCardLikeButton = ({
  assetId,
  title,
  initialLikeCount,
}: ProfileCardLikeButtonProps) => {
  const { isLiked, likeCount, toggleLike, isLoading } = useAssetLike({
    assetId,
    initialLikeCount,
  });

  return (
    <button
      type="button"
      onClick={() => void toggleLike()}
      disabled={isLoading}
      aria-pressed={isLiked}
      aria-label={`${isLiked ? "Unlike" : "Like"} ${title}`}
      title={`${isLiked ? "Unlike" : "Like"} ${title}`}
      className="inline-flex items-center gap-1 rounded-full text-neutral-600 transition hover:text-[#1E3A8A] focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isLiked ? (
        <IconThumbUpFilled
          width={15}
          height={15}
          className="text-[#1E3A8A]"
          aria-hidden="true"
        />
      ) : (
        <IconThumbUp
          width={15}
          height={15}
          className="text-neutral-500"
          aria-hidden="true"
        />
      )}
      <span className="font-grotesk text-xs font-light text-neutral-600">
        {formatViewCount(likeCount)}
      </span>
    </button>
  );
};

const ProfileCard: React.FC<IProfileCard> = ({
  id,
  title,
  views,
  createdAt,
  image,
  currency,
  price,
  isListed,
  isPrivacyToggled = false,
  onClick,
  onEditPost,
  showEditControls = true,
  onAddToCollection,
  showLikeControl = false,
  likeCount = 0,
}) => {
  const role = useRoleStore((state) => state.role);
  const isEditProfileToggled = useIsEditProfileToggled(id as string);
  const ratesQuery = useCurrencyRates();
  const [displayCurrency, setDisplayCurrency] = useState<FiatCurrency>(
    currency === "USD" || currency === "NGN" || currency === "EUR"
      ? currency
      : "NGN",
  );

  useEffect(() => {
    if (currency === "USD" || currency === "NGN" || currency === "EUR") {
      +setDisplayCurrency(currency);
    }
  }, [currency]);

  return (
    <article className="relative mt-3 flex w-full min-w-0 flex-col sm:mt-4">
      <div className="absolute top-3 left-3 z-20">
        {showEditControls && role === "ARTIST" && (
          <ProfileEditToggle
            image={image}
            id={id as string}
            currency={currency}
            isListed={isListed}
            isPrivacyToggled={isPrivacyToggled}
            onEditPost={onEditPost}
            onAddToCollection={onAddToCollection}
          />
        )}
      </div>
      {isListed &&
        price !== undefined &&
        (currency === "USD" || currency === "NGN" || currency === "EUR") && (
          <div className="absolute top-3 right-3 z-20">
            <CurrencySelector
              value={displayCurrency}
              onChange={setDisplayCurrency}
              className="font-bold text-white"
              selectClassName="font-grotesk min-h-9 rounded-lg border border-white/70 bg-neutral-950/75 px-2 text-xs text-white shadow-lg shadow-black/20 backdrop-blur-md transition duration-200 hover:bg-neutral-900 focus:border-white focus:outline-none"
            />
          </div>
        )}
      <div className="flex min-w-0 flex-col">
        <div className="artwork-oak-frame group relative w-full shadow-lg transition-transform duration-300 hover:-translate-y-0.5 active:scale-[0.99]">
          <div className="artwork-oak-mat aspect-[3/4] w-full overflow-hidden">
            {onClick ? (
              <button
                type="button"
                onClick={onClick}
                aria-label={`View details for ${title}`}
                className="absolute inset-0 z-0 block h-full w-full focus-visible:ring-4 focus-visible:ring-indigo-500 focus-visible:outline-none focus-visible:ring-inset"
              >
                <Image
                  src={image || BlankProfilePicture}
                  unoptimized={isImageKitUrl(image)}
                  alt={title ? `Artwork: ${title}` : "Artwork"}
                  quality={90}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
                  className={`object-contain transition-transform duration-300 select-none ${
                    showEditControls && isEditProfileToggled ? "blur-xs" : ""
                  }`}
                />
                <span className="font-grotesk pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pt-8 pb-3 text-left text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  View artwork
                </span>
              </button>
            ) : (
              <Image
                src={image || BlankProfilePicture}
                unoptimized={isImageKitUrl(image)}
                alt={title ? `Artwork: ${title}` : "Artwork"}
                quality={90}
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
                className={`object-contain transition-transform duration-300 select-none ${
                  showEditControls && isEditProfileToggled ? "blur-xs" : ""
                }`}
              />
            )}
          </div>
        </div>
        <div className="mt-3 flex w-full min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col items-start">
            <h3 className="font-helvetica w-full truncate text-neutral-900 capitalize">
              {title}
            </h3>
            <p className="font-grotesk mt-0.5 text-xs font-light text-neutral-500">
              {createdAt}
            </p>
            {isListed && price !== undefined && (
              <div className="mt-2">
                <CurrencyPrice
                  amount={price}
                  sourceCurrency={currency ?? "NGN"}
                  targetCurrency={displayCurrency}
                  rates={ratesQuery.data?.rates}
                  className="font-grotesk text-sm font-medium text-neutral-800"
                />
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1">
                <IconEye width={15} height={15} className="text-neutral-500" />
                <p className="font-grotesk text-xs font-light text-neutral-600">
                  {formatViewCount(views)}
                </p>
              </div>
              {showLikeControl && (
                <ProfileCardLikeButton
                  assetId={id}
                  title={title}
                  initialLikeCount={likeCount}
                />
              )}
            </div>

            {showEditControls && (
              <button
                type="button"
                onClick={onEditPost}
                aria-label={`Edit ${title}`}
                className="font-grotesk inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
              >
                <IconPencil
                  width={15}
                  height={15}
                  className="text-neutral-500"
                />
                <span className="font-grotesk font-light">Edit</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProfileCard;
