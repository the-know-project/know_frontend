import { z } from "zod";

export const Pagination = z.object({
  currentPage: z.number().min(1),
  totalPages: z.number().min(1).max(100),
  totalItems: z.number(),
  itemsPerPage: z.number(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});

export const OrdersData = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  sellerId: z.string().uuid().optional(),
  sellerid: z.string().uuid().optional(),
  itemType: z.enum(["asset", "collection"]),
  fileId: z.string().nullable(),
  collectionId: z.string().uuid().nullable(),
  currency: z.string(),
  assetUrl: z.string().nullable(),
  highResUrl: z.string().nullable(),
  name: z.string(),
  artistFirstName: z.string().nullable(),
  artistLastName: z.string().nullable(),
  artistProfilePicture: z.string().nullable().optional(),
  quantity: z.number().min(1).max(100),
  price: z.string(),
  totalAmount: z.string(),
  viewCount: z.number().nullable().optional(),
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
  tags: z.array(z.string()).optional(),
  status: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
});

const AssetOrderItem = z.object({
  itemType: z.literal("asset"),
  fileId: z.string(),
  name: z.string(),
  price: z.string(),
  quantity: z.number().min(1),
  currency: z.string().optional(),
  userId: z.string().uuid().optional(),
});

const CollectionOrderItem = z.object({
  itemType: z.literal("collection"),
  collectionId: z.string().uuid(),
  quantity: z.literal(1).optional(),
});

export const OrderItems = z.array(
  z.discriminatedUnion("itemType", [AssetOrderItem, CollectionOrderItem]),
);

export const OrderSummaryData = z.object({
  totalOrders: z.number(),
  completedOrders: z.number(),
  pendingOrders: z.number(),
  rejectedOrders: z.number(),
  totalAmountSpent: z.string(),
});

export const CreateOrderDto = z.object({
  userId: z.string().uuid().optional(),
  items: OrderItems,
  collectionId: z.string().uuid().optional(),
});

export const FetchUserOrdersDto = z.object({
  status: z.number(),
  message: z.string(),
  data: z.object({
    orders: z.array(OrdersData),
    pagination: Pagination,
  }),
});

export const OrdersByIdDto = z.object({
  status: z.number(),
  message: z.string(),
  data: OrdersData,
});

export const OrdersSummaryDto = z.object({
  status: z.number(),
  message: z.string(),
  data: OrderSummaryData,
});

export const OrderStatus = z.enum([
  "pending",
  "accepted",
  "rejetced",
  "fulfilled",
  "completed",
]);

export const FetchUserOrders = z.object({
  userId: z.string().uuid(),
  page: z.number().optional(),
  limit: z.number().optional(),
  status: OrderStatus.optional(),
});

export const CreateOrderResponseDto = z.object({
  status: z.number(),
  message: z.string(),
  data: z.object({
    totalOrders: z.number(),
    totalQuantity: z.number(),
    totalAmount: z.string().nullable().optional(),
    totalAmounts: z.record(z.string(), z.string()),
  }),
});
