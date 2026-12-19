import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteCollectionNotificationPreferences,
  deleteGuestCollectionNotificationPreferences,
  expressCollectionInterest,
  expressGuestCollectionInterest,
  fetchCollectionNotificationCount,
  fetchCollectionNotificationPreferences,
  setCollectionNotificationPreferences,
  setGuestCollectionNotificationPreferences,
} from "../api/collections.api";
import type {
  CollectionNotificationPreferences,
  CollectionNotificationCountResponse,
  CollectionNotificationPreferencesResponse,
  CollectionNotificationTarget,
} from "../dto/collection.dto";
import { unwrapCollectionRequest } from "../utils/collection-result";

type SavePreferencesInput =
  | {
      target: CollectionNotificationTarget;
      isAuthenticated: true;
      preferences: CollectionNotificationPreferences;
    }
  | {
      target: CollectionNotificationTarget;
      isAuthenticated: false;
      email: string;
      preferences: CollectionNotificationPreferences;
    };

type DeletePreferencesInput =
  | { target: CollectionNotificationTarget; isAuthenticated: true }
  | {
      target: CollectionNotificationTarget;
      isAuthenticated: false;
      email: string;
    };

type ExpressInterestInput =
  | { target: CollectionNotificationTarget; isAuthenticated: true }
  | {
      target: CollectionNotificationTarget;
      isAuthenticated: false;
      email: string;
    };

export function useCollectionNotificationPreferences(
  target: CollectionNotificationTarget,
  isAuthenticated: boolean,
  viewerId?: string,
) {
  const targetKey = target.collectionId ?? target.publicLinkToken;
  return useQuery({
    queryKey: ["collection-notification-preferences", targetKey, viewerId],
    queryFn: () =>
      unwrapCollectionRequest(
        fetchCollectionNotificationPreferences(target),
        "fetch collection notification preferences",
      ),
    enabled: Boolean(targetKey && isAuthenticated),
  });
}

export function useCollectionNotificationCount(
  target: CollectionNotificationTarget,
  enabled: boolean,
) {
  const targetKey = target.collectionId ?? target.publicLinkToken;
  return useQuery<CollectionNotificationCountResponse>({
    queryKey: ["collection-notification-count", targetKey],
    queryFn: () => fetchCollectionNotificationCount(target),
    enabled: Boolean(targetKey && enabled),
    retry: false,
  });
}

export function useCollectionNotificationActions() {
  const queryClient = useQueryClient();
  const invalidate = (target: CollectionNotificationTarget) => {
    const targetKey = target.collectionId ?? target.publicLinkToken;
    return Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["collection-notification-preferences", targetKey],
      }),
      queryClient.invalidateQueries({
        queryKey: ["collection-notification-count", targetKey],
      }),
    ]);
  };

  const savePreferences = useMutation({
    mutationFn: (input: SavePreferencesInput) =>
      unwrapCollectionRequest(
        input.isAuthenticated
          ? setCollectionNotificationPreferences(
              input.target,
              input.preferences,
            )
          : setGuestCollectionNotificationPreferences(input.target, {
              ...input.preferences,
              email: input.email,
            }),
        "save collection notification preferences",
      ),
    onSuccess: (_result, input) => invalidate(input.target),
  });

  const deletePreferences = useMutation({
    mutationFn: (input: DeletePreferencesInput) =>
      unwrapCollectionRequest(
        input.isAuthenticated
          ? deleteCollectionNotificationPreferences(input.target)
          : deleteGuestCollectionNotificationPreferences(
              input.target,
              input.email,
            ),
        "delete collection notification preferences",
      ),
    onSuccess: (_result, input) => invalidate(input.target),
  });

  const expressInterest = useMutation({
    mutationFn: (input: ExpressInterestInput) =>
      unwrapCollectionRequest(
        input.isAuthenticated
          ? expressCollectionInterest(input.target)
          : expressGuestCollectionInterest(input.target, input.email),
        "send collection interest",
      ),
  });

  return { savePreferences, deletePreferences, expressInterest };
}

export type {
  CollectionNotificationPreferences,
  CollectionNotificationPreferencesResponse,
};
