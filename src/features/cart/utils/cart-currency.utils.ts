import {
  convertCurrencyAmount,
  formatCurrencyAmount,
  sumConvertedCurrencyAmounts,
} from "@/src/features/currency/utils/currency.utils";
import type {
  CurrencyRatesResponse,
  FiatCurrency,
} from "@/src/features/currency/types/currency.types";
import type { TCartMeta } from "../dto/cart.dto";
import type { TCart } from "../types/cart.types";

type TCurrencyRates = CurrencyRatesResponse["rates"];

const getItemAmount = (item: TCart) => {
  const unitPrice = Number(item.unitPrice ?? item.price.replace(/[^\d.-]/g, ""));
  return Number.isFinite(unitPrice) ? unitPrice * item.quantity : 0;
};

const formatConvertedGroups = (
  amounts: Array<{ amount: number | string; currency: string }>,
  targetCurrency: FiatCurrency,
  rates?: TCurrencyRates,
) => {
  const converted = sumConvertedCurrencyAmounts(
    amounts,
    targetCurrency,
    rates,
  );
  if (converted !== null) {
    return formatCurrencyAmount(converted, targetCurrency);
  }

  const totalsByCurrency = amounts.reduce<Record<string, number>>(
    (totals, item) => {
      const conversion = convertCurrencyAmount(
        item.amount,
        item.currency,
        targetCurrency,
        rates,
      );
      const currency = conversion.currency;
      const amount = Number(
        String(conversion.amount).replace(/[^\d.-]/g, ""),
      );
      if (Number.isFinite(amount)) {
        totals[currency] = (totals[currency] ?? 0) + amount;
      }
      return totals;
    },
    {},
  );

  return Object.entries(totalsByCurrency)
    .map(([currency, amount]) => formatCurrencyAmount(amount, currency))
    .join(" + ");
};

export const formatCartTotal = (
  meta: TCartMeta | null | undefined,
  targetCurrency: FiatCurrency,
  rates?: TCurrencyRates,
) => {
  return formatCartMetaAmount(meta, "total", targetCurrency, rates);
};

export const formatCartMetaAmount = (
  meta: TCartMeta | null | undefined,
  field: "subTotal" | "fixedShippingFee" | "total",
  targetCurrency: FiatCurrency,
  rates?: TCurrencyRates,
) => {
  const currencyTotals = meta?.currencyTotals;
  if (currencyTotals) {
    return formatConvertedGroups(
      Object.entries(currencyTotals).map(([currency, totals]) => ({
        amount: totals[field],
        currency,
      })),
      targetCurrency,
      rates,
    );
  }

  return meta?.[field] ?? "";
};

export const formatCartItemsSubtotal = (
  items: TCart[],
  targetCurrency: FiatCurrency,
  rates?: TCurrencyRates,
) => {
  const totalsByCurrency = items.reduce<Record<string, number>>(
    (totals, item) => {
      totals[item.currency] =
        (totals[item.currency] ?? 0) + getItemAmount(item);
      return totals;
    },
    {},
  );

  return formatConvertedGroups(
    Object.entries(totalsByCurrency).map(([currency, amount]) => ({
      amount,
      currency,
    })),
    targetCurrency,
    rates,
  );
};

export const calculateCartMeta = (items: TCart[]): TCartMeta => {
  const groupedTotals = items.reduce<
    Record<string, { subtotal: number; hasAsset: boolean }>
  >((totals, item) => {
    const current = totals[item.currency] ?? { subtotal: 0, hasAsset: false };
    current.subtotal += getItemAmount(item);
    current.hasAsset ||= item.itemType === "asset";
    totals[item.currency] = current;
    return totals;
  }, {});

  const formatGroup = (
    currency: string,
    totals: { subtotal: number; hasAsset: boolean },
  ) => {
    const shippingFee = totals.hasAsset
      ? currency === "USD"
        ? 1.5
        : currency === "XLM"
          ? 1
          : 500
      : 0;
    return {
      subTotal: formatCurrencyAmount(totals.subtotal, currency),
      fixedShippingFee: formatCurrencyAmount(shippingFee, currency),
      total: formatCurrencyAmount(totals.subtotal + shippingFee, currency),
    };
  };
  const currencyTotals = Object.fromEntries(
    Object.entries(groupedTotals).map(([currency, totals]) => [
      currency,
      formatGroup(currency, totals),
    ]),
  );
  const meta: TCartMeta = {
    totalQuantity: items.reduce((total, item) => total + item.quantity, 0),
    currencyTotals,
  };
  const currencies = Object.keys(groupedTotals);

  if (currencies.length === 1) {
    const currency = currencies[0];
    const totals = formatGroup(currency, groupedTotals[currency]);
    meta.subTotal = totals.subTotal;
    meta.fixedShippingFee = totals.fixedShippingFee;
    meta.total = totals.total;
  }

  return meta;
};

export const formatCartItemAmount = (
  item: TCart,
  targetCurrency: FiatCurrency,
  includeQuantity = false,
  rates?: TCurrencyRates,
) => {
  const unitPrice = Number(item.unitPrice ?? item.price.replace(/[^\d.-]/g, ""));
  const amount = Number.isFinite(unitPrice)
    ? unitPrice * (includeQuantity ? item.quantity : 1)
    : 0;
  const conversion = convertCurrencyAmount(
    amount,
    item.currency,
    targetCurrency,
    rates,
  );
  return formatCurrencyAmount(conversion.amount, conversion.currency);
};