import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTokenStore } from "../../auth/state/store";
import { err, ok, ResultAsync } from "neverthrow";
import { addToCart } from "../api/add-to-cart/route";
import { CartError } from "../error/cart.error";
import { selectUserId } from "../../auth/state/selectors/token.selectors";
import {
  getCartItemKey,
  IAddToLocalCart,
  IUserCart,
  TCart,
} from "../types/cart.types";
import { useCartActions } from "../state/cart.store"; // Import cart store actions
import { calculateCartMeta } from "../utils/cart-currency.utils";

const getTarget = (ctx: IAddToLocalCart) =>
  ctx.collectionId
    ? { collectionId: ctx.collectionId }
    : { fileId: ctx.fileId! };

const restoreLocalItem = (
  addToLocalCart: (item: IAddToLocalCart) => void,
  item: ReturnType<ReturnType<typeof useCartActions>["getCartItems"]>[number],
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

const emptyCart: IUserCart = {
  status: 200,
  message: "Cart fetched successfully",
  data: [],
  meta: { totalQuantity: 0, currencyTotals: {} },
};

export const useAddToCart = ({ enabled }: { enabled: boolean }) => {
  const queryClient = useQueryClient();
  const userId = useTokenStore(selectUserId);
  const {
    addToCart: addToLocalCart,
    removeFromCart: removeFromLocalCart,
    getCartItems,
  } = useCartActions();

  return useMutation({
    mutationKey: ["add-to-cart", userId],
    mutationFn: async (ctx: IAddToLocalCart) => {
      if (!enabled || !userId) {
        throw new CartError("Cannot add to cart: User not authenticated");
      }

      const result = await ResultAsync.fromPromise(
        addToCart({
          userId: userId,
          ...getTarget(ctx),
        }),
        (error) => new CartError(`Error adding item to cart: ${error}`),
      ).andThen((data) => {
        if (data.status === 200 || data.status === 201) {
          return ok(data);
        } else {
          return err(
            new CartError(
              `An error occurred while calling function: ${JSON.stringify(data)}`,
            ),
          );
        }
      });

      if (result.isErr()) {
        throw result.error;
      }

      return result.value;
    },

    onMutate: async (ctx: IAddToLocalCart) => {
      const queryKey = [`fetch-user-cart-${userId}`];
      await queryClient.cancelQueries({
        queryKey,
      });

      const previousCart = queryClient.getQueryData<IUserCart>(queryKey);
      const target = getTarget(ctx);
      const targetKey = getCartItemKey(target);
      const previousLocalItem = getCartItems().find(
        (item) => getCartItemKey(item) === targetKey,
      );

      const quantity = ctx.collectionId
        ? 1
        : (previousCart?.data?.find(
            (item) => getCartItemKey(item) === targetKey,
          )?.quantity ??
            previousLocalItem?.quantity ??
            0) +
          (previousCart?.data?.some(
            (item) => getCartItemKey(item) === targetKey,
          ) || previousLocalItem
            ? 1
            : ctx.quantity);
      const optimisticContext = { ...ctx, quantity };
      addToLocalCart(optimisticContext);

      queryClient.setQueryData<IUserCart>(queryKey, (old) => {
        const current = old ?? emptyCart;
        const oldData = current.data?.find(
          (data) => getCartItemKey(data) === targetKey,
        );

        if (ctx.collectionId && oldData) return current;

        const commonItem = {
          id: oldData?.id || `optimistic-${targetKey}`,
          artistId: ctx.artistId || oldData?.artistId,
          artistProfilePicture:
            ctx.artistProfilePicture ?? oldData?.artistProfilePicture,
          artistFirstName: ctx.artistFirstName || oldData?.artistFirstName,
          artistLastName: ctx.artistLastName || oldData?.artistLastName,
          price: String(ctx.price),
          unitPrice: String(ctx.price),
          tags: ctx.tags || oldData?.tags || [],
          quantity,
          currency: ctx.currency || oldData?.currency || "USD",
          url: ctx.url || oldData?.url,
          highResUrl: ctx.highResUrl || oldData?.highResUrl,
          title: ctx.title || oldData?.title || "",
          viewCount: ctx.viewCount ?? oldData?.viewCount,
          userId: userId!,
          createdAt: oldData?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const newItem: TCart = ctx.collectionId
          ? {
              ...commonItem,
              itemType: "collection",
              fileId: null,
              collectionId: ctx.collectionId,
            }
          : {
              ...commonItem,
              itemType: "asset",
              fileId: ctx.fileId!,
              collectionId: null,
              size:
                ctx.size ||
                (oldData?.itemType === "asset" ? oldData.size : undefined),
            };

        const nextData = [
          ...(current.data ?? []).filter(
            (item) => getCartItemKey(item) !== targetKey,
          ),
          newItem,
        ];
        return {
          ...current,
          data: nextData,
          meta: calculateCartMeta(nextData),
        };
      });

      return { previousCart, previousLocalItem, target };
    },

    onError: (_error, _ctx, context) => {
      if (context?.previousLocalItem) {
        restoreLocalItem(addToLocalCart, context.previousLocalItem);
      } else if (context?.target) {
        removeFromLocalCart(context.target);
      }

      if (context?.previousCart !== undefined) {
        queryClient.setQueryData(
          [`fetch-user-cart-${userId}`],
          context.previousCart,
        );
      } else {
        queryClient.removeQueries({
          queryKey: [`fetch-user-cart-${userId}`],
          exact: true,
        });
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: [`fetch-user-cart-${userId}`],
      });
    },
  });
};
