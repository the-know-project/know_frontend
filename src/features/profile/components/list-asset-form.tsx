"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { IconPlus, IconMinus } from "@tabler/icons-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/shared/ui/form";

export const ListAssetSchema = z.object({
  currency: z.enum(["NGN", "USD", "EUR", "XLM"], {
    required_error: "Please select a currency",
  }),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  price: z
    .string()
    .min(1, "Price is required")
    .refine(
      (val) => {
        const num = Number(val);
        return !isNaN(num) && num >= 0;
      },
      {
        message: "Price must be a valid positive number",
      },
    ),
});

export type IListAssetFormValues = z.infer<typeof ListAssetSchema>;

interface ListAssetFormProps {
  onSubmit: (values: IListAssetFormValues) => void;
  isSubmitting?: boolean;
  defaultCurrency?: "USD" | "NGN" | "EUR" | "XLM" | null;
}

export const ListAssetForm: React.FC<ListAssetFormProps> = ({
  onSubmit,
  isSubmitting = false,
  defaultCurrency,
}) => {
  const form = useForm<IListAssetFormValues>({
    resolver: zodResolver(ListAssetSchema),
    defaultValues: {
      currency: defaultCurrency ?? "NGN",
      price: "",
      quantity: 1, // Set default quantity
    },
  });

  const { setValue, watch } = form;
  const currentPrice = watch("price");
  const currentQuantity = watch("quantity"); // Watch for current quantity

  const incrementPrice = () => {
    const parsed = parseFloat(currentPrice);
    const newPrice = isNaN(parsed) ? 1 : Math.max(0, parsed + 1);
    setValue("price", newPrice.toString(), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const decrementPrice = () => {
    const parsed = parseFloat(currentPrice);
    const newPrice = isNaN(parsed) ? 0 : Math.max(0, parsed - 1);
    setValue("price", newPrice.toString(), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // New functions for quantity
  const incrementQuantity = () => {
    setValue("quantity", currentQuantity + 1, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const decrementQuantity = () => {
    setValue("quantity", Math.max(1, currentQuantity - 1), {
      // Ensure quantity doesn't go below 1
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full space-y-6 font-body text-text-primary"
      >
        <div className="space-y-4">
          {/* Price Input Field */}
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-1.5">
                <FormLabel className="text-caption font-semibold tracking-wider text-text-muted uppercase">
                  Asset Price
                </FormLabel>
                <FormControl>
                  <div className="flex items-center rounded-card border border-border-subtle bg-surface-subtle p-1.5 transition-all duration-300 focus-within:border-action/80 focus-within:bg-surface-raised focus-within:ring-4 focus-within:ring-action/10">
                    {/* Currency Selector integrated into the left side */}
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field: currencyField }) => (
                        <select
                          {...currencyField}
                          className="font-body cursor-pointer border-r border-border-strong bg-transparent py-2 pr-2 pl-3 text-body-sm font-semibold text-text-secondary transition-colors hover:text-action-strong focus:outline-none"
                        >
                          <option value="NGN">NGN</option>
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="XLM">XLM</option>
                        </select>
                      )}
                    />

                    {/* Numeric Input */}
                    <input
                      {...field}
                      type="text"
                      inputMode="decimal"
                      placeholder="0.00"
                      className="font-body placeholder:font-body w-full min-w-0 border-0 bg-transparent px-3 py-2 text-body font-semibold text-text-primary placeholder:text-text-muted focus:ring-0 focus:outline-none"
                    />

                    {/* Stepper controls (Apple-style segmented design) */}
                    <div className="mr-1 flex items-center divide-x divide-border-subtle overflow-hidden rounded-control border border-border-subtle bg-surface-raised shadow-xs">
                      <button
                        type="button"
                        onClick={decrementPrice}
                        className="flex cursor-pointer items-center justify-center p-2 text-text-muted transition-all hover:bg-surface-subtle hover:text-text-primary active:bg-border-subtle"
                        title="Decrement Price"
                      >
                        <IconMinus className="h-4 w-4 stroke-[2.5]" />
                      </button>
                      <button
                        type="button"
                        onClick={incrementPrice}
                        className="flex cursor-pointer items-center justify-center p-2 text-text-muted transition-all hover:bg-surface-subtle hover:text-text-primary active:bg-border-subtle"
                        title="Increment Price"
                      >
                        <IconPlus className="h-4 w-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </FormControl>
                <FormMessage className="font-display mt-1 self-center text-caption font-medium tracking-wider text-status-danger" />
              </FormItem>
            )}
          />

          {/* Quantity Input Field */}
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-1.5">
                <FormLabel className="text-caption font-semibold tracking-wider text-text-muted uppercase">
                  Quantity
                </FormLabel>
                <FormControl>
                  <div className="flex items-center rounded-card border border-border-subtle bg-surface-subtle p-1.5 transition-all duration-300 focus-within:border-action/80 focus-within:bg-surface-raised focus-within:ring-4 focus-within:ring-action/10">
                    {/* No currency selector for quantity */}
                    <input
                      {...field}
                      type="number" // Use type="number" for quantity
                      inputMode="numeric"
                      placeholder="1"
                      className="font-body placeholder:font-body w-full min-w-0 border-0 bg-transparent px-3 py-2 text-body font-semibold text-text-primary placeholder:text-text-muted focus:ring-0 focus:outline-none"
                      onChange={(e) => {
                        // Ensure the value is a number and at least 1
                        const value = Math.max(1, Number(e.target.value));
                        field.onChange(value);
                      }}
                    />

                    {/* Stepper controls for quantity */}
                    <div className="mr-1 flex items-center divide-x divide-border-subtle overflow-hidden rounded-control border border-border-subtle bg-surface-raised shadow-xs">
                      <button
                        type="button"
                        onClick={decrementQuantity}
                        className="flex cursor-pointer items-center justify-center p-2 text-text-muted transition-all hover:bg-surface-subtle hover:text-text-primary active:bg-border-subtle"
                        title="Decrement Quantity"
                      >
                        <IconMinus className="h-4 w-4 stroke-[2.5]" />
                      </button>
                      <button
                        type="button"
                        onClick={incrementQuantity}
                        className="flex cursor-pointer items-center justify-center p-2 text-text-muted transition-all hover:bg-surface-subtle hover:text-text-primary active:bg-border-subtle"
                        title="Increment Quantity"
                      >
                        <IconPlus className="h-4 w-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </FormControl>
                <FormMessage className="font-display mt-1 self-center text-caption font-medium tracking-wider text-status-danger" />
              </FormItem>
            )}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="font-display flex min-h-11 w-full cursor-pointer items-center justify-center rounded-control bg-action-surface px-4 py-3.5 text-body-sm font-semibold tracking-wider text-white shadow-sm shadow-action-surface/10 transition-all duration-300 select-none hover:bg-action-surface-hover active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
        >
          {isSubmitting ? "Processing..." : "List Asset"}
        </button>
      </form>
    </Form>
  );
};
