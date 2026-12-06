import { ApiClient } from "@/src/lib/api-client";
import type {
  ArtistKeywordSearchResponse,
  CollectionKeywordSearchResponse,
  KeywordAssetSearchResponse,
} from "../../types/keyword-search.types";

const searchParams = (query: string, page = 1, limit = 12) =>
  new URLSearchParams({ q: query, page: String(page), limit: String(limit) });

export const fetchKeywordAssets = (query: string, page = 1, limit = 12) =>
  ApiClient.get<KeywordAssetSearchResponse>(
    `/api/asset/keywordSearch?${searchParams(query, page, limit)}`,
  );

export const fetchKeywordArtists = (query: string, page = 1, limit = 12) =>
  ApiClient.get<ArtistKeywordSearchResponse>(
    `/api/user/searchArtists?${searchParams(query, page, limit)}`,
  );

export const fetchKeywordCollections = (query: string, page = 1, limit = 12) =>
  ApiClient.get<CollectionKeywordSearchResponse>(
    `/api/collections/searchCollections?${searchParams(query, page, limit)}`,
  );