import type {
  CurrencyConversion,
  CurrencyRatesResponse,
  FiatCurrency,
} from "../types/currency.types";

const isFiatCurrency = (currency: string): currency is FiatCurrency =>
  currency === "USD" || currency === "NGN" || currency === "EUR";

const parseCurrencyAmount = (amount: number | string): number => {
  if (typeof amount === "number") {
    return amount;
  }

  const normalizedAmount = amount.trim().replace(/[^\d.-]/g, "");
  return normalizedAmount ? Number(normalizedAmount) : Number.NaN;
};

export function convertCurrencyAmount(
  amount: number | string,
  sourceCurrency: string,
  targetCurrency: FiatCurrency,
  rates?: CurrencyRatesResponse["rates"],
): CurrencyConversion {
  const unchanged = {
    amount,
    currency: sourceCurrency,
    converted: false,
  };

  if (
    sourceCurrency === "XLM" ||
    !isFiatCurrency(sourceCurrency) ||
    sourceCurrency === targetCurrency
  ) {
    return unchanged;
  }

  const numericAmount = parseCurrencyAmount(amount);
  if (numericAmount === 0) {
    return {
      amount: 0,
      currency: targetCurrency,
      converted: true,
    };
  }

  const sourceRate = sourceCurrency === "USD" ? 1 : rates?.[sourceCurrency];
  const targetRate = targetCurrency === "USD" ? 1 : rates?.[targetCurrency];

  if (
    !Number.isFinite(numericAmount) ||
    sourceRate === undefined ||
    targetRate === undefined ||
    !Number.isFinite(sourceRate) ||
    !Number.isFinite(targetRate) ||
    sourceRate <= 0 ||
    targetRate <= 0
  ) {
    return unchanged;
  }

  return {
    amount: numericAmount * (targetRate / sourceRate),
    currency: targetCurrency,
    converted: true,
  };
}

export function formatCurrencyAmount(
  amount: number | string,
  currency: string,
): string {
  const numericAmount = parseCurrencyAmount(amount);
  if (!Number.isFinite(numericAmount) || !isFiatCurrency(currency)) {
    return `${currency} ${amount}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}

export function sumConvertedCurrencyAmounts(
  items: Array<{ amount: number | string; currency: string }>,
  targetCurrency: FiatCurrency,
  rates?: CurrencyRatesResponse["rates"],
): number | null {
  let total = 0;

  for (const item of items) {
    const conversion = convertCurrencyAmount(
      item.amount,
      item.currency,
      targetCurrency,
      rates,
    );
    const convertedAmount = parseCurrencyAmount(conversion.amount);

    if (
      conversion.currency !== targetCurrency ||
      !Number.isFinite(convertedAmount)
    ) {
      return null;
    }

    total += convertedAmount;
  }

  return total;
}
