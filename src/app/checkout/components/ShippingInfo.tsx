"use client";

import { Input } from "@/src/shared/ui/input";
import { Button } from "@/src/shared/ui/button";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/shared/ui/form";
import { useFetchShippingInfo } from "@/src/features/shipping/hooks/use-fetch-shipping-info";
import { useCreateShippingInfo } from "@/src/features/shipping/hooks/use-create-shipping-info";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";

const DeliveryMethodSchema = z.enum(["delivery", "pickup"]);
type DeliveryType = z.infer<typeof DeliveryMethodSchema>;

const ShippingSchema = z.object({
  deliveryMethod: DeliveryMethodSchema,
  phone: z.string().min(5, "Phone number is too short"),
  country: z.string().min(1, "Please select a country"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip: z.string().min(1, "ZIP Code is required"),
  houseAddress: z.string().min(1, "House address is required"),
  landmark: z.string().optional(),
});

type ShippingFormValues = z.infer<typeof ShippingSchema>;

export function ShippingInfo() {
  const { data: shippingInfo, isLoading } = useFetchShippingInfo();
  const { mutateAsync: updateShippingInfo } = useCreateShippingInfo();
  const router = useRouter();

  const shippingInfoData = shippingInfo?.data;

  const form = useForm<ShippingFormValues>({
    resolver: zodResolver(ShippingSchema),
    defaultValues: {
      deliveryMethod:
        (shippingInfoData?.deliveryMethod as DeliveryType) || "delivery",
      phone: shippingInfoData?.phoneNumber || "",
      country: shippingInfoData?.country || "",
      city: shippingInfoData?.city || "",
      state: shippingInfoData?.state || "",
      zip: shippingInfoData?.postalCode || "",
      houseAddress: shippingInfoData?.address || "",
      landmark: shippingInfoData?.landmark || "",
    },
  });

  const deliveryMethod = form.watch("deliveryMethod");

  const onSubmit = async (values: ShippingFormValues) => {
    const shippingToastId = toast.loading(`Saving shipping information`, {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });

    const result = await updateShippingInfo({
      deliveryMethod: values.deliveryMethod,
      country: values.country,
      phoneNumber: values.phone,
      city: values.city,
      state: values.state,
      postalCode: values.zip,
      address: values.houseAddress,
      landmark: values.landmark,
    });

    if (result.status === 200 || result.status === 201) {
      toast.success(`Shipping information saved`, {
        id: shippingToastId,
        icon: <ToastIcon />,
        description: <ToastDescription description={result.message} />,
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });

      router.push("/checkout/confirm");
    } else {
      toast.error(`Failed to save shipping information`, {
        id: shippingToastId,
        icon: <ToastIcon />,
        description: <ToastDescription description={result.message} />,
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-danger-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl space-y-5 px-page-gutter py-card sm:space-y-6 sm:py-section-compact md:px-0">
      {/* Heading */}
      <div className="space-y-1">
        <h2 className="font-heading text-body font-semibold text-text-primary capitalize sm:text-body-lg">
          Shipping Information
        </h2>
        <p className="body-copy-muted">
          Enter the correct details to ensure successful delivery to this
          address.
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 sm:space-y-4 md:space-y-5"
        >
          {/* Delivery Method Toggle */}
          <div className="flex gap-2 sm:gap-3 md:gap-4">
            <button
              type="button"
              onClick={() => form.setValue("deliveryMethod", "delivery")}
              className={`font-display flex min-h-11 flex-1 items-center justify-center gap-1 rounded-control border px-2 py-2 text-body-sm tracking-wider transition-colors active:scale-95 sm:gap-1.5 sm:px-3 sm:py-2.5 md:gap-2 md:px-4 md:py-3 md:text-body ${
                deliveryMethod === "delivery"
                  ? "border-brand bg-brand-soft text-brand-soft-foreground"
                  : "border-border-subtle bg-surface-raised text-text-secondary"
              }`}
            >
              <div
                className={`flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full border-2 sm:h-4 sm:w-4 md:h-5 md:w-5 ${
                  deliveryMethod === "delivery"
                    ? "border-brand"
                    : "border-border-strong"
                }`}
              >
                {deliveryMethod === "delivery" && (
                  <div className="h-[10px] w-[10px] rounded-full bg-brand sm:h-2 sm:w-2 md:h-3 md:w-3" />
                )}
              </div>
              <svg
                className="h-[14px] w-[14px] flex-shrink-0 sm:h-[15px] sm:w-[15px] md:h-4 md:w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="1" y="3" width="15" height="13"></rect>
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                <circle cx="5.5" cy="18.5" r="2.5"></circle>
                <circle cx="18.5" cy="18.5" r="2.5"></circle>
              </svg>
              <span className="font-body text-caption font-medium sm:text-body-sm md:text-body">
                Delivery
              </span>
            </button>

            <button
              type="button"
              onClick={() => form.setValue("deliveryMethod", "pickup")}
              className={`font-display flex min-h-11 flex-1 items-center justify-center gap-1 rounded-control border px-2 py-2 text-body-sm tracking-wider transition-colors active:scale-95 sm:gap-1.5 sm:px-3 sm:py-2.5 md:gap-2 md:px-4 md:py-3 md:text-body ${
                deliveryMethod === "pickup"
                  ? "border-brand bg-brand-soft text-brand-soft-foreground"
                  : "border-border-subtle bg-surface-raised text-text-secondary"
              }`}
            >
              <div
                className={`flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full border-2 sm:h-4 sm:w-4 md:h-5 md:w-5 ${
                  deliveryMethod === "pickup"
                    ? "border-brand"
                    : "border-border-strong"
                }`}
              >
                {deliveryMethod === "pickup" && (
                  <div className="h-[10px] w-[10px] rounded-full bg-brand sm:h-2 sm:w-2 md:h-3 md:w-3" />
                )}
              </div>
              <svg
                className="h-[14px] w-[14px] flex-shrink-0 sm:h-[15px] sm:w-[15px] md:h-4 md:w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <span className="font-body text-caption font-medium sm:text-body-sm md:text-body">
                Pickup
              </span>
            </button>
          </div>

          {/* Full Name & Email */}
          {/*<div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0 md:gap-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem className="space-y-1.5 flex flex-col relative w-full">
                  <FormLabel className="signup_form_label">Full Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter full name"
                      className="signup_form_input"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="signup_error_message" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-1.5 flex flex-col relative w-full">
                  <FormLabel className="signup_form_label">Email Address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter email address"
                      className="signup_form_input"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="signup_error_message" />
                </FormItem>
              )}
            />
          </div>*/}

          {/* Phone Number & Country */}
          <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0 md:gap-4">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="relative flex w-full flex-col space-y-1.5">
                  <FormLabel className="signup_form_label">
                    Phone Number
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder="Enter phone number"
                      className="signup_form_input"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="signup_error_message" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem className="relative flex w-full flex-col space-y-1.5">
                  <FormLabel className="signup_form_label">Country</FormLabel>
                  <FormControl>
                    <select
                      className="app-form-control app-form-control-responsive"
                      {...field}
                    >
                      <option value="" className="signup_form_input">
                        Select country
                      </option>
                      <option value="NG">Nigeria</option>
                      <option value="US">United States</option>
                      <option value="GB">United Kingdom</option>
                      <option value="CA">Canada</option>
                    </select>
                  </FormControl>
                  <FormMessage className="signup_error_message" />
                </FormItem>
              )}
            />
          </div>

          {/* City, State & ZIP Code */}
          <div className="space-y-4 sm:grid sm:grid-cols-3 sm:gap-3 sm:space-y-0 md:gap-4">
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem className="relative flex w-full flex-col space-y-1.5">
                  <FormLabel className="signup_form_label">City</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter city"
                      className="signup_form_input"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="signup_error_message" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="state"
              render={({ field }) => (
                <FormItem className="relative flex w-full flex-col space-y-1.5">
                  <FormLabel className="signup_form_label">State</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter state"
                      className="signup_form_input"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="signup_error_message" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="zip"
              render={({ field }) => (
                <FormItem className="relative flex w-full flex-col space-y-1.5">
                  <FormLabel className="signup_form_label">ZIP Code</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="ZIP"
                      className="signup_form_input"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="signup_error_message" />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="houseAddress"
            render={({ field }) => (
              <FormItem className="relative flex w-full flex-col space-y-1.5">
                <FormLabel className="signup_form_label">
                  House Address
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter house address"
                    className="signup_form_input"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="signup_error_message" />
              </FormItem>
            )}
          />

          {/* Landmark */}
          <FormField
            control={form.control}
            name="landmark"
            render={({ field }) => (
              <FormItem className="relative flex w-full flex-col space-y-1.5">
                <FormLabel className="signup_form_label">Landmark</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter nearby landmark"
                    className="signup_form_input"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="signup_error_message" />
              </FormItem>
            )}
          />

          {/* Make Payment Button */}
          <div className="pt-2 sm:pt-3 md:pt-4">
            <Button
              type="submit"
              className="app-button-action w-full py-3"
            >
              Make payment
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
