import { ApiClient } from "@/src/lib/api-client";
import { CURRENCY_ROUTES } from "../data/currency.routes";
import type { CurrencyRatesResponse } from "../types/currency.types";

export function fetchCurrencyRates(): Promise<CurrencyRatesResponse> {
  return ApiClient.get<CurrencyRatesResponse>(CURRENCY_ROUTES.RATES);
}