import type { SemanticSearchAsset } from "./semantic-search.types";

export type ExploreSearchMode = "semantic" | "asset" | "people" | "collection";

export interface SearchPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface KeywordAssetSearchResponse {
  status: number;
  data: {
    assets: SemanticSearchAsset[];
    pagination: SearchPagination;
  };
}

export interface ArtistSearchResult {
  id: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  imageUrl: string | null;
  description: string | null;
}

export interface ArtistKeywordSearchResponse {
  status: number;
  data: ArtistSearchResult[];
  meta: SearchPagination;
}

export interface CollectionSearchResult {
  id: string;
  title: string;
  description: string | null;
  bannerUrl: string | null;
  imageUrl: string | null;
  ownerId: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  createdAt: string;
}

export interface CollectionKeywordSearchResponse {
  status: number;
  data: {
    collections: CollectionSearchResult[];
  };
  meta: SearchPagination;
}