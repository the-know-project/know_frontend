import { z } from "zod";

export const IAddToLocalCartSchema = z.object({
  fileId: z.string().optional(),
  collectionId: z.string().uuid().optional(),
  price: z.string().or(z.number()),
  quantity: z.number().min(1).max(100),
  url: z.string().min(1),
  currency: z.string().optional(),
  title: z.string().optional(),
  itemType: z.enum(["asset", "collection"]).optional(),
  artistId: z.string().optional(),
  artistFirstName: z.string().optional(),
  artistLastName: z.string().optional(),
  artistProfilePicture: z.string().nullable().optional(),
  viewCount: z.number().nullable().optional(),
  highResUrl: z.string().url().optional(),
  size: z
    .object({
      width: z.number(),
      height: z.number(),
      weight: z.number(),
      depth: z.number().optional(),
      diameter: z.number().optional(),
      length: z.number().optional(),
      weightUnit: z.string().optional(),
      dimensionUnit: z.string().optional(),
      aspectRatio: z.string().optional(),
    })
    .optional(),
  tags: z.array(z.string()).optional(),
});

export const BaseResponseDto = z.object({
  status: z.number(),
  message: z.string(),
});

export const UpdateCartItemQuantitySchema = z.object({
  fileId: z.string(),
  opts: z.enum(["add", "remove"]),
});

export const CartMeta = z.object({
  totalQuantity: z.number(),
  subTotal: z.string().optional(),
  fixedShippingFee: z.string().optional(),
  total: z.string().optional(),
  currencyTotals: z
    .record(
      z.string(),
      z.object({
        subTotal: z.string(),
        fixedShippingFee: z.string(),
        total: z.string(),
      }),
    )
    .optional(),
});
export type TCartMeta = z.infer<typeof CartMeta>;

const CartItemBase = z.object({
  id: z.string().uuid(),
  url: z.string().url().optional(),
  highResUrl: z.string().url().optional(),
  title: z.string(),
  userId: z.string().uuid(),
  artistId: z.string().uuid().optional(),
  artistFirstName: z.string().optional(),
  artistLastName: z.string().optional(),
  artistProfilePicture: z.string().nullable().optional(),
  viewCount: z.number().nullable().optional(),
  quantity: z.number().min(1).max(100),
  price: z.string(),
  unitPrice: z.string().optional(),
  currency: z.string(),
  tags: z.array(z.string()).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

const CartAssetData = CartItemBase.extend({
  itemType: z.literal("asset"),
  fileId: z.string(),
  collectionId: z.null(),
  assetUrl: z.string().optional(),
  size: z.object({
    width: z.number(),
    height: z.number(),
    weight: z.number(),
    depth: z.number().optional(),
    diameter: z.number().optional(),
    length: z.number().optional(),
    weightUnit: z.string().optional(),
    dimensionUnit: z.string().optional(),
    aspectRatio: z.string().optional(),
  }).nullable().optional(),
});

const CartCollectionData = CartItemBase.extend({
  itemType: z.literal("collection"),
  fileId: z.null(),
  collectionId: z.string().uuid(),
});

export const CartData = z.discriminatedUnion("itemType", [
  CartAssetData,
  CartCollectionData,
]);

export const CartResponseDto = z.object({
  status: z.number(),
  message: z.string(),
  data: z.array(CartData).optional(),
  meta: CartMeta.nullable().optional(),
});
