import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTokenStore } from "@/src/features/auth/state/store";
import { selectUserId } from "@/src/features/auth/state/selectors/token.selectors";
import { updateAsset } from "../api/update-asset/route";
import type { IUpdateAssetRequest } from "../api/update-asset/route";

type UserPostsCache = {
  data?: {
    assets?: Array<{
      fileId: string;
      isPrivacyToggled?: boolean;
      currency?: string;
    }>;
  };
};

export const useUpdateAsset = () => {
  const userId = useTokenStore(selectUserId);
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [`update-asset-${userId}`],
    mutationFn: (data: IUpdateAssetRequest) => updateAsset(data),
    onSuccess: async (_response, variables) => {
      const isUserPostsQuery = (queryKey: readonly unknown[]) => {
        const key = queryKey[0];
        return (
          typeof key === "string" &&
          key.startsWith("user-") &&
          key.endsWith("-posts")
        );
      };

      if (
        variables.isPrivacyToggled !== undefined ||
        variables.currency !== undefined
      ) {
        queryClient.setQueriesData<UserPostsCache>(
          {
            predicate: (query) => isUserPostsQuery(query.queryKey),
          },
          (current) => {
            if (!current?.data?.assets) return current;

            return {
              ...current,
              data: {
                ...current.data,
                assets: current.data.assets.map((asset) =>
                  asset.fileId === variables.fileId
                    ? {
                        ...asset,
                        ...(variables.isPrivacyToggled !== undefined && {
                          isPrivacyToggled: variables.isPrivacyToggled,
                        }),
                        ...(variables.currency !== undefined && {
                          currency: variables.currency,
                        }),
                      }
                    : asset,
                ),
              },
            };
          },
        );
      }

      await Promise.all([
        queryClient.invalidateQueries({
          predicate: (query) => isUserPostsQuery(query.queryKey),
        }),
        queryClient.invalidateQueries({ queryKey: ["fetch-explore-asset"] }),
        queryClient.invalidateQueries({
          queryKey: ["artist-collection-assets", userId],
        }),
        queryClient.invalidateQueries({ queryKey: ["artist-collections", userId] }),
        queryClient.invalidateQueries({ queryKey: ["collection"] }),
      ]);
    },
  });
};
