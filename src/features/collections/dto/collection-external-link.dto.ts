import type { CollectionExternalLink } from "../types/collection.types";

export interface CollectionExternalLinkResponse {
  status: number;
  message: string;
  data: CollectionExternalLink | null;
}

export interface CollectionExternalLinksResponse {
  status: number;
  message: string;
  data: CollectionExternalLink[];
}

export interface CreateCollectionExternalLinkInput {
  collectionId: string;
  title: string;
  url: string;
  thumbnail?: File | null;
}

export interface UpdateCollectionExternalLinkInput {
  collectionId: string;
  linkId: string;
  title?: string;
  thumbnail?: File | null;
  removeThumbnail?: boolean;
}

export interface DeleteCollectionExternalLinkInput {
  collectionId: string;
  linkId: string;
}

export interface ReorderCollectionExternalLinksInput {
  collectionId: string;
  linkIds: string[];
}
