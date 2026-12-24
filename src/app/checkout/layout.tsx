// app/checkout/layout.tsx
import { ReactNode } from "react";
import { CheckoutStepper } from "./components/CheckoutStepper";
import ExploreNav from "@/src/features/explore/components/explore-nav";
import Sidebar from "../../features/profile/layout/buyer-sidebar";

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <ExploreNav />

      <div className="mt-section flex flex-1">
        {/* Hide sidebar on mobile, show on sm and up */}
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        <div className="mx-auto w-full max-w-3xl flex-1 px-page-gutter py-section-compact">
          <CheckoutStepper />
          {children}
        </div>
      </div>
    </div>
  );
}
