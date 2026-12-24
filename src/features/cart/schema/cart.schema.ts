import { z } from "zod";

export const CartTargetSchema = z.union([
  z.object({
    fileId: z.string().min(1),
    collectionId: z.never().optional(),
  }),
  z.object({
    collectionId: z.string().uuid(),
    fileId: z.never().optional(),
  }),
]);

export const AddToCartSchema = z
  .object({
    userId: z.string().uuid(),
  })
  .and(CartTargetSchema);
