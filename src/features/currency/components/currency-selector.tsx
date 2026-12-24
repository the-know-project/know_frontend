import type { ChangeEvent } from "react";
import type { FiatCurrency } from "../types/currency.types";
import { useCurrencyRates } from "../hooks/use-currency-rates";

interface CurrencySelectorProps {
  value: FiatCurrency;
  onChange: (currency: FiatCurrency) => void;
  label?: string;
  className?: string;
  selectClassName?: string;
}

export function CurrencySelector({
  value,
  onChange,
  label = "Display currency",
  className = "",
  selectClassName = "",
}: CurrencySelectorProps) {
  const ratesQuery = useCurrencyRates();

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value as FiatCurrency);

    const rates = ratesQuery.data?.rates;
    const hasCompleteRates = [rates?.USD, rates?.NGN, rates?.EUR].every(
      (rate) => typeof rate === "number" && Number.isFinite(rate) && rate > 0,
    );

    if (!hasCompleteRates && !ratesQuery.isFetching) {
      void ratesQuery.refetch();
    }
  };

  return (
    <label
      className={`font-body text-body-sm inline-flex items-center gap-2 font-light text-neutral-600 ${className}`}
    >
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={handleChange}
        className={`${
          selectClassName ||
          "app-form-control app-form-control-compact app-form-control-auto"
        } currency-selector-control`}
      >
        <option value="USD">USD</option>
        <option value="NGN">NGN</option>
        <option value="EUR">EUR</option>
      </select>
    </label>
  );
}
