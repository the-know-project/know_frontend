export type FiatCurrency = "USD" | "NGN" | "EUR";
export type CurrencyCode = FiatCurrency | "XLM";

export interface CurrencyRatesResponse {
  baseCurrency: "USD";
  rates: Partial<Record<FiatCurrency, number>>;
  updatedAt: string | null;
}

export interface CurrencyConversion {
  amount: number | string;
  currency: string;
  converted: boolean;
}