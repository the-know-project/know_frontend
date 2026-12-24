"use client";
import { RadioGroup } from "@headlessui/react";
import { Banknote, Bitcoin, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";

const methods = [
  {
    value: "card",
    label: "Pay with debit card",
    icon: <CreditCard size={16} className="sm:h-[18px] sm:w-[18px]" />,
  },
  {
    value: "transfer",
    label: "Pay with transfer",
    icon: <Banknote size={16} className="sm:h-[18px] sm:w-[18px]" />,
  },
  {
    value: "crypto",
    label: "Pay with crypto",
    icon: <Bitcoin size={16} className="sm:h-[18px] sm:w-[18px]" />,
  },
];

export const PaymentMethodForm = () => {
  const router = useRouter();

  const handleProceed = () => {
    router.push("/checkout/card-details");
  };

  return (
    <div className="mx-auto max-w-xl space-y-4 px-page-gutter py-section-compact sm:space-y-6 sm:px-0">
      <div>
        <h2 className="font-heading text-body font-semibold text-text-primary capitalize sm:text-body-lg">
          Choose a payment method
        </h2>
        <p className="body-copy-muted">
          Choose your preferred payment method.
        </p>
      </div>

      <RadioGroup>
        <div className="space-y-3 sm:space-y-4">
          {methods.map((method) => (
            <RadioGroup.Option
              key={method.value}
              value={method.value}
              className={({ checked }) =>
                `font-body flex cursor-pointer items-center justify-between rounded-control border px-3 py-2.5 text-body-sm font-semibold transition-colors sm:px-4 sm:py-3 ${
                  checked
                    ? "border-brand bg-brand-soft text-brand-soft-foreground"
                    : "border-border-subtle bg-surface-raised text-text-secondary"
                }`
              }
            >
              {({ checked }) => (
                <>
                  <div className="flex items-center gap-2">
                    <div
                      className={`h-3.5 w-3.5 flex-shrink-0 rounded-full border-2 sm:h-4 sm:w-4 ${
                        checked
                          ? "border-brand bg-brand"
                          : "border-border-strong"
                      }`}
                    />
                    <span className="text-body-sm sm:text-body">{method.label}</span>
                  </div>
                  {method.icon}
                </>
              )}
            </RadioGroup.Option>
          ))}
        </div>
      </RadioGroup>

      <button
        onClick={handleProceed}
        className="font-display relative z-10 mt-section-compact min-h-11 w-full rounded-control bg-action-surface px-4 py-2 text-body-sm font-normal tracking-wider text-white shadow-sm transition-all duration-300 hover:scale-105 hover:bg-action-surface-hover active:scale-95 sm:text-body"
      >
        Proceed
      </button>
    </div>
  );
};
