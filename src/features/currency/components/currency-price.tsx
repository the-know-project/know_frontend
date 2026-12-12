import type {
  CurrencyRatesResponse,
  FiatCurrency,
} from "../types/currency.types";
import {
  convertCurrencyAmount,
  formatCurrencyAmount,
} from "../utils/currency.utils";

interface CurrencyPriceProps {
  amount: number | string;
  sourceCurrency: string;
  targetCurrency: FiatCurrency;
  rates?: CurrencyRatesResponse["rates"];
  className?: string;
}

export function CurrencyPrice({
  amount,
  sourceCurrency,
  targetCurrency,
  rates,
  className = "",
}: CurrencyPriceProps) {
  const conversion = convertCurrencyAmount(
    amount,
    sourceCurrency,
    targetCurrency,
    rates,
  );

  return (
    <span className={`inline-flex flex-col ${className}`}>
      <span>
        {formatCurrencyAmount(conversion.amount, conversion.currency)}
      </span>
      {sourceCurrency !== "XLM" &&
        targetCurrency !== sourceCurrency &&
        !conversion.converted && (
          <span className="font-grotesk text-[10px] font-normal text-neutral-500 normal-case">
            Showing original {sourceCurrency} price; rates unavailable.
          </span>
        )}
    </span>
  );
}
