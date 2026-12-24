"use client";
import { Input } from "@/src/shared/ui/input";
import { Label } from "@/src/shared/ui/label";
import { Button } from "@/src/shared/ui/button";
import { HelpCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function CardDetailsForm() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/checkout/shipping");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-xl space-y-5 px-page-gutter py-card sm:space-y-6 sm:py-section-compact md:px-0"
    >
      {/* Heading */}
      <div className="space-y-1">
        <h2 className="font-heading text-body font-semibold text-text-primary capitalize sm:text-body-lg">
          Input payment details
        </h2>
        <p className="body-copy-muted">
          Enter the exact details as they appear on your card.
        </p>
      </div>

      {/* Card Number */}
      <div className="space-y-1.5">
        <Label
          htmlFor="card-number"
          className="text-caption font-medium text-text-secondary sm:text-body-sm md:text-body"
        >
          Card Number
        </Label>
        <Input
          id="card-number"
          name="cardNumber"
          type="text"
          inputMode="numeric"
          placeholder="0000 0000 0000 0000"
          className="h-11 text-body-sm tracking-widest placeholder:text-caption sm:h-10 md:h-11 md:text-body"
          required
        />
      </div>

      {/* Expiry + CVV */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:gap-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="expiry"
            className="text-caption font-medium text-text-secondary sm:text-body-sm md:text-body"
          >
            Expiration Date
          </Label>
          <Input
            id="expiry"
            name="expiry"
            type="text"
            placeholder="MM/YY"
            className="h-11 text-body-sm placeholder:text-caption sm:h-10 md:h-11 md:text-body"
            required
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1">
            <Label
              htmlFor="cvv"
              className="text-caption font-medium text-text-secondary sm:text-body-sm md:text-body"
            >
              Security Code
            </Label>
            <HelpCircle className="h-3 w-3 flex-shrink-0 text-text-muted sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
          </div>
          <Input
            id="cvv"
            name="cvv"
            type="text"
            inputMode="numeric"
            placeholder="CVV"
            className="h-11 text-body-sm placeholder:text-caption sm:h-10 md:h-11 md:text-body"
            required
          />
        </div>
      </div>

      {/* Security Badge (Optional visual trust element) */}
      <div className="flex items-center justify-center gap-1.5 rounded-control bg-action-soft py-2 sm:py-2.5">
        <svg
          className="h-4 w-4 text-action-strong sm:h-4.5 sm:w-4.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        <p className="font-body text-caption font-medium text-action-soft-foreground">
          Your payment information is secure
        </p>
      </div>

      {/* Proceed Button */}
      <div className="pt-2 sm:pt-3 md:pt-4">
        <Button
          type="submit"
          className="font-body relative inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-control bg-action-surface px-4 text-body-sm font-semibold text-white outline outline-white/10 transition-transform duration-200 hover:bg-action-surface-hover active:scale-95 sm:min-h-11 md:text-body"
        >
          Proceed
        </Button>
      </div>

      {/* Payment Methods Icons (Optional) */}
      <div className="flex items-center justify-center gap-2 pt-2 sm:gap-3 sm:pt-3">
        <p className="text-caption text-text-muted">We accept:</p>
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Visa */}
          <div className="flex h-6 w-9 items-center justify-center rounded-control border border-border-subtle bg-surface-raised sm:h-7 sm:w-10">
            <span className="text-[10px] font-bold text-blue-700 sm:text-xs">
              VISA
            </span>
          </div>
          {/* Mastercard */}
          <div className="flex h-6 w-9 items-center justify-center rounded-control border border-border-subtle bg-surface-raised sm:h-7 sm:w-10">
            <div className="flex gap-0.5">
              <div className="h-3 w-3 rounded-full bg-red-500 opacity-80 sm:h-3.5 sm:w-3.5"></div>
              <div className="-ml-1.5 h-3 w-3 rounded-full bg-orange-500 opacity-80 sm:h-3.5 sm:w-3.5"></div>
            </div>
          </div>
          {/* Verve */}
          <div className="flex h-6 w-9 items-center justify-center rounded-control border border-border-subtle bg-surface-raised sm:h-7 sm:w-10">
            <span className="text-[9px] font-bold text-teal-600 sm:text-[10px]">
              VERVE
            </span>
          </div>
        </div>
      </div>
    </form>
  );
}
