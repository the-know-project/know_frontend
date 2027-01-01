"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  DollarSign,
  Ellipsis,
  Eye,
  Heart,
  Images,
  ImagePlus,
  Pencil,
  Tag,
  Trash2,
  TrendingUp,
  Plus,
  X,
  SlidersHorizontal,
  Share2,
  Link2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { IconThumbUp, IconThumbUpFilled } from "@tabler/icons-react";
import { useRoleStore, useTokenStore } from "@/src/features/auth/state/store";
import ArtDetails from "@/src/shared/components/art-details";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import type { IExploreContent } from "@/src/shared/hooks/interface/shared.interface";
import { useAssetLike } from "@/src/features/explore/hooks/use-asset-like";
import { useToggleExploreContent } from "@/src/features/explore/state/explore-content.store";
import { formatViewCount } from "@/src/utils/number-format";
import AssetPickerDialog from "./asset-picker-dialog";
import { useCollection } from "../hooks/use-collection";
import { useRemoveAssetFromCollection } from "../hooks/use-remove-asset-from-collection";
import { useUpdateCollection } from "../hooks/use-update-collection";
import { useToggleCollectionLike } from "../hooks/use-toggle-collection-like";
import { useTrackCollectionView } from "../hooks/use-track-collection-view";
import TextEffectWithExit from "@/src/shared/components/animate-text";
import { useGetCategories } from "@/src/features/personalize/hooks";
import UploadCanvas, {
  type UploadAssetForEdit,
} from "@/src/features/upload/components/upload-canvas";
import type { CollectionAsset } from "../types/collection.types";
import CollectionPublicLinkDialog from "./collection-public-link-dialog";
import CollectionNotificationPortal from "./collection-notification-portal";
import CollectionAddToCartButton from "./collection-add-to-cart-button";
import CollectionPaymentNotice from "./collection-payment-notice";
import CollectionExternalLinksManager from "./collection-external-links-manager";
import CollectionExternalLinksRow from "./collection-external-links-row";
import CollectionDescription from "./collection-description";

import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import { CurrencyPrice } from "@/src/features/currency/components/currency-price";
import { CurrencySelector } from "@/src/features/currency/components/currency-selector";
import {
  convertCurrencyAmount,
  sumConvertedCurrencyAmounts,
} from "@/src/features/currency/utils/currency.utils";
import {
  getCollectionMutationErrorMessage,
  showCollectionMutationLoading,
  showCollectionMutationResult,
} from "../utils/collection-toast";

interface Props {
  collectionId: string;
}

type FiatCurrency = "USD" | "NGN" | "EUR";

const isFiatCurrency = (
  value: string | null | undefined,
): value is FiatCurrency =>
  value === "USD" || value === "NGN" || value === "EUR";

interface CollectionAssetLikeButtonProps {
  assetId: string;
  artTitle: string;
  initialLikeCount: number;
}

function CollectionAssetLikeButton({
  assetId,
  artTitle,
  initialLikeCount,
}: CollectionAssetLikeButtonProps) {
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
      aria-label={`${isLiked ? "Unlike" : "Like"} ${artTitle}`}
      title={`${isLiked ? "Unlike" : "Like"} ${artTitle}`}
      className="rounded-pill text-text-secondary hover:text-action-surface focus-visible:ring-action-surface inline-flex items-center gap-1 px-2 py-1 transition focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isLiked ? (
        <IconThumbUpFilled
          width={20}
          height={20}
          className="text-action-surface"
          aria-hidden="true"
        />
      ) : (
        <IconThumbUp
          width={20}
          height={20}
          className="text-text-muted"
          aria-hidden="true"
        />
      )}
      <span className="font-grotesk text-xs font-semibold">
        {formatViewCount(likeCount)}
      </span>
    </button>
  );
}

interface CollectionAssetActionsToggleProps {
  assetId: string;
  assetTitle: string;
  disabled: boolean;
  onEdit: () => void;
  onRemove: () => void;
}

function CollectionAssetActionsToggle({
  assetId,
  assetTitle,
  disabled,
  onEdit,
  onRemove,
}: CollectionAssetActionsToggleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const toggleRef = useRef<HTMLDivElement>(null);
  const menuId = `collection-asset-actions-${assetId}`;

  const closeMenu = () => {
    setIsOpen(false);
    setConfirmDelete(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        toggleRef.current &&
        !toggleRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setConfirmDelete(false);
      }
    };

    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div
      ref={toggleRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") closeMenu();
      }}
    >
      <button
        type="button"
        onClick={() => {
          if (isOpen) setConfirmDelete(false);
          setIsOpen((open) => !open);
        }}
        disabled={disabled}
        aria-label={isOpen ? "Close asset actions" : "Open asset actions"}
        aria-expanded={isOpen}
        aria-controls={menuId}
        className="group border-border-inverse bg-surface-inverse/85 text-text-inverse shadow-floating hover:bg-surface-inverse focus-visible:ring-text-inverse focus-visible:ring-offset-surface-inverse flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border backdrop-blur-md transition duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Ellipsis className="h-5 w-5 transition-transform group-hover:rotate-90" />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={menuId}
            aria-label="Collection asset actions"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="rounded-panel border-border-subtle bg-surface-raised/95 text-text-primary shadow-floating absolute top-12 left-0 z-40 w-60 origin-top-left overflow-hidden border p-1.5 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between px-3 pt-2 pb-2">
              <div>
                <p className="font-display text-caption text-text-muted tracking-[0.12em] uppercase">
                  Collection asset
                </p>
                <p className="font-body text-caption text-text-muted mt-0.5">
                  Manage this asset
                </p>
              </div>
            </div>

            {confirmDelete ? (
              <div className="rounded-card bg-status-danger/10 space-y-2 p-3">
                <p className="font-display text-caption text-status-danger font-semibold tracking-wider">
                  Remove this asset?
                </p>
                <p className="font-body text-caption text-status-danger leading-4">
                  “{assetTitle}” will be removed from this collection.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="font-display rounded-control border-status-danger/30 bg-surface-raised text-caption text-text-secondary hover:bg-status-danger/10 focus-visible:outline-status-danger flex min-h-9 flex-1 items-center justify-center gap-1 border font-semibold tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <X className="h-3.5 w-3.5" /> Keep it
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRemove();
                      closeMenu();
                    }}
                    className="font-display rounded-control bg-status-danger-surface text-caption hover:bg-status-danger-surface/90 focus-visible:outline-status-danger flex min-h-9 flex-1 items-center justify-center gap-1 font-semibold tracking-wider text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onEdit();
                    closeMenu();
                  }}
                  className="font-body rounded-control text-body-sm hover:bg-surface-subtle focus-visible:bg-surface-subtle flex min-h-10 w-full items-center gap-3 px-3 text-left font-medium capitalize transition-colors focus-visible:outline-none"
                >
                  <Pencil className="text-text-muted h-4 w-4" />
                  <span>Edit asset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="font-body rounded-control text-body-sm text-status-danger hover:bg-status-danger/10 focus-visible:bg-status-danger/10 flex min-h-10 w-full items-center gap-3 px-3 text-left font-medium capitalize transition-colors focus-visible:outline-none"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Remove from collection</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CollectionDetail({ collectionId }: Props) {
  const router = useRouter();
  const viewer = useTokenStore((state) => state.user);
  const isAuthenticated = useTokenStore((state) => state.isAuthenticated);
  const role = useRoleStore((state) => state.role);
  const viewerId = viewer?.id;
  const [title, setTitle] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [tags, setTags] = useState<string[] | null>(null);
  const [collectionCurrency, setCollectionCurrency] =
    useState<FiatCurrency>("USD");
  const [collectionPrice, setCollectionPrice] = useState("");
  const [displayCurrency, setDisplayCurrency] = useState<FiatCurrency>("USD");
  const [tagInput, setTagInput] = useState("");
  const [tagInputOpen, setTagInputOpen] = useState(false);
  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [bannerPositionX, setBannerPositionX] = useState<number | null>(null);
  const [bannerPositionY, setBannerPositionY] = useState<number | null>(null);
  const bannerInput = useRef<HTMLInputElement>(null);
  const profileInput = useRef<HTMLInputElement>(null);
  const trackedViewId = useRef<string | null>(null);
  const [assetPickerOpen, setAssetPickerOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<UploadAssetForEdit | null>(
    null,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [availabilityFilter, setAvailabilityFilter] = useState<boolean | null>(
    null,
  );
  const [dateSort, setDateSort] = useState<"latest" | "oldest" | null>(null);
  const [priceTier, setPriceTier] = useState<
    "middle" | "high" | "premium" | null
  >(null);
  const [publicLinkDialogOpen, setPublicLinkDialogOpen] = useState(false);
  const [externalLinksDialogOpen, setExternalLinksDialogOpen] = useState(false);
  const collectionQuery = useCollection(collectionId);
  const currencyRatesQuery = useCurrencyRates();
  const categoriesQuery = useGetCategories();
  const collection = collectionQuery.data?.data;
  const displayAssetPriceTotal =
    collection && isFiatCurrency(collection.currency)
      ? sumConvertedCurrencyAmounts(
          (collection.assetData ?? []).map((asset) => ({
            amount: asset.artPrice,
            currency: asset.artCurrency ?? "NGN",
          })),
          displayCurrency,
          currencyRatesQuery.data?.rates,
        )
      : null;
  const collectionLike = useToggleCollectionLike();
  const trackView = useTrackCollectionView();
  useEffect(() => {
    if (!collection || trackedViewId.current === collection.id) return;
    trackedViewId.current = collection.id;
    trackView.mutate({ collectionId: collection.id });
  }, [collection?.id, trackView.mutate]);
  useEffect(() => {
    if (collection) setTags(collection.tags ?? []);
  }, [collection?.id, collection?.tags]);
  useEffect(() => {
    if (collection) {
      const price = collection.price ?? "";
      const numericPrice = Number(price);
      setCollectionPrice(
        price && Number.isFinite(numericPrice)
          ? numericPrice.toFixed(2)
          : price,
      );
    }
  }, [collection?.id, collection?.price]);
  useEffect(() => {
    if (isFiatCurrency(collection?.currency)) {
      setCollectionCurrency(collection.currency);
      setDisplayCurrency(collection.currency);
    }
  }, [collection?.currency]);
  const owner = Boolean(
    collection && viewerId && collection.ownerId === viewerId,
  );
  const canManagePublicLink = Boolean(owner && role === "ARTIST");
  const collectionTags = tags ?? collection?.tags ?? [];
  const displayedTags =
    collectionTags.length > 0 ? collectionTags : ["Know Creator"];
  const update = useUpdateCollection();
  const removeAsset = useRemoveAssetFromCollection();
  const toggleExploreContent = useToggleExploreContent();

  const hasActiveAssetFilters =
    selectedCategories.length > 0 ||
    availabilityFilter !== null ||
    dateSort !== null ||
    priceTier !== null;
  const visibleAssets = collection
    ? collection.assetData
        .filter((asset) => {
          if (
            selectedCategories.length > 0 &&
            !asset.artCategories?.some((category) =>
              selectedCategories.includes(category),
            )
          ) {
            return false;
          }
          if (
            availabilityFilter !== null &&
            Boolean(asset.isArtListed ?? true) !== availabilityFilter
          ) {
            return false;
          }
          const price = Number(asset.artPrice);
          if (priceTier === "middle" && !(price >= 50 && price <= 500)) {
            return false;
          }
          if (priceTier === "high" && !(price > 500 && price < 1500)) {
            return false;
          }
          if (priceTier === "premium" && !(price >= 1500)) {
            return false;
          }
          return true;
        })
        .sort((first, second) => {
          if (!dateSort) return 0;
          const firstDate = new Date(
            first.artCreatedAt ?? collection.createdAt,
          ).getTime();
          const secondDate = new Date(
            second.artCreatedAt ?? collection.createdAt,
          ).getTime();
          return dateSort === "latest"
            ? secondDate - firstDate
            : firstDate - secondDate;
        })
    : [];

  useEffect(() => {
    if (!bannerImage) {
      setBannerPreview(null);
      return;
    }
    const url = URL.createObjectURL(bannerImage);
    setBannerPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [bannerImage]);

  useEffect(() => {
    if (!profileImage) {
      setProfilePreview(null);
      return;
    }
    const url = URL.createObjectURL(profileImage);
    setProfilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [profileImage]);

  if (collectionQuery.isLoading)
    return (
      <main className="body-copy-muted flex items-center justify-center p-10 text-center">
        <TextEffectWithExit
          text="loading collection"
          style="!font-display items-center !text-text-secondary tracking-wider"
        />
      </main>
    );

  if (collectionQuery.isError || !collection)
    return (
      <main className="font-display text-text-secondary flex items-center justify-center p-10 text-center tracking-wider">
        Collection could not be loaded.
      </main>
    );

  const formatMetricCount = (value: number | undefined, singular: string) => {
    const count = Number(value ?? 0);
    return `${count.toLocaleString()} ${count === 1 ? singular : `${singular}s`}`;
  };

  const removeCollectionAsset = (fileId: string, artTitle: string) => {
    const toastId = toast.loading(`Removing ${artTitle} from collection`, {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });
    removeAsset.mutate(
      { collectionId, fileId },
      {
        onSuccess: () => {
          toast.success("Asset removed from collection", {
            id: toastId,
            icon: <ToastIcon />,
            description: (
              <ToastDescription
                description={`Removed “${artTitle}” from your collection.`}
              />
            ),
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
        },
        onError: (error) => {
          toast("Could not remove asset from collection", {
            id: toastId,
            icon: <ToastIcon />,
            description: (
              <ToastDescription
                description={
                  error instanceof Error ? error.message : "Please try again."
                }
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
        },
      },
    );
  };

  const editCollectionAsset = (asset: CollectionAsset) => {
    setEditingAsset({
      fileId: asset.fileId,
      name: asset.artTitle,
      description: asset.artDescription ?? "",
      size: {
        width: asset.artSize?.width,
        height: asset.artSize?.height,
        depth: asset.artSize?.depth,
        diameter: asset.artSize?.diameter,
        length: asset.artSize?.length,
        weight: asset.artSize?.weight ?? 0,
        aspectRatio: asset.artSize?.aspectRatio,
        weightUnit: asset.artSize?.weightUnit,
        dimensionUnit: asset.artSize?.dimensionUnit,
      },
      categories: asset.artCategories ?? [],
      tags: asset.artTags ?? [],
      isPrivacyToggled: asset.isArtPrivacyToggled ?? false,
      url: asset.assetUrl,
    });
  };

  const openAssetDetails = (asset: (typeof collection.assetData)[number]) => {
    const content: IExploreContent = {
      id: asset.fileId,
      userId: asset.artistId || collection.ownerId,
      creatorProfileUrl: asset.artistProfileUrl || collection.imageUrl || "",
      creatorName: `${collection.firstName} ${collection.lastName}`.trim(),
      artName: asset.artTitle,
      description: asset.artDescription ?? null,
      artWorkUrl: asset.assetUrl,
      highResUrl: asset.assetUrl,
      extraUrls: [],
      highResExtraUrls: [],
      categories: asset.artCategories || [],
      tags: asset.artTags || [],
      price: asset.artPrice,
      currency: asset.artCurrency ?? "NGN",
      displayCurrency: isFiatCurrency(collection.currency)
        ? collection.currency
        : (asset.artCurrency ?? "NGN"),
      size: asset.artSize || {},
      numOfLikes: asset.numOfLikes,
      numOfViews: asset.artViewCount || 0,
      numOfComments: 0,
      isListed: asset.isArtListed ?? true,
      createdAt: asset.artCreatedAt
        ? new Date(asset.artCreatedAt)
        : new Date(collection.createdAt),
    };

    toggleExploreContent(asset.fileId, content, {
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
    });
  };

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const toastId = showCollectionMutationLoading("Saving collection changes");
    update.mutate(
      {
        collectionId,
        title: title ?? collection.title,
        description: description ?? collection.description ?? "",
        tags: tags ?? collection.tags ?? [],
        price: collectionPrice || undefined,
        bannerImage,
        profileImage,
        bannerPositionX: bannerPositionX ?? collection.bannerPositionX ?? 50,
        bannerPositionY: bannerPositionY ?? collection.bannerPositionY ?? 50,
        currency:
          isFiatCurrency(collection.currency) &&
          collectionCurrency !== collection.currency
            ? collectionCurrency
            : undefined,
      },
      {
        onSuccess: () => {
          setBannerImage(null);
          setProfileImage(null);
          setBannerPositionX(null);
          setBannerPositionY(null);
          showCollectionMutationResult(
            toastId,
            "success",
            "Collection saved",
            "Your collection changes were saved.",
          );
        },
        onError: (error) => {
          showCollectionMutationResult(
            toastId,
            "error",
            "Could not save collection",
            getCollectionMutationErrorMessage(error),
          );
        },
      },
    );
  };

  const handleCollectionCurrencyChange = (nextCurrency: FiatCurrency) => {
    if (nextCurrency === collectionCurrency) return;

    const priceToConvert = collectionPrice.trim() || collection.price;
    const conversion = convertCurrencyAmount(
      priceToConvert,
      collectionCurrency,
      nextCurrency,
      currencyRatesQuery.data?.rates,
    );

    if (!conversion.converted || !Number.isFinite(Number(conversion.amount))) {
      void currencyRatesQuery.refetch();
      toast.error(
        "Could not convert the collection price. Please try again when exchange rates are available.",
      );
      return;
    }

    setCollectionPrice(Number(conversion.amount).toFixed(2));
    setCollectionCurrency(nextCurrency);
  };

  const handlePrivacyToggle = (isPrivacyToggled: boolean) => {
    update.mutate({
      collectionId,
      title: collection.title,
      description: collection.description ?? "",
      tags: collection.tags ?? [],
      bannerPositionX: collection.bannerPositionX ?? 50,
      bannerPositionY: collection.bannerPositionY ?? 50,
      isPrivacyToggled,
    });
  };

  const addTag = () => {
    const tag = tagInput.trim();
    const currentTags = tags ?? collection.tags ?? [];
    if (tag && !currentTags.includes(tag)) setTags([...currentTags, tag]);
    setTagInput("");
    setTagInputOpen(false);
  };

  const tagsContent = (
    <div
      className="rounded-card bg-surface-subtle mt-3 flex w-full flex-wrap items-center gap-2 px-3 py-3"
      aria-label="Collection tags"
    >
      {displayedTags.map((tag, index) => (
        <motion.span
          key={tag}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: 0.35,
            delay: Math.min(index, 8) * 0.12,
            ease: "easeOut",
          }}
          className="font-display rounded-pill border-border-subtle bg-surface-raised text-caption text-text-secondary inline-flex min-h-8 items-center gap-2 border px-3 py-1 font-medium tracking-widest"
        >
          <Tag className="text-text-muted h-4 w-4" aria-hidden="true" />
          {tag}
          {owner && collectionTags.includes(tag) && (
            <button
              type="button"
              aria-label={`Remove ${tag} tag`}
              onClick={() =>
                setTags(collectionTags.filter((item) => item !== tag))
              }
              className="text-text-muted hover:bg-border-subtle hover:text-text-primary rounded-full p-1 transition"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </motion.span>
      ))}
      {owner && (
        <>
          <motion.button
            type="button"
            aria-label="Add collection tag"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.35,
              delay: Math.min(displayedTags.length, 8) * 0.12,
              ease: "easeOut",
            }}
            onClick={() => setTagInputOpen((open) => !open)}
            className="border-border-strong text-text-secondary hover:bg-surface-raised inline-flex h-8 w-8 items-center justify-center rounded-full border border-dashed"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </motion.button>
          {tagInputOpen && (
            <div className="flex min-w-0 gap-2">
              <input
                autoFocus
                aria-label="New collection tag"
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Tag name"
                className="app-form-control-compact h-9 w-36 min-w-0 px-3 py-1"
              />
              <button
                type="button"
                disabled={!tagInput.trim()}
                onClick={addTag}
                className="font-display rounded-control bg-action-surface text-caption hover:bg-action-surface-hover px-3 tracking-wider text-white disabled:opacity-50"
              >
                Add
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <main className="bg-surface-raised text-text-primary min-h-screen">
      <CollectionPaymentNotice />
      <div className="group bg-border-subtle relative h-56 sm:h-72">
        {(bannerPreview || collection.bannerUrl) && (
          <Image
            src={bannerPreview || collection.bannerUrl!}
            alt="Collection banner"
            fill
            unoptimized={Boolean(bannerPreview)}
            style={{
              objectPosition: `${bannerPositionX ?? collection.bannerPositionX ?? 50}% ${bannerPositionY ?? collection.bannerPositionY ?? 50}%`,
            }}
            className="object-cover"
          />
        )}
        {owner && (
          <>
            <input
              ref={bannerInput}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) =>
                setBannerImage(event.target.files?.[0] ?? null)
              }
            />
            <button
              type="button"
              onClick={() => bannerInput.current?.click()}
              className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/15 text-white opacity-100 transition hover:bg-black/30 focus-visible:bg-black/30 focus-visible:outline-none sm:bg-black/0 sm:opacity-0 sm:hover:opacity-100 sm:focus-visible:opacity-100"
              aria-label="Choose collection banner image"
            >
              <span className="font-bebas flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-sm tracking-wider">
                <Camera className="h-4 w-4" />
                {bannerPreview || collection.bannerUrl
                  ? "Change banner"
                  : "Add banner"}
              </span>
            </button>
          </>
        )}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Back to collections"
            className="font-bebas inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-black/55 px-4 text-sm font-medium tracking-wider text-white shadow-md backdrop-blur transition hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          {canManagePublicLink && (
            <button
              type="button"
              onClick={() => setPublicLinkDialogOpen(true)}
              className="font-bebas inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-black/55 px-4 text-sm font-medium tracking-wider text-white shadow-md backdrop-blur transition hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Manage link
            </button>
          )}
          {owner && (
            <button
              type="button"
              onClick={() => setExternalLinksDialogOpen(true)}
              className="font-bebas inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-black/55 px-4 text-sm font-medium tracking-wider text-white shadow-md backdrop-blur transition hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              External links
            </button>
          )}
        </div>
      </div>
      <section className="page-container pb-section-compact relative z-10">
        <div
          className={`relative -mt-12 ${owner ? "flex items-end gap-4" : ""}`}
        >
          <div className="rounded-card bg-border-strong relative h-24 w-24 shrink-0 overflow-hidden border-4 border-white shadow-sm">
            {(profilePreview || collection.imageUrl) && (
              <Image
                src={profilePreview || collection.imageUrl!}
                alt="Collection profile image"
                fill
                unoptimized={Boolean(profilePreview)}
                className="object-cover"
              />
            )}
            {owner && (
              <>
                <input
                  ref={profileInput}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) =>
                    setProfileImage(event.target.files?.[0] ?? null)
                  }
                />
                <button
                  type="button"
                  onClick={() => profileInput.current?.click()}
                  aria-label="Choose collection profile image"
                  className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/35 text-white opacity-100 transition hover:bg-black/50 focus-visible:bg-black/50 focus-visible:outline-none sm:bg-black/0 sm:opacity-0 sm:hover:bg-black/50 sm:hover:opacity-100 sm:focus-visible:bg-black/50 sm:focus-visible:opacity-100"
                >
                  <Camera className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          {owner ? (
            <>
              <div className="pb-2">
                <p className="font-body text-body-sm text-text-muted capitalize">
                  By {collection.firstName} {collection.lastName}
                  {collection.username ? ` · @${collection.username}` : ""}
                </p>
                <p className="font-body text-caption text-text-muted uppercase">
                  Published{" "}
                  {new Date(collection.createdAt).toLocaleDateString()}
                </p>
              </div>
              <CollectionNotificationPortal
                target={{ collectionId: collection.id }}
                isAuthenticated={isAuthenticated}
                isOwner={owner}
                viewerId={viewerId}
              />
            </>
          ) : (
            <div className="mt-3 flex min-h-11 items-center gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-body text-body-sm text-text-muted capitalize">
                  By {collection.firstName} {collection.lastName}
                  {collection.username ? ` · @${collection.username}` : ""}
                </p>
                <p className="font-body text-caption text-text-muted uppercase">
                  Published{" "}
                  {new Date(collection.createdAt).toLocaleDateString()}
                </p>
              </div>
              <motion.button
                type="button"
                disabled={collectionLike.isPending}
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                onClick={() =>
                  collectionLike.mutate({
                    collectionId,
                    isLiked: Boolean(collection.isLikedByUser),
                  })
                }
                aria-pressed={Boolean(collection.isLikedByUser)}
                aria-label={
                  collection.isLikedByUser
                    ? "Unlike collection"
                    : "Like collection"
                }
                className="text-status-danger hover:text-status-danger/80 focus-visible:ring-status-danger inline-flex shrink-0 items-center gap-1.5 rounded-full px-1 py-1 transition focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
              >
                <Heart
                  aria-hidden="true"
                  className={`h-5 w-5 ${collection.isLikedByUser ? "fill-status-danger text-status-danger" : "text-status-danger"}`}
                />
                <span className="font-body text-caption sm:text-body-sm font-bold uppercase">
                  {formatMetricCount(collection.numOfLikes, "like")}
                </span>
              </motion.button>
              <CollectionNotificationPortal
                target={{ collectionId: collection.id }}
                isAuthenticated={isAuthenticated}
                isOwner={owner}
                viewerId={viewerId}
              />
            </div>
          )}
        </div>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_280px]">
          <div>
            {owner ? (
              <form className="space-y-3" onSubmit={save}>
                <input
                  aria-label="Collection title"
                  className="app-form-control app-form-control-heading"
                  value={title ?? collection.title}
                  onChange={(event) => setTitle(event.target.value)}
                />
                <textarea
                  aria-label="Collection description"
                  maxLength={10000}
                  className="app-form-control app-form-control-compact min-h-28 resize-y font-light"
                  rows={5}
                  value={description ?? collection.description ?? ""}
                  onChange={(event) => setDescription(event.target.value)}
                />
                {tagsContent}
                {isFiatCurrency(collection.currency) && (
                  <label className="font-heading rounded-control border-border-subtle text-body-sm text-text-text-primary block items-center gap-2 border p-3">
                    Collection currency
                    <select
                      value={collectionCurrency}
                      onChange={(event) =>
                        handleCollectionCurrencyChange(
                          event.target.value as FiatCurrency,
                        )
                      }
                      className="app-form-control mt-2 min-h-10"
                    >
                      <option value="USD">USD</option>
                      <option value="NGN">NGN</option>
                      <option value="EUR">EUR</option>
                    </select>
                    <span className="font-body text-caption text-text-muted mt-1 block">
                      Sets the default display currency for this collection and
                      its assets.
                    </span>
                  </label>
                )}
                <label className="font-heading rounded-control border-border-subtle text-body-sm text-text-primary block border p-3">
                  Collection price
                  <input
                    aria-label="Collection price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={collectionPrice}
                    onChange={(event) => setCollectionPrice(event.target.value)}
                    className="app-form-control mt-2 min-h-10 font-light"
                  />
                </label>
                <div className="rounded-control bg-surface-subtle grid gap-3 p-3 sm:grid-cols-2">
                  <label className="font-body text-caption text-text-secondary uppercase">
                    Horizontal banner position:{" "}
                    {bannerPositionX ?? collection.bannerPositionX ?? 50}%
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={
                        bannerPositionX ?? collection.bannerPositionX ?? 50
                      }
                      onChange={(event) =>
                        setBannerPositionX(Number(event.target.value))
                      }
                      style={{
                        background: `linear-gradient(to right, var(--action-surface) ${bannerPositionX ?? collection.bannerPositionX ?? 50}%, var(--border-strong) ${bannerPositionX ?? collection.bannerPositionX ?? 50}%)`,
                      }}
                      className="ios-range-slider mt-2 block w-full"
                    />
                  </label>
                  <label className="font-body text-caption text-text-secondary uppercase">
                    Vertical banner position:{" "}
                    {bannerPositionY ?? collection.bannerPositionY ?? 50}%
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={
                        bannerPositionY ?? collection.bannerPositionY ?? 50
                      }
                      onChange={(event) =>
                        setBannerPositionY(Number(event.target.value))
                      }
                      style={{
                        background: `linear-gradient(to right, var(--action-surface) ${bannerPositionY ?? collection.bannerPositionY ?? 50}%, var(--border-strong) ${bannerPositionY ?? collection.bannerPositionY ?? 50}%)`,
                      }}
                      className="ios-range-slider mt-2 block w-full"
                    />
                  </label>
                </div>
                <div className="rounded-control border-border-subtle border p-3">
                  <label className="font-heading text-body-sm text-text-primary flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={collection.isPrivacyToggled}
                      disabled={update.isPending}
                      onChange={(event) =>
                        handlePrivacyToggle(event.target.checked)
                      }
                      className="accent-action-surface h-5 w-5"
                      aria-label="Keep this collection private"
                    />
                    Keep this collection private
                  </label>
                  <p className="font-body text-caption text-text-muted mt-1 leading-5">
                    Private collections are hidden from public listings and
                    detail. Each asset keeps its own visibility setting.
                  </p>
                </div>
                <button
                  className="app-button-action py-2 tracking-widest transition-transform hover:scale-105 active:scale-95"
                  disabled={update.isPending}
                >
                  {update.isPending ? "Saving…" : "Save"}
                </button>
                {update.isError && (
                  <p className="font-body text-body-sm text-status-danger">
                    Could not save changes.
                  </p>
                )}
              </form>
            ) : (
              <>
                <h1 className="font-heading text-heading-2 text-text-primary font-bold">
                  {collection.title}
                </h1>
                <CollectionDescription
                  key={collection.description ?? ""}
                  description={collection.description}
                />
                {tagsContent}
              </>
            )}
            <CollectionExternalLinksRow
              links={collection.externalLinks ?? []}
              isOwner={owner}
              onAdd={() => setExternalLinksDialogOpen(true)}
              onManage={() => setExternalLinksDialogOpen(true)}
            />
            <CollectionAddToCartButton
              collectionId={collection.id}
              ownerId={collection.ownerId}
              price={collection.price}
              currency={collection.currency}
              title={collection.title}
              imageUrl={collection.imageUrl}
              bannerUrl={collection.bannerUrl}
              artistFirstName={collection.firstName}
              artistLastName={collection.lastName}
              activeRole={role}
              isAuthenticated={isAuthenticated}
              viewerId={viewerId}
            />
          </div>
          <aside className="rounded-card bg-surface-subtle text-body-sm p-4 font-medium">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.12 } },
              }}
              className="text-text-secondary flex flex-wrap items-center gap-2"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex items-center gap-2"
              >
                <Images
                  aria-hidden="true"
                  className="text-action-surface h-4 w-4"
                />
                <span className="font-body text-caption text-text-secondary sm:text-body-sm uppercase">
                  {formatMetricCount(collection.numOfArt, "asset")}
                </span>
              </motion.div>
              <span aria-hidden="true" className="text-text-muted">
                ·
              </span>
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex items-center gap-2"
              >
                <Eye aria-hidden="true" className="text-status-info h-4 w-4" />
                <span className="font-body text-caption text-text-secondary sm:text-body-sm uppercase">
                  {formatMetricCount(collection.numOfViews, "view")}
                </span>
              </motion.div>
              <span aria-hidden="true" className="text-text-muted">
                ·
              </span>
              {owner && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="flex items-center gap-2"
                >
                  <Heart
                    aria-hidden="true"
                    className="text-status-danger h-4 w-4"
                  />
                  <span className="font-body text-caption text-text-secondary sm:text-body-sm uppercase">
                    {formatMetricCount(collection.numOfLikes, "like")}
                  </span>
                </motion.div>
              )}
            </motion.div>
            {collectionLike.isError && (
              <p
                role="alert"
                className="font-display text-caption text-status-danger mt-2 tracking-wider"
              >
                Could not update the collection like. Please try again.
              </p>
            )}
            <p className="mt-5 flex items-center gap-2 lg:mt-10">
              <DollarSign
                aria-hidden="true"
                className="text-status-success h-4 w-4"
              />
              <span className="font-heading text-body-sm text-text-primary capitalize">
                Collection price:{" "}
                <CurrencyPrice
                  amount={collection.price}
                  sourceCurrency={collection.currency}
                  targetCurrency={displayCurrency}
                  rates={currencyRatesQuery.data?.rates}
                  className="inline-flex font-medium"
                />
              </span>
            </p>
            <p className="mt-2 flex items-center gap-2">
              <Images
                aria-hidden="true"
                className="text-action-surface h-4 w-4"
              />
              <span className="font-heading text-body-sm text-text-primary capitalize">
                Asset price total:{" "}
                {displayAssetPriceTotal === null ? (
                  <span className="font-medium normal-case">
                    Unavailable for mixed or unsupported currencies
                  </span>
                ) : (
                  <CurrencyPrice
                    amount={displayAssetPriceTotal}
                    sourceCurrency={displayCurrency}
                    targetCurrency={displayCurrency}
                    rates={currencyRatesQuery.data?.rates}
                    className="inline-flex font-medium"
                  />
                )}
              </span>
            </p>
            <p className="mt-2 flex items-center gap-2">
              <TrendingUp
                aria-hidden="true"
                className="text-status-warning h-4 w-4"
              />
              <span className="font-heading text-body-sm text-text-primary capitalize">
                Completed sales:{" "}
                <CurrencyPrice
                  amount={collection.completedSalesVolume}
                  sourceCurrency={collection.currency}
                  targetCurrency={displayCurrency}
                  rates={currencyRatesQuery.data?.rates}
                  className="inline-flex font-medium"
                />
              </span>
            </p>
          </aside>
        </div>
        <section
          aria-label="Filter collection assets"
          className="mt-section-compact lg:mt-section relative flex w-full flex-col gap-2"
        >
          <div
            className={
              owner
                ? "grid w-full grid-cols-[minmax(0,1fr)_max-content] items-center justify-between gap-y-2 md:grid-cols-[max-content_minmax(0,1fr)_max-content] md:gap-x-5"
                : "flex w-full flex-col items-start gap-2"
            }
          >
            {owner && (
              <button
                type="button"
                onClick={() => setAssetPickerOpen(true)}
                className="font-display rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover lg:text-body col-start-1 row-start-1 inline-flex min-h-9 w-fit items-center justify-center gap-1 px-2 py-1 font-normal tracking-wider whitespace-nowrap text-white transition-transform duration-300 hover:scale-105 active:scale-95 lg:px-3 lg:py-2"
              >
                <ImagePlus className="h-3.5 w-3.5 lg:h-5 lg:w-5" />
                Add assets
              </button>
            )}
            <div
              className={`scrollbar-hide w-full min-w-0 overflow-x-auto ${owner ? "col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1 md:w-auto" : ""}`}
            >
              <div className="flex min-w-fit items-center gap-2 px-1">
                {(categoriesQuery.data?.data ?? []).map((category) => {
                  const selected = selectedCategories.includes(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setSelectedCategories((current) =>
                          selected
                            ? current.filter((item) => item !== category)
                            : [...current, category],
                        )
                      }
                      className={`font-display group rounded-control border-border-strong text-body-sm lg:text-body inline-flex w-fit flex-shrink-0 border px-2 py-1 font-normal tracking-wider text-nowrap capitalize transition-all duration-300 hover:scale-105 active:scale-95 lg:px-3 lg:py-2 ${selected ? "border-action-surface bg-action-surface text-white" : "text-text-secondary"}`}
                    >
                      {category}
                    </button>
                  );
                })}
                {categoriesQuery.isError && (
                  <p className="font-display text-body-sm text-status-danger tracking-wider">
                    Categories could not be loaded.
                  </p>
                )}
              </div>
            </div>
            <div
              className={
                owner
                  ? "col-start-2 row-start-1 justify-self-end md:col-start-3 md:row-start-1"
                  : "flex w-full items-center justify-between"
              }
            >
              {!owner && hasActiveAssetFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategories([]);
                    setAvailabilityFilter(null);
                    setDateSort(null);
                    setPriceTier(null);
                  }}
                  className="font-display rounded-control text-body-sm text-action-strong hover:text-action-hover min-h-9 px-2 tracking-wider underline underline-offset-2"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
                className={`font-display rounded-control bg-action-surface text-body-sm hover:bg-action-surface-hover lg:text-body inline-flex min-h-9 w-fit items-center justify-center gap-1 px-2 py-1 font-normal tracking-wider whitespace-nowrap text-white transition-transform duration-300 hover:scale-105 active:scale-95 lg:px-3 lg:py-2 ${owner ? "" : "ml-auto"}`}
              >
                <SlidersHorizontal
                  className="h-3.5 w-3.5 text-white lg:h-5 lg:w-5"
                  aria-hidden="true"
                />
                Filter
              </button>
            </div>
          </div>
          {owner && hasActiveAssetFilters && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategories([]);
                  setAvailabilityFilter(null);
                  setDateSort(null);
                  setPriceTier(null);
                }}
                className="font-display rounded-control text-body-sm text-action-strong hover:text-action-hover min-h-9 px-2 tracking-wider underline underline-offset-2"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Filters and sorting */}
          <AnimatePresence initial={false}>
            {filtersOpen && (
              <motion.div
                key="collection-filters"
                initial={{ opacity: 0, height: 0, y: -12 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.28, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <motion.div className="scrollbar-hide flex w-full flex-row items-start justify-between gap-6 overflow-x-auto py-1">
                  <motion.fieldset
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: { opacity: 0, x: 12 },
                      visible: {
                        opacity: 1,
                        x: 0,
                        transition: { duration: 0.22 },
                      },
                    }}
                    className="flex flex-shrink-0 flex-col items-start"
                  >
                    <legend className="font-body text-body-sm text-text-primary mb-2 font-semibold">
                      Availability
                    </legend>
                    <div className="flex items-center gap-[3px] sm:gap-2">
                      {[
                        { label: "For Sale", value: true },
                        { label: "Not For Sale", value: false },
                      ].map(({ label, value }) => (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={availabilityFilter === value}
                          onClick={() =>
                            setAvailabilityFilter((current) =>
                              current === value ? null : value,
                            )
                          }
                          className={`font-display rounded-control text-caption sm:text-body-sm flex flex-shrink-0 items-center px-2.5 py-2 tracking-wider whitespace-nowrap transition-all duration-300 ${availabilityFilter === value ? "bg-action-surface text-white" : "bg-surface-subtle text-text-secondary hover:bg-border-subtle"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </motion.fieldset>
                  <motion.fieldset
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: { opacity: 0, x: 12 },
                      visible: {
                        opacity: 1,
                        x: 0,
                        transition: { duration: 0.22 },
                      },
                    }}
                    className="flex flex-shrink-0 flex-col items-start"
                  >
                    <legend className="font-body text-body-sm text-text-primary mb-2 font-semibold">
                      Date added
                    </legend>
                    <div className="flex items-center gap-[3px] sm:gap-2">
                      {[
                        { label: "Latest", value: "latest" },
                        { label: "Oldest", value: "oldest" },
                      ].map(({ label, value }) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={dateSort === value}
                          onClick={() =>
                            setDateSort((current) =>
                              current === value
                                ? null
                                : (value as "latest" | "oldest"),
                            )
                          }
                          className={`font-display rounded-control text-caption sm:text-body-sm flex flex-shrink-0 items-center px-2.5 py-2 tracking-wider whitespace-nowrap transition-all duration-300 ${dateSort === value ? "bg-action-surface text-white" : "bg-surface-subtle text-text-secondary hover:bg-border-subtle"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </motion.fieldset>
                  <motion.fieldset
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: { opacity: 0, x: 12 },
                      visible: {
                        opacity: 1,
                        x: 0,
                        transition: { duration: 0.22 },
                      },
                    }}
                    className="flex flex-shrink-0 flex-col items-start"
                  >
                    <legend className="font-body text-body-sm text-text-primary mb-2 font-semibold">
                      Price
                    </legend>
                    <div className="flex items-center gap-[3px] sm:gap-2">
                      {[
                        { label: "$50–$500", value: "middle" },
                        { label: "Over $500–under $1,500", value: "high" },
                        { label: "$1,500 or more", value: "premium" },
                      ].map(({ label, value }) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={priceTier === value}
                          onClick={() =>
                            setPriceTier((current) =>
                              current === value
                                ? null
                                : (value as "middle" | "high" | "premium"),
                            )
                          }
                          className={`font-display rounded-control text-caption sm:text-body-sm flex flex-shrink-0 items-center px-2.5 py-2 tracking-wider whitespace-nowrap transition-all duration-300 ${priceTier === value ? "bg-action-surface text-white" : "bg-surface-subtle text-text-secondary hover:bg-border-subtle"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </motion.fieldset>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {isFiatCurrency(collection.currency) && (
          <div className="rounded-card border-border-subtle bg-surface-subtle mt-5 flex flex-wrap items-center justify-between gap-3 border px-4 py-3">
            <p className="font-body text-caption text-text-secondary sm:text-body-sm">
              Choose how prices appear across this collection.
            </p>
            <CurrencySelector
              value={displayCurrency}
              onChange={setDisplayCurrency}
              className="font-heading text-body-sm text-text-primary"
            />
            {currencyRatesQuery.isError && (
              <p
                role="status"
                className="font-body text-caption text-status-warning w-full"
              >
                Exchange rates are unavailable; prices remain in their listed
                currencies.
              </p>
            )}
          </div>
        )}

        {removeAsset.isError && (
          <p
            role="alert"
            className="font-display text-body-sm text-status-danger mt-4 tracking-wider"
          >
            Could not remove this asset from the collection. Please try again.
          </p>
        )}

        {/* Asset Grid */}
        {visibleAssets.length ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleAssets.map((asset) => (
              <article key={asset.fileId} className="relative min-w-0">
                {owner && (
                  <div className="absolute top-3 left-3 z-20">
                    <CollectionAssetActionsToggle
                      assetId={asset.fileId}
                      assetTitle={asset.artTitle}
                      disabled={removeAsset.isPending}
                      onEdit={() => editCollectionAsset(asset)}
                      onRemove={() =>
                        removeCollectionAsset(asset.fileId, asset.artTitle)
                      }
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => openAssetDetails(asset)}
                  aria-label={`View details for ${asset.artTitle}`}
                  className="artwork-oak-frame group focus-visible:ring-action-surface relative block w-full cursor-pointer border-0 text-left shadow-lg transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.99]"
                >
                  <div className="artwork-oak-mat aspect-[3/4] w-full overflow-hidden">
                    {asset.assetUrl && (
                      <Image
                        src={asset.assetUrl}
                        alt={asset.artTitle}
                        fill
                        sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
                        className="object-contain transition-transform duration-300 select-none"
                      />
                    )}
                  </div>
                </button>
                <div className="flex items-center justify-between gap-3 p-3">
                  <div>
                    <h2 className="font-heading text-body-lg text-text-primary font-semibold">
                      {asset.artTitle}
                    </h2>
                    <p className="font-body text-caption text-text-muted font-light uppercase">
                      <CurrencyPrice
                        amount={asset.artPrice}
                        sourceCurrency={asset.artCurrency ?? "NGN"}
                        targetCurrency={
                          isFiatCurrency(collection.currency)
                            ? displayCurrency
                            : isFiatCurrency(asset.artCurrency)
                              ? asset.artCurrency
                              : "USD"
                        }
                        rates={currencyRatesQuery.data?.rates}
                      />
                    </p>
                  </div>
                  <CollectionAssetLikeButton
                    assetId={asset.fileId}
                    artTitle={asset.artTitle}
                    initialLikeCount={asset.numOfLikes}
                  />
                </div>
              </article>
            ))}
          </div>
        ) : collection.assetData.length ? (
          <p className="body-copy-muted py-16 text-center">
            No assets match these filters.
          </p>
        ) : (
          <p className="body-copy-muted py-16 text-center">
            This collection has no assets yet.
          </p>
        )}
      </section>
      {owner && assetPickerOpen && (
        <AssetPickerDialog
          artistId={collection.ownerId}
          collectionId={collectionId}
          existingAssetIds={collection.assetData.map((asset) => asset.fileId)}
          onClose={() => setAssetPickerOpen(false)}
        />
      )}
      {owner && editingAsset && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-white">
          <UploadCanvas
            key={editingAsset.fileId}
            mode="edit"
            asset={editingAsset}
            onCancel={() => setEditingAsset(null)}
            onComplete={() => {
              setEditingAsset(null);
              void collectionQuery.refetch();
            }}
          />
        </div>
      )}
      <CollectionPublicLinkDialog
        collectionId={collectionId}
        open={canManagePublicLink && publicLinkDialogOpen}
        onClose={() => setPublicLinkDialogOpen(false)}
      />
      {owner && (
        <CollectionExternalLinksManager
          collectionId={collectionId}
          links={collection.externalLinks ?? []}
          open={externalLinksDialogOpen}
          onClose={() => setExternalLinksDialogOpen(false)}
        />
      )}
      <ArtDetails />
    </main>
  );
}
