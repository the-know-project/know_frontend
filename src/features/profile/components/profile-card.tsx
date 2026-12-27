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
      className="rounded-pill text-text-secondary hover:text-action-surface focus-visible:ring-action-surface inline-flex items-center gap-1 transition focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isLiked ? (
        <IconThumbUpFilled
          width={15}
          height={15}
          className="text-action-surface"
          aria-hidden="true"
        />
      ) : (
        <IconThumbUp
          width={15}
          height={15}
          className="text-text-muted"
          aria-hidden="true"
        />
      )}
      <span className="font-body text-caption text-text-secondary font-light">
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
              className="text-text-inverse font-bold"
              selectClassName="font-body font-light min-h-9 rounded-control border border-border-inverse bg-surface-inverse/85 px-2 text-caption text-text-inverse shadow-floating backdrop-blur-md transition duration-200 hover:bg-surface-inverse focus:border-text-inverse focus:outline-none"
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
                className="focus-visible:ring-action-surface absolute inset-0 z-0 block h-full w-full focus-visible:ring-4 focus-visible:outline-none focus-visible:ring-inset"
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
                <span className="font-body pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pt-8 pb-3 text-left text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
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
        <div className="mt-4 flex w-full min-w-0 flex-col gap-2.5">
          <div className="flex min-w-0 items-baseline justify-between gap-3">
            <h3 className="font-heading text-heading-4 text-text-primary min-w-0 truncate font-semibold capitalize">
              {title}
            </h3>
            {isListed && price !== undefined && (
              <CurrencyPrice
                amount={price}
                sourceCurrency={currency ?? "NGN"}
                targetCurrency={displayCurrency}
                rates={ratesQuery.data?.rates}
                className="font-heading text-body-sm text-text-primary shrink-0 font-semibold"
              />
            )}
          </div>
          <div className="flex min-w-0 items-center justify-between gap-3">
            <p className="font-body text-caption text-text-muted min-w-0 truncate font-light">
              {createdAt}
            </p>
            <div className="flex shrink-0 items-center gap-3">
              <span className="font-body text-caption text-text-secondary inline-flex items-center gap-1 font-light">
                <IconEye
                  width={15}
                  height={15}
                  className="text-text-muted"
                  aria-hidden="true"
                />
                {formatViewCount(views)}
              </span>
              {showLikeControl && (
                <ProfileCardLikeButton
                  assetId={id}
                  title={title}
                  initialLikeCount={likeCount}
                />
              )}
              {showEditControls && (
                <button
                  type="button"
                  onClick={onEditPost}
                  aria-label={`Edit ${title}`}
                  title={`Edit ${title}`}
                  className="text-text-secondary hover:bg-surface-subtle hover:text-text-primary focus-visible:ring-action-surface inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  <IconPencil
                    width={16}
                    height={16}
                    className="text-text-muted"
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProfileCard;
