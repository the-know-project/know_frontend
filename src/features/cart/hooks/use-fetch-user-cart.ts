import { useQuery } from "@tanstack/react-query";
import { err, ok, ResultAsync } from "neverthrow";
import { useTokenStore } from "../../auth/state/store";
import { fetchUserCart } from "../api/fetch-user-cart/route";
import { CartError } from "../error/cart.error";
import { IUserCart } from "../types/cart.types";
import { useCanFetchData } from "../../auth/hooks/use-optimized-auth";
import { selectUserId } from "../../auth/state/selectors/token.selectors";
import { useCartActions } from "../state/cart.store";

export const useFetchUserCart = () => {
  const canFetch = useCanFetchData();
  const userId = useTokenStore(selectUserId);
  const { initializeCart } = useCartActions();

  return useQuery({
    queryKey: [`fetch-user-cart-${userId}`],
    queryFn: async () => {
      if (!userId) {
        throw new CartError("User ID is required to fetch cart");
      }

      const result = await ResultAsync.fromPromise(
        fetchUserCart(userId),
        (error) => new CartError(`Error fetching user cart ${error}`),
      ).andThen((data) => {
        if (data.status === 200) {
          return ok(data);
        } else {
          return err(
            new CartError(`Error fetching user cart: ${data.message}`),
          );
        }
      });

      if (result.isErr()) {
        throw result.error;
      }

      const userCart = result.value as IUserCart;
      initializeCart(
        (userCart.data || []).map((item) => {
          const unitPrice = Number(
            item.unitPrice ?? item.price.replace(/[^\d.-]/g, ""),
          );
          const common = {
            quantity: item.quantity,
            unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
            price: (Number.isFinite(unitPrice) ? unitPrice : 0) * item.quantity,
            currency: item.currency,
            url: item.url ?? "",
            title: item.title,
            highResUrl: item.highResUrl,
            artistId: item.artistId,
            artistFirstName: item.artistFirstName,
            artistLastName: item.artistLastName,
            artistProfilePicture: item.artistProfilePicture,
            viewCount: item.viewCount,
            tags: item.tags,
          };

          return item.itemType === "collection"
            ? {
                ...common,
                collectionId: item.collectionId,
                itemType: "collection" as const,
              }
            : {
                ...common,
                fileId: item.fileId,
                itemType: "asset" as const,
                size: item.size ?? undefined,
              };
        }),
      );

      return userCart;
    },

    staleTime: 5000,
    enabled: canFetch && !!userId,
  });
};
