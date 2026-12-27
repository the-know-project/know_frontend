"use client";

import { Info, X } from "lucide-react";
import { useState } from "react";

export default function CollectionPaymentNotice() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Collection payments update"
      className="border-b border-border-subtle bg-surface-subtle px-page-gutter py-3"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <Info
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-action-surface"
        />
        <p className="font-body min-w-0 flex-1 text-body-sm text-text-secondary">
          We’ll start accepting payments for collections from{" "}
          <span className="font-semibold text-text-primary">January 7, 2027</span>.
        </p>
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          aria-label="Dismiss payment announcement"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-muted transition hover:bg-surface-raised hover:text-text-primary focus-visible:ring-2 focus-visible:ring-action-surface focus-visible:outline-none"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
