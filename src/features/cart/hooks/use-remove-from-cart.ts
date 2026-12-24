import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTokenStore } from "../../auth/state/store";
import { err, ok, ResultAsync } from "neverthrow";
import { CartError } from "../error/cart.error";
import { removeFromCart } from "../api/remove-from-cart/route";
import { selectUser } from "../../auth/state/selectors/token.selectors";
import {
  getCartItemKey,
  IAddToLocalCart,
  IUserCart,
} from "../types/cart.types";
import { useCartActions } from "../state/cart.store";
import type { ICartItems } from "../state/cart.store";
import { calculateCartMeta } from "../utils/cart-currency.utils";

const getTarget = (ctx: IAddToLocalCart) =>
  ctx.collectionId
    ? { collectionId: ctx.collectionId }
    : { fileId: ctx.fileId! };

const restoreLocalItem = (
  addToLocalCart: (item: IAddToLocalCart) => void,
  item: ICartItems,
) => {
  const common = {
    price: item.unitPrice,
    quantity: item.quantity,
    url: item.url,
    currency: item.currency,
    title: item.title,
    highResUrl: item.highResUrl,
    artistId: item.artistId,
    artistFirstName: item.artistFirstName,
    artistLastName: item.artistLastName,
    artistProfilePicture: item.artistProfilePicture,
    viewCount: item.viewCount,
    size: item.size,
    tags: item.tags,
  };

  if (item.collectionId) {
    addToLocalCart({ ...common, collectionId: item.collectionId });
  } else if (item.fileId) {
    addToLocalCart({ ...common, fileId: item.fileId });
  }
};

export type RemoveFromCartResult = {
  mutate: (ctx: IAddToLocalCart) => void;
  mutateAsync: (ctx: IAddToLocalCart) => Promise<any | null>;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  status: "idle" | "pending" | "success" | "error";
};

export const useRemoveFromCart = ({
  enabled,
}: {
  enabled: boolean;
}): RemoveFromCartResult => {
  const queryClient = useQueryClient();
  const user = useTokenStore(selectUser);
  const {
    addToCart: addToLocalCart,
    removeFromCart: removeFromLocalCart,
    getCartItems,
  } = useCartActions();

  const { mutate, mutateAsync, isPending, isError, error, status } =
    useMutation({
      mutationKey: ["remove-from-cart", user?.id],

      mutationFn: async (ctx: IAddToLocalCart) => {
        if (!enabled || !user?.id) {
          throw new CartError("Cannot remove from cart: Operation not allowed");
        }

        const result = await ResultAsync.fromPromise(
          removeFromCart({
            userId: user.id,
            ...getTarget(ctx),
          }),
          (error) => new CartError(`Failed to remove item from cart: ${error}`),
        ).andThen((data) => {
          if (data.status === 200) {
            return ok(data);
          } else {
            return err(new CartError(`Error removing item: ${data.message}`));
          }
        });

        if (result.isErr()) {
          throw result.error;
        }
      },

      onMutate: async (ctx: IAddToLocalCart) => {
        if (!user?.id) return;

        await queryClient.cancelQueries({
          queryKey: [`fetch-user-cart-${user.id}`],
        });

        const queryKey = [`fetch-user-cart-${user.id}`];
        const previousCart = queryClient.getQueryData<IUserCart>(queryKey);
        const target = getTarget(ctx);
        const targetKey = getCartItemKey(target);
        const previousLocalItem = getCartItems().find(
          (item) => getCartItemKey(item) === targetKey,
        );

        removeFromLocalCart(target);

        if (previousCart) {
          queryClient.setQueryData<IUserCart>(queryKey, (old) => {
            if (!old) return old;

            const nextData = (old.data ?? []).filter(
              (item) => getCartItemKey(item) !== targetKey,
            );
            return {
              ...old,
              data: nextData,
              meta: calculateCartMeta(nextData),
            };
          });
        }

        return { previousCart, previousLocalItem, target };
      },

      onError: (_error, ctx, context) => {
        if (context?.previousLocalItem) {
          restoreLocalItem(addToLocalCart, context.previousLocalItem);
        } else {
          addToLocalCart(ctx);
        }

        if (context?.previousCart !== undefined && user?.id) {
          queryClient.setQueryData(
            [`fetch-user-cart-${user.id}`],
            context.previousCart,
          );
        }
      },

      onSuccess: () => {
        if (user?.id) {
          queryClient.invalidateQueries({
            queryKey: [`fetch-user-cart-${user.id}`],
          });

          queryClient.invalidateQueries({
            queryKey: ["cart", user.id],
          });
        }
      },

      onSettled: () => {
        if (user?.id) {
          queryClient.invalidateQueries({
            queryKey: [`fetch-user-cart-${user.id}`],
          });
        }
      },
    });

  return {
    mutate,
    mutateAsync: async (ctx: IAddToLocalCart) => {
      if (!enabled || !user?.id) {
        return null;
      }
      return mutateAsync(ctx);
    },
    isPending,
    isError,
    error,
    status,
  };
};
