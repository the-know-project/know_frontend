import { create } from "zustand";
import { persist, subscribeWithSelector } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import {
  getCartItemKey,
  IAddToLocalCart,
  TCartTarget,
} from "../types/cart.types";

export interface ICartItems {
  itemType: "asset" | "collection";
  fileId?: string;
  collectionId?: string;
  quantity: number;
  price: number;
  unitPrice: number;
  currency: string;
  url: string;
  title: string;
  highResUrl?: string;
  artistId?: string;
  artistFirstName?: string;
  artistLastName?: string;
  artistProfilePicture?: string | null;
  viewCount?: number | null;
  size?: IAddToLocalCart["size"];
  tags?: string[];
}

const parsePrice = (price: number | string | undefined): number => {
  if (typeof price === "number") return Number.isFinite(price) ? price : 0;

  if (typeof price === "string") {
    const parsedPrice = Number(price.replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsedPrice) ? parsedPrice : 0;
  }

  return 0;
};

interface CartState {
  cart: Record<string, ICartItems>;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;

  addToCart: (ctx: IAddToLocalCart) => void;
  removeFromCart: (target: TCartTarget) => void;
  isItemInCart: (target: TCartTarget | string) => boolean;
  getItemProps: (target: TCartTarget | string) => ICartItems;
  initializeCart: (items: ICartItems[]) => void;
  clearCartItems: () => void;

  getCartItems: () => ICartItems[];
  incrementItemQuantity: (fileId: string) => void;
  decrementItemQuantity: (fileId: string) => void;

  getItemsFileIds: () => string[];
  getTotalItemsCount: () => number;
}

export const useCartStore = create<CartState>()(
  subscribeWithSelector(
    persist(
      immer((set, get) => ({
        cart: {},
        _hasHydrated: false,
        setHasHydrated: (state) =>
          set(() => ({
            _hasHydrated: state,
          })),

        addToCart: (ctx: IAddToLocalCart) =>
          set((state) => {
            const target = ctx.collectionId
              ? { collectionId: ctx.collectionId }
              : { fileId: ctx.fileId! };
            const unitPrice = parsePrice(ctx.price);
            const key = getCartItemKey(target);

            state.cart[key] = {
              ...target,
              itemType: ctx.collectionId ? "collection" : "asset",
              quantity: ctx.quantity,
              price: unitPrice * ctx.quantity,
              unitPrice,
              currency: ctx.currency ?? "USD",
              url: ctx.url,
              title: ctx.title ?? "",
              highResUrl: ctx.highResUrl,
              artistId: ctx.artistId,
              artistFirstName: ctx.artistFirstName,
              artistLastName: ctx.artistLastName,
              artistProfilePicture: ctx.artistProfilePicture,
              viewCount: ctx.viewCount,
              size: ctx.size,
              tags: ctx.tags,
            };
          }),

        removeFromCart: (target) =>
          set((state) => {
            const key = getCartItemKey(target);
            if (state.cart[key]) {
              delete state.cart[key];
            }
          }),

        isItemInCart: (target) => {
          const state = get();
          const cartTarget = typeof target === "string" ? { fileId: target } : target;
          return getCartItemKey(cartTarget) in state.cart;
        },

        getItemProps: (target) => {
          const state = get();
          const cartTarget = typeof target === "string" ? { fileId: target } : target;
          const key = getCartItemKey(cartTarget);
          return (
            state.cart[key] ?? {
              ...cartTarget,
              itemType: cartTarget.collectionId ? "collection" : "asset",
              quantity: 0,
              price: 0,
              unitPrice: 0,
              currency: "USD",
              url: "",
              title: "",
            }
          );
        },

        incrementItemQuantity: (fileId) =>
          set((state) => {
            const key = getCartItemKey({ fileId });
            if (state.cart[key]) {
              const item = state.cart[key];
              item.quantity += 1;
              item.price = item.unitPrice * item.quantity;
            }
          }),

        decrementItemQuantity: (fileId) =>
          set((state) => {
            const key = getCartItemKey({ fileId });
            if (state.cart[key]) {
              const item = state.cart[key];
              item.quantity -= 1;
              if (item.quantity <= 0) {
                delete state.cart[key];
              } else {
                item.price = item.unitPrice * item.quantity;
              }
            }
          }),

        initializeCart: (items) =>
          set((state) => {
            state.cart = Object.fromEntries(
              items.map((item) => [getCartItemKey(item), item]),
            );
          }),

        clearCartItems: () =>
          set((state) => {
            state.cart = {};
          }),

        getCartItems: () => {
          const state = get();
          return Object.values(state.cart);
        },

        getItemsFileIds: () => {
          const state = get();
          return Object.values(state.cart).flatMap((item) =>
            item.fileId ? [item.fileId] : [],
          );
        },

        getTotalItemsCount: () => {
          const state = get();
          return Object.values(state.cart).reduce(
            (acc, item) => acc + item.quantity,
            0,
          );
        },
      })),

      {
        name: "cart-storage",
        storage: {
          getItem: (name) => {
            if (typeof window === "undefined") return null;
            const str = localStorage.getItem(name);
            return str ? JSON.parse(str) : null;
          },
          setItem: (name, value) => {
            if (typeof window === "undefined") return;
            localStorage.setItem(name, JSON.stringify(value));
          },
          removeItem: (name) => {
            if (typeof window === "undefined") return;
            localStorage.removeItem(name);
          },
        },
        onRehydrateStorage: () => (state) => {
          if (!state) return;
          state.initializeCart(
            Object.values(state.cart).map((item) => ({
              ...item,
              itemType: item.collectionId ? "collection" : "asset",
              unitPrice:
                item.unitPrice ??
                (item.quantity > 0 ? item.price / item.quantity : 0),
              currency: item.currency ?? "USD",
              title: item.title ?? "",
            })),
          );
          state.setHasHydrated(true);
        },
      },
    ),
  ),
);

export const useGetItemsFileIds = () =>
  useCartStore((state) => state.getItemsFileIds());

export const useIsItemInCart = (target: TCartTarget | string) =>
  useCartStore((state) => state.isItemInCart(target));

export const useGetTotalItemsCount = () =>
  useCartStore((state) => state.getTotalItemsCount());

export const useCartHydration = () =>
  useCartStore((state) => state._hasHydrated);

export const useCartActions = () => {
  const addToCart = useCartStore((state) => state.addToCart);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const clearCartItems = useCartStore((state) => state.clearCartItems);
  const getCartItems = useCartStore((state) => state.getCartItems);
  const initializeCart = useCartStore((state) => state.initializeCart);

  const getItemProps = useCartStore((state) => state.getItemProps);

  const incrementQuantity = useCartStore(
    (state) => state.incrementItemQuantity,
  );
  const decrementQuantity = useCartStore(
    (state) => state.decrementItemQuantity,
  );

  return {
    addToCart,
    getCartItems,
    removeFromCart,
    clearCartItems,
    initializeCart,
    incrementQuantity,
    decrementQuantity,
    getItemProps,
  };
};
