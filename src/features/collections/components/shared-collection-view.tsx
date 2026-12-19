"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTokenStore } from "@/src/features/auth/state/store";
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
  const toggleExploreContent = useToggleExploreContent();
  const collectionQuery = useSharedCollection(token);
  const collection = collectionQuery.data?.data;
  const currencyRatesQuery = useCurrencyRates();
  const [displayCurrency, setDisplayCurrency] = useState<FiatCurrency>("USD");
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
      <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
        <TextEffectWithExit
          text="loading collection"
          style="!font-bebas items-center !text-neutral-600 tracking-wider"
        />
      </main>
    );
  }

  if (isNotFound) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-neutral-50 px-4 text-center">
        <h1 className="font-bebas text-2xl font-semibold tracking-wider text-neutral-900">
          Collection not found
        </h1>
        <p className="font-grotesk max-w-md text-sm text-neutral-600">
          This public link may have been removed or replaced.
        </p>
        <Link
          href="/"
          className="font-bebas mt-2 inline-flex min-h-11 items-center rounded-lg bg-[#1E3A8A] px-4 text-sm tracking-wider text-white"
        >
          Go to Know
        </Link>
      </main>
    );
  }

  if (collectionQuery.isError || !collection) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-50 px-4 text-center">
        <p
          role="alert"
          className="font-bebas text-sm tracking-wider text-red-600"
        >
          Could not load this shared collection.
        </p>
        <button
          type="button"
          onClick={() => void collectionQuery.refetch()}
          className="font-bebas inline-flex min-h-11 items-center rounded-lg border border-neutral-300 px-4 text-sm tracking-wider text-neutral-700"
        >
          Try again
        </button>
      </main>
    );
  }

  const creatorName =
    [collection.firstName, collection.lastName].filter(Boolean).join(" ") ||
    "Know Creator";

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
    <main className="min-h-screen bg-white text-neutral-900">
      <ArtDetails readOnly />
      <header className="flex min-h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-8">
        <Link
          href="/"
          className="font-helvetica text-lg font-bold tracking-wide"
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
            className="font-bebas min-h-10 rounded-lg border border-neutral-300 px-4 text-sm tracking-wider hover:bg-neutral-50"
          >
            Sign in to interact
          </button>
        )}
      </header>

      <div className="group relative h-56 bg-neutral-200 sm:h-72">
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

      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-12">
        <div className="relative -mt-12">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-neutral-300 shadow-sm">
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
              <p className="font-grotesk text-sm text-neutral-500 capitalize">
                By {creatorName}
                {collection.username ? ` · @${collection.username}` : ""}
              </p>
              <p className="font-grotesk text-xs text-neutral-500 uppercase">
                Published {new Date(collection.createdAt).toLocaleDateString()}
              </p>
            </div>
            <button
              type="button"
              onClick={requireLogin}
              aria-label="Sign in to like collection"
              className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-1 py-1 text-rose-600 transition hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
            >
              <Heart aria-hidden="true" className="h-5 w-5 text-rose-500" />
              <span className="font-grotesk text-xs font-bold uppercase lg:text-sm">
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
            <h1 className="font-helvetica text-3xl font-bold">
              {collection.title}
            </h1>
            <p className="font-grotesk mt-3 text-xs font-light whitespace-pre-wrap text-neutral-600 sm:text-sm">
              {collection.description}
            </p>
            {collection.tags?.length ? (
              <div
                className="mt-3 flex w-full flex-wrap items-center gap-2 rounded-xl bg-neutral-100 px-3 py-3"
                aria-label="Collection tags"
              >
                {collection.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-bebas inline-flex min-h-8 items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium tracking-widest text-neutral-700"
                  >
                    <Tag
                      className="h-4 w-4 text-neutral-500"
                      aria-hidden="true"
                    />
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <aside className="rounded-xl bg-neutral-100 p-4 text-sm font-medium">
            <div className="flex flex-wrap items-center gap-2 text-neutral-700">
              <div className="flex items-center gap-2">
                <Images aria-hidden="true" className="h-4 w-4 text-blue-600" />
                <span className="font-grotesk text-xs text-neutral-700 uppercase lg:text-sm">
                  {formatMetricCount(collection.numOfArt, "asset")}
                </span>
              </div>
              <span aria-hidden="true" className="text-neutral-300">
                ·
              </span>
              <div className="flex items-center gap-2">
                <Eye aria-hidden="true" className="h-4 w-4 text-sky-600" />
                <span className="font-grotesk text-xs text-neutral-700 uppercase lg:text-sm">
                  {formatMetricCount(collection.numOfViews, "view")}
                </span>
              </div>
            </div>
            <p className="mt-5 flex items-center gap-2 lg:mt-10">
              <DollarSign
                aria-hidden="true"
                className="h-4 w-4 text-emerald-600"
              />
              <span className="font-helvetica text-xs text-neutral-700 capitalize lg:text-sm">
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
              <Images aria-hidden="true" className="h-4 w-4 text-violet-600" />
              <span className="font-helvetica text-xs text-neutral-700 capitalize lg:text-sm">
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
                className="h-4 w-4 text-amber-600"
              />
              <span className="font-helvetica text-xs text-neutral-700 capitalize lg:text-sm">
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
              className="font-bebas mt-5 w-full rounded-lg bg-[#1E3A8A] px-3 py-2.5 text-sm tracking-wider text-white hover:bg-blue-900"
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
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
              <p className="font-grotesk text-xs text-neutral-600 sm:text-sm">
                Choose how prices appear across this collection.
              </p>
              <CurrencySelector
                value={displayCurrency}
                onChange={setDisplayCurrency}
                className="font-helvetica text-sm text-neutral-800"
              />
              {currencyRatesQuery.isError && (
                <p
                  role="status"
                  className="font-grotesk w-full text-xs text-amber-700"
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
                    className="artwork-oak-frame group relative block w-full cursor-pointer border-0 text-left shadow-lg transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:outline-none active:scale-[0.99]"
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
                      <h2 className="font-helvetica font-semibold">
                        {asset.artTitle}
                      </h2>
                      <p className="font-grotesk text-xs font-light text-neutral-500 uppercase">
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
                        className="font-grotesk inline-flex items-center gap-1 text-xs text-neutral-500"
                        aria-label={`${formatCount(asset.artViewCount)} views`}
                      >
                        <Eye
                          className="h-3.5 w-3.5 text-neutral-500"
                          aria-hidden="true"
                        />
                        {formatCount(asset.artViewCount)}
                      </div>
                      <button
                        type="button"
                        onClick={requireLogin}
                        aria-label={`Sign in to like ${asset.artTitle}`}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-neutral-600 transition hover:text-[#1E3A8A] focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:outline-none"
                      >
                        <IconThumbUp
                          className="h-3.5 w-3.5 text-neutral-500"
                          aria-hidden="true"
                        />
                        <span className="font-grotesk text-xs text-neutral-500">
                          {formatCount(asset.numOfLikes)}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="font-bebas py-16 text-center tracking-wider text-neutral-500">
              This collection has no assets yet.
            </p>
          )}
        </section>
      </section>
    </main>
  );
}
