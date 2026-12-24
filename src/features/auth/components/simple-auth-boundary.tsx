"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTokenStore } from "../state/store";
import { useRoleStore } from "../state/store";

interface SimpleAuthBoundaryProps {
  children: React.ReactNode;
  redirectTo?: string;
  fallback?: React.ComponentType;
}

const DefaultAuthFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-surface-subtle">
    <div className="text-center">
      <div className="mb-4">
        <svg
          className="mx-auto h-12 w-12 text-text-muted"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      </div>
      <h2 className="mb-2 font-heading text-heading-4 font-semibold text-text-primary">
        Session Expired
      </h2>
      <p className="body-copy-muted mb-4">
        Your session has expired. Redirecting to login...
      </p>
      <div className="mx-auto h-4 w-4 animate-spin rounded-full border-2 border-border-subtle border-t-action-strong"></div>
    </div>
  </div>
);

export const SimpleAuthBoundary: React.FC<SimpleAuthBoundaryProps> = ({
  children,
  redirectTo = "/login",
  fallback: Fallback = DefaultAuthFallback,
}) => {
  const router = useRouter();
  const tokenStore = useTokenStore();
  const roleStore = useRoleStore();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (!tokenStore.isAuthenticated || !tokenStore.accessToken) {
      setIsRedirecting(true);

      tokenStore.clearAuth();
      roleStore.clearRole();

      setTimeout(() => {
        router.push(redirectTo);
      }, 1000);

      return;
    }

    const interval = setInterval(() => {
      if (!tokenStore.isAuthenticated || !tokenStore.accessToken) {
        setIsRedirecting(true);

        tokenStore.clearAuth();
        roleStore.clearRole();

        setTimeout(() => {
          router.push(redirectTo);
        }, 1000);
      }
    }, 30000);

    const unsubscribe = useTokenStore.subscribe((state) => {
      if (!state.isAuthenticated && !isRedirecting) {
        setIsRedirecting(true);

        tokenStore.clearAuth();
        roleStore.clearRole();

        setTimeout(() => {
          router.push(redirectTo);
        }, 1000);
      }
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [router, redirectTo, tokenStore, roleStore, isRedirecting]);

  if (isRedirecting) {
    return <Fallback />;
  }

  if (!tokenStore.isAuthenticated || !tokenStore.accessToken) {
    return <Fallback />;
  }

  return <>{children}</>;
};
