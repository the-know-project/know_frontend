"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Eye, TrendingUp, UsersRound } from "lucide-react";

interface EngagementInsightsProps {
  viewsPerFollower?: number | null;
  conversionRate?: number;
}

const EngagementInsights = ({
  viewsPerFollower = 0,
  conversionRate = 0,
}: EngagementInsightsProps) => {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = prefersReducedMotion !== true;
  const safeViewsPerFollower = Number.isFinite(viewsPerFollower)
    ? Math.max(viewsPerFollower ?? 0, 0)
    : null;
  const safeConversionRate = Number.isFinite(conversionRate)
    ? Math.max(conversionRate, 0)
    : 0;
  const ringProgress = Math.min(safeConversionRate, 100);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const compactNumber =
    safeViewsPerFollower === null
      ? "—"
      : new Intl.NumberFormat("en", {
          maximumFractionDigits: 1,
          notation: "compact",
        }).format(safeViewsPerFollower);

  return (
    <section className="w-full py-8 sm:py-10">
      <div className="mb-5 flex items-center gap-3 sm:mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-control bg-brand-soft text-brand-action">
          <TrendingUp className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-heading text-heading-4 font-bold text-text-primary">
            Engagement insights
          </h2>
          <p className="body-copy-muted mt-1">
            See how people discover and purchase your work.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
        <motion.article
          initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldAnimate ? 0.35 : 0 }}
          className="app-card flex min-h-40 items-center gap-4"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-brand-soft text-brand-action">
            <Eye className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="font-body text-body-sm font-medium text-text-secondary">
              Views per follower
            </p>
            <p className="font-heading mt-1 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              {compactNumber}
              {safeViewsPerFollower !== null && (
                <span className="ml-1 text-body-lg font-semibold text-text-muted">
                  ×
                </span>
              )}
            </p>
            <p className="font-body mt-1 text-caption leading-5 text-text-muted">
              {safeViewsPerFollower === null
                ? "This ratio appears after your first follower."
                : "Profile and post views divided by followers. Repeat views count."}
            </p>
          </div>
        </motion.article>

        <motion.article
          initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldAnimate ? 0.35 : 0,
            delay: shouldAnimate ? 0.08 : 0,
          }}
          className="app-card flex min-h-40 items-center gap-4"
        >
          <div className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 112 112"
              className="absolute inset-0 h-full w-full -rotate-90"
              role="img"
              aria-label={`Conversion rate ${safeConversionRate.toFixed(1)} percent`}
            >
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="9"
              />
              <motion.circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="var(--status-success)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={
                  shouldAnimate ? { strokeDashoffset: circumference } : false
                }
                animate={{
                  strokeDashoffset: circumference * (1 - ringProgress / 100),
                }}
                transition={{
                  duration: shouldAnimate ? 1 : 0,
                  delay: shouldAnimate ? 0.15 : 0,
                  ease: "easeOut",
                }}
              />
            </svg>
            <span className="font-heading text-body-lg font-bold text-text-primary tabular-nums">
              {safeConversionRate.toFixed(1)}%
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <UsersRound className="h-4 w-4 text-status-success" />
              <p className="font-body text-body-sm font-medium text-text-secondary">
                Sales conversion
              </p>
            </div>
            <p className="font-heading mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              {safeConversionRate.toFixed(1)}%
            </p>
            <p className="font-body mt-1 text-caption leading-5 text-text-muted">
              Items sold compared with post views.
            </p>
            {safeConversionRate > 100 && (
              <p className="font-body mt-1 text-caption leading-4 text-status-warning">
                Ring fills at 100%; the value can exceed this when multiple
                items sell per view.
              </p>
            )}
          </div>
        </motion.article>
      </div>
    </section>
  );
};

export default EngagementInsights;
