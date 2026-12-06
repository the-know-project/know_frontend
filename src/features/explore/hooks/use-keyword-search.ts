import { useQuery } from "@tanstack/react-query";
import { err, ok, ResultAsync } from "neverthrow";
import {
  fetchKeywordArtists,
  fetchKeywordAssets,
  fetchKeywordCollections,
} from "../api/keyword-search/route";

const PAGE_SIZE = 12;

async function unwrapKeywordSearchRequest<T extends { status: number }>(
  request: Promise<T>,
  action: string,
): Promise<T> {
  const result = await ResultAsync.fromPromise(
    request,
    (cause) =>
      new Error(
        `Failed to ${action}: ${cause instanceof Error ? cause.message : String(cause)}`,
      ),
  ).andThen((response) =>
    response.status === 200
      ? ok(response)
      : err(new Error(`Failed to ${action}`)),
  );

  if (result.isErr()) throw result.error;
  return result.value;
}

export function useKeywordAssetSearch(query: string, enabled: boolean) {
  const normalizedQuery = query.trim();
  return useQuery({
    queryKey: ["explore-keyword-search", "asset", normalizedQuery],
    enabled: enabled && normalizedQuery.length > 0,
    queryFn: () =>
      unwrapKeywordSearchRequest(
        fetchKeywordAssets(normalizedQuery, 1, PAGE_SIZE),
        "search assets",
      ),
    staleTime: 30_000,
  });
}

export function useKeywordArtistSearch(query: string, enabled: boolean) {
  const normalizedQuery = query.trim();
  return useQuery({
    queryKey: ["explore-keyword-search", "people", normalizedQuery],
    enabled: enabled && normalizedQuery.length > 0,
    queryFn: () =>
      unwrapKeywordSearchRequest(
        fetchKeywordArtists(normalizedQuery, 1, PAGE_SIZE),
        "search artists",
      ),
    staleTime: 30_000,
  });
}

export function useKeywordCollectionSearch(query: string, enabled: boolean) {
  const normalizedQuery = query.trim();
  return useQuery({
    queryKey: ["explore-keyword-search", "collection", normalizedQuery],
    enabled: enabled && normalizedQuery.length > 0,
    queryFn: () =>
      unwrapKeywordSearchRequest(
        fetchKeywordCollections(normalizedQuery, 1, PAGE_SIZE),
        "search collections",
      ),
    staleTime: 30_000,
  });
}
