import { useQuery } from "@tanstack/react-query";
import { fetchSharedCollectionByToken } from "../api/collections.api";

function getErrorStatus(error: unknown) {
  return (error as { response?: { status?: number } })?.response?.status;
}

export function useSharedCollection(token: string) {
  return useQuery({
    queryKey: ["shared-collection", token],
    queryFn: () => fetchSharedCollectionByToken(token),
    enabled: Boolean(token),
    retry: (failureCount, error) =>
      getErrorStatus(error) !== 404 && failureCount < 2,
  });
}