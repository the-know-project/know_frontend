"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRoleStore, useTokenStore } from "@/src/features/auth/state/store";
import {
  ArrowLeft,
  DollarSign,
  Eye,
  Heart,
  Images,
  Tag,
  TrendingUp,
} from "lucide-react";
import { IconThumbUp } from "@tabler/icons-react";
import { ROUTE_PATHS } from "@/src/features/auth/data/route.path";
import ArtDetails from "@/src/shared/components/art-details";
import type { IExploreContent } from "@/src/shared/hooks/interface/shared.interface";
import { useToggleExploreContent } from "@/src/features/explore/state/explore-content.store";
import { useSharedCollection } from "../hooks/use-shared-collection";
import type { SharedCollectionAsset } from "../dto/collection-link.dto";
import TextEffectWithExit from "@/src/shared/components/animate-text";
import { useEffect, useState } from "react";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import { CurrencyPrice } from "@/src/features/currency/components/currency-price";
import { CurrencySelector } from "@/src/features/currency/components/currency-selector";
import type { FiatCurrency } from "@/src/features/currency/types/currency.types";
import { sumConvertedCurrencyAmounts } from "@/src/features/currency/utils/currency.utils";
import CollectionNotificationPortal from "./collection-notification-portal";
import CollectionAddToCartButton from "./collection-add-to-cart-button";
import CollectionPaymentNotice from "./collection-payment-notice";
import CollectionExternalLinksManager from "./collection-external-links-manager";
import CollectionExternalLinksRow from "./collection-external-links-row";

interface SharedCollectionViewProps {
  token: string;
}

function formatCount(value: number) {
  return new Intl.NumberFormat().format(value);
}

function isFiatCurrency(
  value: string | null | undefined,
): value is FiatCurrency {
  return value === "USD" || value === "NGN" || value === "EUR";
}

function formatMetricCount(value: number | undefined, singular: string) {
  const count = Number(value ?? 0);
  return `${count.toLocaleString()} ${count === 1 ? singular : `${singular}s`}`;
}

export default function SharedCollectionView({
  token,
}: SharedCollectionViewProps) {
  const router = useRouter();
  const viewer = useTokenStore((state) => state.user);
  const isAuthenticated = useTokenStore((state) => state.isAuthenticated);
  const activeRole = useRoleStore((state) => state.role);
  const toggleExploreContent = useToggleExploreContent();
  const collectionQuery = useSharedCollection(token);
  const collection = collectionQuery.data?.data;
  const currencyRatesQuery = useCurrencyRates();
  const [displayCurrency, setDisplayCurrency] = useState<FiatCurrency>("USD");
  const [externalLinksDialogOpen, setExternalLinksDialogOpen] = useState(false);
  const displayAssetPriceTotal =
    collection && isFiatCurrency(collection.currency)
      ? sumConvertedCurrencyAmounts(
          collection.assets.map((asset) => ({
            amount: asset.artPrice ?? 0,
            currency: asset.artCurrency ?? "NGN",
          })),
          displayCurrency,
          currencyRatesQuery.data?.rates,
        )
      : null;
  useEffect(() => {
    if (isFiatCurrency(collection?.currency)) {
      setDisplayCurrency(collection.currency);
    }
  }, [collection?.currency]);
  const isNotFound =
    (collectionQuery.error as { response?: { status?: number } } | null)
      ?.response?.status === 404;

  const requireLogin = () => router.push(ROUTE_PATHS.AUTH.LOGIN);

  if (collectionQuery.isLoading) {
    return (
      <main className="bg-surface-subtle px-page-gutter flex min-h-screen items-center justify-center">
        <TextEffectWithExit
          text="loading collection"
          style="!font-display items-center !text-text-secondary tracking-wider"
        />
      </main>
    );
  }

  if (isNotFound) {
    return (
      <main className="bg-surface-subtle px-page-gutter flex min-h-screen flex-col items-center justify-center gap-3 text-center">
        <h1 className="font-display text-heading-3 text-text-primary font-semibold tracking-wider">
          Collection not found
        </h1>
        <p className="body-copy-muted max-w-md">
          This public link may have been removed or replaced.
        </p>
        <Link href="/" className="app-button-action mt-2 py-2">
          Go to Know
        </Link>
      </main>
    );
  }

  if (collectionQuery.isError || !collection) {
    return (
      <main className="bg-surface-subtle px-page-gutter flex min-h-screen flex-col items-center justify-center gap-4 text-center">
        <p
          role="alert"
          className="font-display text-body-sm text-status-danger tracking-wider"
        >
          Could not load this shared collection.
        </p>
        <button
          type="button"
          onClick={() => void collectionQuery.refetch()}
          className="font-display rounded-control border-border-subtle bg-surface-raised text-body-sm text-text-secondary hover:bg-surface-subtle inline-flex min-h-11 items-center border px-4 tracking-wider"
        >
          Try again
        </button>
      </main>
    );
  }

  const creatorName =
    [collection.firstName, collection.lastName].filter(Boolean).join(" ") ||
    "Know Creator";
  const isCollectionOwner = Boolean(
    viewer?.id && collection.ownerId === viewer.id,
  );

  const openAssetDetails = (asset: SharedCollectionAsset) => {
    const content: IExploreContent = {
      id: asset.assetUrl,
      userId: "",
      creatorProfileUrl: collection.imageUrl ?? "",
      creatorName,
      artName: asset.artTitle,
      description: asset.artDescription,
      artWorkUrl: asset.assetUrl,
      highResUrl: asset.assetUrl,
      extraUrls: [],
      highResExtraUrls: [],
      categories: asset.artCategories ?? [],
      tags: asset.artTags ?? [],
      price: asset.artPrice ?? 0,
      currency: asset.artCurrency ?? "NGN",
      displayCurrency: isFiatCurrency(collection.currency)
        ? collection.currency
        : (asset.artCurrency ?? "NGN"),
      size: (asset.artSize as IExploreContent["size"] | null) ?? {},
      numOfLikes: asset.numOfLikes,
      numOfViews: asset.artViewCount ?? 0,
      numOfComments: 0,
      isListed: true,
      createdAt: asset.artCreatedAt
        ? new Date(asset.artCreatedAt)
        : new Date(collection.createdAt),
    };

    toggleExploreContent(content.id, content, {
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
    });
  };

  return (
    <main className="bg-surface-raised text-text-primary min-h-screen">
      <ArtDetails readOnly />
      <CollectionPaymentNotice />
      <header className="border-border-subtle bg-surface-raised px-page-gutter flex min-h-16 items-center justify-between border-b">
        <Link
          href="/"
          className="font-heading text-body-lg text-text-primary font-bold tracking-wide"
        >
          <Image
            src="/Know-Logo.png"
            alt="logo"
            width={50}
            height={50}
            className="object-contain object-center"
          />
        </Link>
        {!isAuthenticated && (
          <button
            type="button"
            onClick={requireLogin}
            className="font-display rounded-control border-border-subtle bg-surface-raised text-body-sm text-text-secondary hover:bg-surface-subtle min-h-10 border px-4 tracking-wider"
          >
            Sign in to interact
          </button>
        )}
      </header>

      <div className="group bg-border-subtle relative h-56 sm:h-72">
        {collection.bannerUrl && (
          <Image
            src={collection.bannerUrl}
            alt="Collection banner"
            fill
            priority
            sizes="100vw"
            style={{
              objectPosition: `${collection.bannerPositionX}% ${collection.bannerPositionY}%`,
            }}
            className="object-cover"
          />
        )}
        <Link
          href="/"
          aria-label="Back to collections"
          className="font-bebas absolute top-4 right-4 z-20 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-black/55 px-4 text-sm font-medium tracking-wider text-white shadow-md backdrop-blur transition hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Link>
      </div>

      <section className="page-container pb-section-compact relative z-10">
        <div className="relative -mt-12">
          <div className="rounded-card bg-border-strong relative h-24 w-24 shrink-0 overflow-hidden border-4 border-white shadow-sm">
            {collection.imageUrl && (
              <Image
                src={collection.imageUrl}
                alt="Collection profile image"
                fill
                sizes="96px"
                className="object-cover"
              />
            )}
          </div>
          <div className="mt-3 flex min-h-11 flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className="font-body text-body-sm text-text-muted capitalize">
                By {creatorName}
                {collection.username ? ` · @${collection.username}` : ""}
              </p>
              <p className="font-body text-caption text-text-muted uppercase">
                Published {new Date(collection.createdAt).toLocaleDateString()}
              </p>
            </div>
            <button
              type="button"
              onClick={requireLogin}
              aria-label="Sign in to like collection"
              className="text-status-danger hover:text-status-danger/80 focus-visible:ring-status-danger ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-1 py-1 transition focus-visible:ring-2 focus-visible:outline-none"
            >
              <Heart
                aria-hidden="true"
                className="text-status-danger h-5 w-5"
              />
              <span className="font-body text-caption sm:text-body-sm font-bold uppercase">
                {formatMetricCount(collection.numOfLikes, "like")}
              </span>
            </button>
            <CollectionNotificationPortal
              target={{ publicLinkToken: token }}
              isAuthenticated={isAuthenticated}
              isOwner={false}
              viewerId={viewer?.id}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_280px]">
          <div>
            <h1 className="font-heading text-heading-1 text-text-primary font-bold">
              {collection.title}
            </h1>
            <p className="font-body text-body-sm text-text-secondary mt-3 font-light whitespace-pre-wrap">
              {collection.description}
            </p>
            {collection.tags?.length ? (
              <div
                className="rounded-card bg-surface-subtle mt-3 flex w-full flex-wrap items-center gap-2 px-3 py-3"
                aria-label="Collection tags"
              >
                {collection.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-display rounded-pill border-border-subtle bg-surface-raised text-caption text-text-secondary inline-flex min-h-8 items-center gap-2 border px-3 py-1 font-medium tracking-widest"
                  >
                    <Tag
                      className="text-text-muted h-4 w-4"
                      aria-hidden="true"
                    />
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
            <CollectionExternalLinksRow
              links={collection.externalLinks ?? []}
              isOwner={isCollectionOwner}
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
              activeRole={activeRole}
              isAuthenticated={isAuthenticated}
              viewerId={viewer?.id}
            />
          </div>

          <aside className="rounded-card bg-surface-subtle text-body-sm p-4 font-medium">
            <div className="text-text-secondary flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2">
                <Images
                  aria-hidden="true"
                  className="text-action-surface h-4 w-4"
                />
                <span className="font-body text-caption text-text-secondary sm:text-body-sm uppercase">
                  {formatMetricCount(collection.numOfArt, "asset")}
                </span>
              </div>
              <span aria-hidden="true" className="text-text-muted">
                ·
              </span>
              <div className="flex items-center gap-2">
                <Eye aria-hidden="true" className="text-status-info h-4 w-4" />
                <span className="font-body text-caption text-text-secondary sm:text-body-sm uppercase">
                  {formatMetricCount(collection.numOfViews, "view")}
                </span>
              </div>
            </div>
            <p className="mt-5 flex items-center gap-2 lg:mt-10">
              <DollarSign
                aria-hidden="true"
                className="text-status-success h-4 w-4"
              />
              <span className="font-heading text-body-sm text-text-secondary capitalize">
                Collection price:{" "}
                <CurrencyPrice
                  amount={collection.price ?? 0}
                  sourceCurrency={collection.currency ?? "USD"}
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
              <span className="font-heading text-body-sm text-text-secondary capitalize">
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
              <span className="font-heading text-body-sm text-text-secondary capitalize">
                Completed sales:{" "}
                <CurrencyPrice
                  amount={collection.completedSalesVolume}
                  sourceCurrency={collection.currency ?? "USD"}
                  targetCurrency={displayCurrency}
                  rates={currencyRatesQuery.data?.rates}
                  className="inline-flex font-medium"
                />
              </span>
            </p>
            <button
              type="button"
              onClick={requireLogin}
              className="app-button-action mt-5 w-full py-2"
            >
              Sign in to view artist profile
            </button>
          </aside>
        </div>

        <section
          className="relative mt-10 flex w-full flex-col gap-2 lg:mt-20"
          aria-label="Collection artwork"
        >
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
          {collection.assets.length ? (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {collection.assets.map((asset) => (
                <article
                  key={`${asset.assetUrl}-${asset.artTitle}`}
                  className="relative min-w-0"
                >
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
                          amount={asset.artPrice ?? 0}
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
                    <div className="flex shrink-0 items-center gap-2">
                      <div
                        className="font-body text-caption text-text-muted inline-flex items-center gap-1"
                        aria-label={`${formatCount(asset.artViewCount)} views`}
                      >
                        <Eye
                          className="text-text-muted h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        {formatCount(asset.artViewCount)}
                      </div>
                      <button
                        type="button"
                        onClick={requireLogin}
                        aria-label={`Sign in to like ${asset.artTitle}`}
                        className="text-text-secondary hover:text-action-surface focus-visible:ring-action-surface inline-flex items-center gap-1 rounded-full px-2 py-1 transition focus-visible:ring-2 focus-visible:outline-none"
                      >
                        <IconThumbUp
                          className="text-text-muted h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span className="font-body text-caption text-text-muted">
                          {formatCount(asset.numOfLikes)}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="body-copy-muted py-16 text-center">
              This collection has no assets yet.
            </p>
          )}
        </section>
      </section>
      {isCollectionOwner && (
        <CollectionExternalLinksManager
          collectionId={collection.id}
          links={collection.externalLinks ?? []}
          open={externalLinksDialogOpen}
          onClose={() => setExternalLinksDialogOpen(false)}
          onChanged={() => void collectionQuery.refetch()}
        />
      )}
    </main>
  );
}
