import type { CollectionExternalLink } from "../types/collection.types";

export interface CollectionPublicLink {
  token: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionPublicLinkResponse {
  status: number;
  message: string;
  data: CollectionPublicLink | null;
}

export interface CollectionPublicLinkInput {
  collectionId: string;
}

export interface SharedCollectionAsset {
  assetUrl: string;
  artTitle: string;
  artPrice: string | null;
  artCurrency: string | null;
  numOfLikes: number;
  artViewCount: number;
  artDescription: string | null;
  artCategories: string[] | null;
  artTags: string[] | null;
  artSize: unknown;
  artCreatedAt: string;
}

export interface SharedCollection {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  bannerUrl?: string;
  bannerPositionX: number;
  bannerPositionY: number;
  imageUrl?: string;
  price: string | null;
  currency: string | null;
  tags: string[] | null;
  numOfLikes: number;
  numOfViews: number;
  numOfArt: number;
  assetPriceTotal: string;
  completedSalesVolume: string;
  createdAt: string;
  externalLinks: CollectionExternalLink[];
  assets: SharedCollectionAsset[];
}

export interface SharedCollectionResponse {
  status: number;
  message: string;
  data: SharedCollection;
}
