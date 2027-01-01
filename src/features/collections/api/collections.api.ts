import { ApiClient } from "@/src/lib/api-client";
import type {
  CollectionAssetInput,
  CreateCollectionInput,
  CreateCollectionResponse,
  DeleteCollectionInput,
  FetchCollectionResponse,
  UpdateCollectionInput,
  CollectionMetricInput,
  CollectionViewResponse,
  CollectionNotificationPreferences,
  CollectionNotificationPreferencesResponse,
  CollectionNotificationCountResponse,
  CollectionNotificationActionResponse,
  CollectionNotificationTarget,
} from "../dto/collection.dto";
import type { ArtistCollectionsPage } from "../types/collection.types";
import {
  COLLECTION_LINKS_ROUTES,
  COLLECTIONS_ROUTES,
} from "../routes/collections.routes";
import type {
  CollectionPublicLinkInput,
  CollectionPublicLinkResponse,
  SharedCollectionResponse,
} from "../dto/collection-link.dto";
import type {
  CollectionExternalLinkResponse,
  CollectionExternalLinksResponse,
  CreateCollectionExternalLinkInput,
  DeleteCollectionExternalLinkInput,
  ReorderCollectionExternalLinksInput,
  UpdateCollectionExternalLinkInput,
} from "../dto/collection-external-link.dto";

export const fetchArtistCollections = (
  artistId: string,
  page: number,
  limit = 12,
) =>
  ApiClient.get<ArtistCollectionsPage>(
    `/api/asset/artist-content?${new URLSearchParams({ artistId, type: "collections", page: String(page), limit: String(limit) })}`,
  );

export const fetchCollection = (collectionId: string) =>
  ApiClient.get<FetchCollectionResponse>(
    `${COLLECTIONS_ROUTES.FETCH_COLLECTIONS}?collectionId=${encodeURIComponent(collectionId)}`,
  );

const collectionExternalLinksPath = (collectionId: string) =>
  `/api/collections/${encodeURIComponent(collectionId)}/external-links`;

export const createCollectionExternalLink = (
  input: CreateCollectionExternalLinkInput,
) => {
  const body = new FormData();
  body.append("title", input.title);
  body.append("url", input.url);
  if (input.thumbnail) body.append("thumbnail", input.thumbnail);
  return ApiClient.post<CollectionExternalLinkResponse>(
    collectionExternalLinksPath(input.collectionId),
    body,
    { headers: { "Content-Type": undefined } },
  );
};

export const updateCollectionExternalLink = (
  input: UpdateCollectionExternalLinkInput,
) => {
  const body = new FormData();
  if (input.title !== undefined) body.append("title", input.title);
  if (input.thumbnail) body.append("thumbnail", input.thumbnail);
  if (input.removeThumbnail) body.append("removeThumbnail", "true");
  return ApiClient.patch<CollectionExternalLinkResponse>(
    `${collectionExternalLinksPath(input.collectionId)}/${encodeURIComponent(input.linkId)}`,
    body,
    { headers: { "Content-Type": undefined } },
  );
};

export const deleteCollectionExternalLink = (
  input: DeleteCollectionExternalLinkInput,
) =>
  ApiClient.delete<CollectionExternalLinkResponse>(
    `${collectionExternalLinksPath(input.collectionId)}/${encodeURIComponent(input.linkId)}`,
  );

export const reorderCollectionExternalLinks = (
  input: ReorderCollectionExternalLinksInput,
) =>
  ApiClient.put<CollectionExternalLinksResponse>(
    `${collectionExternalLinksPath(input.collectionId)}/reorder`,
    { linkIds: input.linkIds },
  );

const collectionResourcePath = (target: CollectionNotificationTarget) => {
  if (target.collectionId) {
    return `/api/collections/${encodeURIComponent(target.collectionId)}`;
  }
  if (target.publicLinkToken) {
    return `/api/collection-links/public/${encodeURIComponent(target.publicLinkToken)}`;
  }
  throw new Error("A collection ID or public link token is required");
};

const collectionNotificationPath = (target: CollectionNotificationTarget) =>
  `${collectionResourcePath(target)}/notifications`;

export const fetchCollectionNotificationPreferences = (
  target: CollectionNotificationTarget,
) =>
  ApiClient.get<CollectionNotificationPreferencesResponse>(
    collectionNotificationPath(target),
  );

export const setCollectionNotificationPreferences = (
  target: CollectionNotificationTarget,
  preferences: CollectionNotificationPreferences,
) =>
  ApiClient.put<CollectionNotificationActionResponse>(
    collectionNotificationPath(target),
    preferences,
  );

export const setGuestCollectionNotificationPreferences = (
  target: CollectionNotificationTarget,
  input: CollectionNotificationPreferences & { email: string },
) =>
  ApiClient.put<CollectionNotificationActionResponse>(
    `${collectionNotificationPath(target)}/guest`,
    input,
  );

export const deleteCollectionNotificationPreferences = (
  target: CollectionNotificationTarget,
) =>
  ApiClient.delete<CollectionNotificationActionResponse>(
    collectionNotificationPath(target),
  );

export const deleteGuestCollectionNotificationPreferences = (
  target: CollectionNotificationTarget,
  email: string,
) =>
  ApiClient.delete<CollectionNotificationActionResponse>(
    `${collectionNotificationPath(target)}/guest`,
    { email },
  );

export const fetchCollectionNotificationCount = (
  target: CollectionNotificationTarget,
) =>
  ApiClient.get<CollectionNotificationCountResponse>(
    `${collectionNotificationPath(target)}/count`,
  );

export const expressCollectionInterest = (
  target: CollectionNotificationTarget,
) =>
  ApiClient.post<CollectionNotificationActionResponse>(
    target.publicLinkToken
      ? `${collectionNotificationPath(target)}/interest`
      : `${collectionResourcePath(target)}/interest`,
  );

export const expressGuestCollectionInterest = (
  target: CollectionNotificationTarget,
  email: string,
) =>
  ApiClient.post<CollectionNotificationActionResponse>(
    target.publicLinkToken
      ? `${collectionNotificationPath(target)}/interest/guest`
      : `${collectionResourcePath(target)}/interest/guest`,
    { email },
  );

export const createCollection = (input: CreateCollectionInput) => {
  const body = new FormData();
  body.append("title", input.title);
  body.append("description", input.description || " ");
  body.append("price", input.price);
  body.append("currency", input.currency);
  body.append("tags", JSON.stringify(input.tags ?? []));
  if (input.bannerImage) body.append("bannerImage", input.bannerImage);
  if (input.profileImage) body.append("profileImage", input.profileImage);
  body.append("bannerPositionX", String(input.bannerPositionX ?? 50));
  body.append("bannerPositionY", String(input.bannerPositionY ?? 50));
  body.append("isPrivacyToggled", String(input.isPrivacyToggled ?? false));
  return ApiClient.post<CreateCollectionResponse>(
    COLLECTIONS_ROUTES.CREATE_COLLECTION,
    body,
    { headers: { "Content-Type": undefined } },
  );
};

export const updateCollection = (input: UpdateCollectionInput) => {
  const body = new FormData();
  body.append("collectionId", input.collectionId);
  body.append("title", input.title);
  body.append("description", input.description);
  body.append("tags", JSON.stringify(input.tags ?? []));
  if (input.price) body.append("price", input.price);
  if (input.bannerImage) body.append("bannerImage", input.bannerImage);
  if (input.profileImage) body.append("profileImage", input.profileImage);
  body.append("bannerPositionX", String(input.bannerPositionX ?? 50));
  body.append("bannerPositionY", String(input.bannerPositionY ?? 50));
  if (input.currency !== undefined) body.append("currency", input.currency);
  if (input.isPrivacyToggled !== undefined) {
    body.append("isPrivacyToggled", String(input.isPrivacyToggled));
  }
  return ApiClient.patch(COLLECTIONS_ROUTES.UPDATE_COLLECTION, body, {
    headers: { "Content-Type": undefined },
  });
};

export const addAssetToCollection = (input: CollectionAssetInput) =>
  ApiClient.post("/api/collections/addToCollection", input);

export const removeAssetFromCollection = (input: CollectionAssetInput) =>
  ApiClient.delete(COLLECTIONS_ROUTES.REMOVE_FROM_COLLECTION, input);

export const deleteCollection = (input: DeleteCollectionInput) =>
  ApiClient.delete(COLLECTIONS_ROUTES.DELETE_COLLECTION, input);

export const trackCollectionView = (input: CollectionMetricInput) =>
  ApiClient.post<CollectionViewResponse>(
    COLLECTIONS_ROUTES.VIEW_COLLECTION,
    input,
  );

export const likeCollection = (input: CollectionMetricInput) =>
  ApiClient.post(COLLECTIONS_ROUTES.LIKE_COLLECTION, input);

export const unlikeCollection = (input: CollectionMetricInput) =>
  ApiClient.post(COLLECTIONS_ROUTES.UNLIKE_COLLECTION, input);

export const fetchArtistAssets = (artistId: string, page: number, limit = 12) =>
  ApiClient.get<import("../types/collection.types").ArtistAssetsPage>(
    `/api/asset/artist-content?${new URLSearchParams({ artistId, type: "posts", page: String(page), limit: String(limit) })}`,
  );

export const fetchCollectionPublicLink = (collectionId: string) =>
  ApiClient.get<CollectionPublicLinkResponse>(
    `${COLLECTION_LINKS_ROUTES.COLLECTION_LINKS}/${encodeURIComponent(collectionId)}`,
  );

export const createOrReplaceCollectionPublicLink = (
  input: CollectionPublicLinkInput,
) =>
  ApiClient.post<CollectionPublicLinkResponse>(
    `${COLLECTION_LINKS_ROUTES.COLLECTION_LINKS}/${encodeURIComponent(input.collectionId)}`,
  );

export const deleteCollectionPublicLink = (input: CollectionPublicLinkInput) =>
  ApiClient.delete<CollectionPublicLinkResponse>(
    `${COLLECTION_LINKS_ROUTES.COLLECTION_LINKS}/${encodeURIComponent(input.collectionId)}`,
  );

export const fetchSharedCollectionByToken = (token: string) =>
  ApiClient.get<SharedCollectionResponse>(
    `${COLLECTION_LINKS_ROUTES.PUBLIC_COLLECTIONS}/${encodeURIComponent(token)}`,
  );
