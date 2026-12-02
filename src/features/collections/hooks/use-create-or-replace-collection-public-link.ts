import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createOrReplaceCollectionPublicLink } from "../api/collections.api";
import type { CollectionPublicLinkInput } from "../dto/collection-link.dto";
import { unwrapCollectionRequest } from "../utils/collection-result";

export function useCreateOrReplaceCollectionPublicLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CollectionPublicLinkInput) =>
      unwrapCollectionRequest(
        createOrReplaceCollectionPublicLink(input),
        "create collection public link",
      ),
    onSuccess: (result, input) => {
      const queryKey = ["collection-public-link", input.collectionId];
      queryClient.setQueryData(queryKey, result);
      return queryClient.invalidateQueries({ queryKey });
    },
  });
}