import { useQuery } from "@tanstack/react-query";
import { fetchCollectionPublicLink } from "../api/collections.api";
import { unwrapCollectionRequest } from "../utils/collection-result";

export function useCollectionPublicLink(
  collectionId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: ["collection-public-link", collectionId],
    queryFn: () =>
      unwrapCollectionRequest(
        fetchCollectionPublicLink(collectionId),
        "fetch collection public link",
      ),
    enabled: enabled && Boolean(collectionId),
  });
}