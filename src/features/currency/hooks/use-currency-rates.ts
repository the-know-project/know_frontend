import { useQuery } from "@tanstack/react-query";
import { fetchCurrencyRates } from "../api/currency.api";
import { unwrapCurrencyRequest } from "../utils/currency-result";

export function useCurrencyRates() {
  return useQuery({
    queryKey: ["currency-rates"],
    queryFn: () =>
      unwrapCurrencyRequest(fetchCurrencyRates(), "fetch currency rates"),
    staleTime: 30 * 60 * 1000,
    refetchInterval: (query) => {
      const rates = query.state.data?.rates;
      const hasCompleteRates = [rates?.USD, rates?.NGN, rates?.EUR].every(
        (rate) => typeof rate === "number" && Number.isFinite(rate) && rate > 0,
      );

      return hasCompleteRates ? 30 * 60 * 1000 : 60 * 1000;
    },
    retry: 1,
  });
}
