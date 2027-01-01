import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createCollectionExternalLink,
  deleteCollectionExternalLink,
  reorderCollectionExternalLinks,
  updateCollectionExternalLink,
} from "../api/collections.api";
import type {
  CreateCollectionExternalLinkInput,
  DeleteCollectionExternalLinkInput,
  ReorderCollectionExternalLinksInput,
  UpdateCollectionExternalLinkInput,
} from "../dto/collection-external-link.dto";
import { unwrapCollectionRequest } from "../utils/collection-result";

export function useCreateCollectionExternalLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCollectionExternalLinkInput) =>
      unwrapCollectionRequest(
        createCollectionExternalLink(input),
        "create collection external link",
      ),
    onSuccess: (_result, input) =>
      queryClient.invalidateQueries({
        queryKey: ["collection", input.collectionId],
      }),
  });
}

export function useUpdateCollectionExternalLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateCollectionExternalLinkInput) =>
      unwrapCollectionRequest(
        updateCollectionExternalLink(input),
        "update collection external link",
      ),
    onSuccess: (_result, input) =>
      queryClient.invalidateQueries({
        queryKey: ["collection", input.collectionId],
      }),
  });
}

export function useDeleteCollectionExternalLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: DeleteCollectionExternalLinkInput) =>
      unwrapCollectionRequest(
        deleteCollectionExternalLink(input),
        "delete collection external link",
      ),
    onSuccess: (_result, input) =>
      queryClient.invalidateQueries({
        queryKey: ["collection", input.collectionId],
      }),
  });
}

export function useReorderCollectionExternalLinks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ReorderCollectionExternalLinksInput) =>
      unwrapCollectionRequest(
        reorderCollectionExternalLinks(input),
        "reorder collection external links",
      ),
    onSuccess: (_result, input) =>
      queryClient.invalidateQueries({
        queryKey: ["collection", input.collectionId],
      }),
  });
}
