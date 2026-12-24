import { z } from "zod";
import {
  BaseResponseDto,
  CartData,
  CartResponseDto,
  IAddToLocalCartSchema,
  UpdateCartItemQuantitySchema,
} from "../dto/cart.dto";
import { AddToCartSchema, CartTargetSchema } from "../schema/cart.schema";

export type TCart = z.infer<typeof CartData>;
export type IAddToCart = z.infer<typeof AddToCartSchema>;
export type TCartTarget = z.infer<typeof CartTargetSchema>;
export type IUserCart = z.infer<typeof CartResponseDto>;
export type IAddToLocalCart = z.infer<typeof IAddToLocalCartSchema> &
  TCartTarget;

export const getCartItemKey = (target: {
  fileId?: string | null;
  collectionId?: string | null;
}) =>
  target.collectionId
    ? `collection:${target.collectionId}`
    : `asset:${target.fileId ?? ""}`;

export type IUpdateCartItemQuantity = z.infer<
  typeof UpdateCartItemQuantitySchema
>;

export type IBaseResponse = z.infer<typeof BaseResponseDto>;
