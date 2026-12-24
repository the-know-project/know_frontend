"use client";

import Image from "next/image";
import {
  CalendarDays,
  Image as ImageIcon,
  MessageCircle,
  PackageOpen,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";
import { usePostPerformance } from "../hooks/use-post-performance";
import { useInfiniteScroll } from "@/src/features/explore/hooks/use-infinite-scroll";

const numberFormatter = new Intl.NumberFormat("en");
const dateFormatter = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const formatPostDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : dateFormatter.format(date);
};

export const PostPerformanceDashboard = () => {
  const postPerformanceHookResult = usePostPerformance({ limit: 10 });

  const infiniteScrollResult = useInfiniteScroll({
    onLoadMore: postPerformanceHookResult.loadMore,
    hasNextPage: postPerformanceHookResult.hasNextPage,
    isLoadingMore: postPerformanceHookResult.isLoadingMore,
    threshold: 200,
    enabled: true,
  });

  const {
    posts,
    isLoading,
    isLoadingMore,
    error,
    hasNextPage,
    totalItems,
    canLoadMore,
    isEmpty,
    refetch,
  } = postPerformanceHookResult;

  const { sentinelRef } = infiniteScrollResult;

  if (isLoading) {
    return (
      <div
        aria-label="Loading post performance"
        aria-busy="true"
        className="space-y-4"
      >
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-card bg-surface-subtle"
            />
          ))}
        </div>
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-card bg-surface-subtle"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-card border border-status-danger/30 bg-status-danger/10 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-heading text-heading-4 font-bold text-status-danger">
            Performance data could not load
          </h3>
          <p className="font-body mt-1 text-body-sm text-status-danger">{error}</p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="font-body inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-status-danger/30 bg-surface-raised px-4 text-body-sm font-semibold text-status-danger transition hover:bg-status-danger/10"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-card border border-dashed border-border-strong bg-surface-subtle px-5 py-10 text-center sm:min-h-72">
        <div className="flex h-14 w-14 items-center justify-center rounded-card bg-surface-raised text-text-muted shadow-sm ring-1 ring-border-subtle">
          <PackageOpen className="h-7 w-7" />
        </div>
        <h3 className="font-heading text-heading-4 mt-4 font-bold text-text-primary">
          Your post insights will show up here
        </h3>
        <p className="body-copy-muted mt-1 max-w-sm leading-6">
          Publish artwork to see its orders and comments together in one place.
        </p>
      </div>
    );
  }

  const totalOrders = posts.reduce((sum, post) => sum + post.ordersCount, 0);
  const totalComments = posts.reduce((sum, post) => sum + post.commentCount, 0);
  const summary = [
    {
      label: "Posts",
      value: totalItems || posts.length,
      detail: "published",
      icon: ImageIcon,
      color: "bg-brand-soft text-brand-soft-foreground",
    },
    {
      label: "Orders",
      value: totalOrders,
      detail: "on loaded posts",
      icon: ShoppingCart,
      color: "bg-status-success/10 text-status-success",
    },
    {
      label: "Comments",
      value: totalComments,
      detail: "on loaded posts",
      icon: MessageCircle,
      color: "bg-action-soft text-action-soft-foreground",
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {summary.map(({ label, value, detail, icon: Icon, color }) => (
          <article
            key={label}
            className="app-card min-w-0"
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-control ${color}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="font-body truncate text-caption font-medium text-text-secondary sm:text-body-sm">
                {label}
              </span>
            </div>
            <p className="font-heading mt-3 text-heading-4 font-bold text-text-primary tabular-nums sm:text-heading-3">
              {numberFormatter.format(value)}
            </p>
            <p className="font-body mt-0.5 text-caption leading-4 text-text-muted">
              {detail}
            </p>
          </article>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <h3 className="font-heading text-body font-bold text-text-primary sm:text-body-lg">
            Artwork performance
          </h3>
          <p className="body-copy-muted mt-1">
            Orders and comments for each post
          </p>
        </div>
        <span className="font-body shrink-0 rounded-pill bg-surface-subtle px-3 py-1.5 text-caption font-medium text-text-secondary">
          {numberFormatter.format(posts.length)} of{" "}
          {numberFormatter.format(totalItems || posts.length)}
        </span>
      </div>

      <div className="hidden overflow-hidden rounded-card border border-border-subtle bg-surface-raised shadow-card lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead className="bg-surface-subtle">
              <tr className="font-body border-b border-border-subtle text-caption font-semibold tracking-wide text-text-muted uppercase">
                <th scope="col" className="px-5 py-3 font-semibold">
                  Artwork
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Orders
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Comments
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Published
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {posts.map((post) => (
                <tr
                  key={post.fileId}
                  className="transition-colors hover:bg-surface-subtle"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-control bg-surface-subtle ring-1 ring-border-subtle">
                        <Image
                          src={post.url}
                          alt={post.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <p className="font-heading max-w-[340px] truncate text-body-sm font-semibold text-text-primary">
                        {post.title}
                      </p>
                    </div>
                  </td>
                  <td className="font-body px-4 py-3.5 text-center text-body-sm font-semibold text-text-primary tabular-nums">
                    {numberFormatter.format(post.ordersCount)}
                  </td>
                  <td className="font-body px-4 py-3.5 text-center text-body-sm font-semibold text-text-primary tabular-nums">
                    {numberFormatter.format(post.commentCount)}
                  </td>
                  <td className="font-body px-5 py-3.5 text-body-sm text-text-muted">
                    {formatPostDate(post.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 lg:hidden">
        {posts.map((post) => (
          <article
            key={post.fileId}
            className="app-card transition-shadow hover:shadow-card"
          >
            <div className="flex gap-3 sm:gap-4">
              <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-control bg-surface-subtle ring-1 ring-border-subtle sm:h-20 sm:w-20">
                <Image
                  src={post.url}
                  alt={post.title}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <h4 className="font-heading line-clamp-2 text-body-sm leading-5 font-semibold text-text-primary sm:text-body">
                  {post.title}
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-body inline-flex min-h-8 items-center gap-1.5 rounded-control bg-status-success/10 px-2.5 text-caption font-medium text-status-success">
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {numberFormatter.format(post.ordersCount)} orders
                  </span>
                  <span className="font-body inline-flex min-h-8 items-center gap-1.5 rounded-control bg-action-soft px-2.5 text-caption font-medium text-action-soft-foreground">
                    <MessageCircle className="h-3.5 w-3.5" />
                    {numberFormatter.format(post.commentCount)} comments
                  </span>
                </div>
              </div>
            </div>
            <div className="font-body mt-3 flex items-center gap-1.5 border-t border-border-subtle pt-3 text-caption text-text-muted">
              <CalendarDays className="h-3.5 w-3.5" />
              Published {formatPostDate(post.createdAt)}
            </div>
          </article>
        ))}
      </div>

      {canLoadMore && (
        <div ref={sentinelRef} aria-hidden="true" className="h-2 w-full" />
      )}

      {isLoadingMore && (
        <div
          className="font-body flex items-center justify-center gap-2 py-4 text-body-sm text-text-muted"
          role="status"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
          Loading more posts…
        </div>
      )}

      {!hasNextPage && posts.length > 0 && (
        <p className="font-body border-t border-border-subtle pt-4 text-center text-caption text-text-muted">
          You’re all caught up
        </p>
      )}
    </div>
  );
};
