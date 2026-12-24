"use client";

import { CalendarDays, Eye, Heart, Ruler } from "lucide-react";
import { IExploreContent } from "@/src/shared/hooks/interface/shared.interface";
import { useOptimizedAuth } from "../../auth/hooks/use-optimized-auth";
import ExploreCheckoutButton from "./explore-checkout-button";
import { useEffect, useState } from "react";
import { useCurrencyRates } from "@/src/features/currency/hooks/use-currency-rates";
import { CurrencyPrice } from "@/src/features/currency/components/currency-price";
import { CurrencySelector } from "@/src/features/currency/components/currency-selector";
import type { FiatCurrency } from "@/src/features/currency/types/currency.types";

interface ArtInfoCardProps {
  artwork: IExploreContent;
}

const ArtInfoCard = ({ artwork }: ArtInfoCardProps) => {
  const { user } = useOptimizedAuth();
  const canCheckout = user?.id !== artwork.userId;
  const sourceCurrency = artwork.currency ?? "NGN";
  const isFiatCurrency =
    sourceCurrency === "USD" ||
    sourceCurrency === "NGN" ||
    sourceCurrency === "EUR";
  const initialDisplayCurrency: FiatCurrency =
    artwork.displayCurrency === "USD" ||
    artwork.displayCurrency === "NGN" ||
    artwork.displayCurrency === "EUR"
      ? artwork.displayCurrency
      : isFiatCurrency
        ? (sourceCurrency as FiatCurrency)
        : "USD";
  const ratesQuery = useCurrencyRates();
  const [displayCurrency, setDisplayCurrency] = useState<FiatCurrency>(
    initialDisplayCurrency,
  );
  const size = artwork.size;
  const dimensions: { label: string; value: string }[] = [];
  if (size.width)
    dimensions.push({
      label: "Width",
      value: `${size.width}${size.dimensionUnit || ""}`,
    });
  if (size.height)
    dimensions.push({
      label: "Height",
      value: `${size.height}${size.dimensionUnit || ""}`,
    });
  if (size.depth)
    dimensions.push({
      label: "Depth",
      value: `${size.depth}${size.dimensionUnit || ""}`,
    });
  if (size.length)
    dimensions.push({
      label: "Length",
      value: `${size.length}${size.dimensionUnit || ""}`,
    });
  if (size.diameter)
    dimensions.push({
      label: "Diameter",
      value: `${size.diameter}${size.dimensionUnit || ""}`,
    });
  if (size.weight)
    dimensions.push({
      label: "Weight",
      value: `${size.weight}${size.weightUnit || ""}`,
    });
  const publishedDate = new Date(artwork.createdAt);
  const originalPrice =
    typeof artwork.price === "number"
      ? new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(
          artwork.price,
        )
      : artwork.price;
  const formattedDate = Number.isNaN(publishedDate.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(publishedDate);
  useEffect(() => {
    setDisplayCurrency(initialDisplayCurrency);
  }, [initialDisplayCurrency]);

  return (
    <section className="app-card">
      <div className="mb-4">
        <p className="font-body text-caption font-semibold tracking-[0.16em] text-text-muted uppercase">
          Artwork details
        </p>
        <h2 className="font-heading text-body-lg mt-1 font-bold break-words text-text-primary">
          {artwork.artName}
        </h2>
      </div>

      {artwork.description && (
        <p className="font-body mb-4 text-body-sm leading-6 break-words whitespace-pre-wrap text-text-secondary">
          {artwork.description}
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <span className="font-body inline-flex min-h-8 items-center gap-1.5 rounded-control bg-surface-subtle px-2.5 text-caption font-medium text-text-secondary">
          <Eye className="h-3.5 w-3.5" />
          {artwork.numOfViews || 0} views
        </span>
        <span className="font-body inline-flex min-h-8 items-center gap-1.5 rounded-control bg-status-danger/10 px-2.5 text-caption font-medium text-status-danger">
          <Heart className="h-3.5 w-3.5" />
          {artwork.numOfLikes || 0} likes
        </span>
        <span className="font-body inline-flex min-h-8 items-center gap-1.5 rounded-control bg-action-soft px-2.5 text-caption font-medium text-action-soft-foreground">
          <CalendarDays className="h-3.5 w-3.5" />
          {formattedDate}
        </span>
      </div>

      {dimensions.length > 0 && (
        <div className="border-t border-border-subtle pt-4">
          <div className="mb-2 flex items-center gap-2">
            <Ruler className="h-4 w-4 text-text-secondary" />
            <h3 className="font-body text-caption font-semibold text-text-secondary">
              Dimensions
            </h3>
          </div>
          <dl className="grid grid-cols-2 gap-2">
            {dimensions.map((dimension) => (
              <div
                key={dimension.label}
                className="rounded-control bg-surface-subtle px-3 py-2"
              >
                <dt className="font-body text-caption text-text-muted">
                  {dimension.label}
                </dt>
                <dd className="font-body text-caption mt-0.5 font-medium text-text-primary">
                  {dimension.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {artwork.isListed && (
        <div className="mt-4 border-t border-border-subtle pt-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
            <span className="font-body text-caption font-medium text-text-muted">
              Listed price
            </span>
            {artwork.priceIsFormatted ? (
              <span className="font-heading text-heading-4 font-bold text-text-primary tabular-nums">
                {originalPrice}
              </span>
            ) : (
              <CurrencyPrice
                amount={artwork.price}
                sourceCurrency={sourceCurrency}
                targetCurrency={displayCurrency}
                rates={ratesQuery.data?.rates}
                className="font-heading text-heading-4 font-bold text-text-primary tabular-nums"
              />
            )}
          </div>
          {!artwork.priceIsFormatted && isFiatCurrency && (
            <CurrencySelector
              value={displayCurrency}
              onChange={setDisplayCurrency}
              className="font-body mb-3 text-caption font-medium text-text-muted"
            />
          )}
          {canCheckout && <ExploreCheckoutButton artworkId={artwork.id} />}
        </div>
      )}
    </section>
  );
};

export default ArtInfoCard;
