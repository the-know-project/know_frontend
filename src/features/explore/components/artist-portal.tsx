"use client";

import { BlankProfilePicture } from "@/src/constants/constants";
import { useArtistContent } from "../hooks/use-artist-content";
import { useEffect, useRef, useState } from "react";
import { X, RefreshCw, UserRoundPlus } from "lucide-react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Folder, Heart, Image as ImageIcon } from "lucide-react";
import ProfileCard from "@/src/features/profile/components/profile-card";
import { useToggleExploreContent } from "../state/explore-content.store";
import { useTokenStore } from "@/src/features/auth/state/store";
import { selectUserId } from "@/src/features/auth/state/selectors/token.selectors";
import { useFollowUser } from "@/src/features/metrics/hooks/use-follow-user";
import { useUnfollowUser } from "@/src/features/metrics/hooks/use-unfollow-user";
import { useFollowActions } from "@/src/features/metrics/state/store/metrics.store";

interface Props {
  artistId: string;
  onClose: () => void;
}

export default function ArtistPortal({ artistId, onClose }: Props) {
  const [tab, setTab] = useState<"posts" | "collections">("posts");
  const [mounted, setMounted] = useState(false);
  const posts = useArtistContent(artistId, "posts", true);
  const collections = useArtistContent(
    artistId,
    "collections",
    tab === "collections",
  );
  const active = tab === "posts" ? posts : collections;
  const sentinel = useRef<HTMLDivElement>(null);
  const toggleExploreContent = useToggleExploreContent();
  const viewerId = useTokenStore(selectUserId);
  const { mutateAsync: followUser, isPending: isFollowingPending } =
    useFollowUser();
  const { mutateAsync: unfollowUser, isPending: isUnfollowingPending } =
    useUnfollowUser();
  const { useIsUserFollowing } = useFollowActions();
  const isFollowing = useIsUserFollowing(viewerId || "", artistId);
  const isFollowPending = isFollowingPending || isUnfollowingPending;
  const profile =
    posts.data?.pages[0]?.data.profile ??
    collections.data?.pages[0]?.data.profile;
  const items = active.data?.pages.flatMap((page) => page.data.items) ?? [];

  const handleFollowToggle = async () => {
    if (isFollowing) {
      await unfollowUser({ followingId: artistId });
    } else {
      await followUser({ followingId: artistId });
    }
  };

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", keydown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", keydown);
    };
  }, [onClose]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !active.hasNextPage || active.isFetchingNextPage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void active.fetchNextPage();
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [
    active.hasNextPage,
    active.isFetchingNextPage,
    active.fetchNextPage,
    tab,
  ]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.section
          role="dialog"
          aria-modal="true"
          aria-label="Artist profile"
          className="flex h-[90vh] max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-panel bg-surface-raised shadow-floating ring-1 ring-border-subtle"
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          <header className="relative flex min-h-0 shrink-0 basis-[30%] flex-col items-center overflow-y-auto border-b border-border-subtle px-page-gutter pt-5 pb-4 text-center sm:pt-6">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close artist profile"
              className="absolute top-4 right-4 rounded-full p-2 text-text-secondary hover:bg-surface-subtle"
            >
              <X className="h-5 w-5" />
            </button>

            {/*Profile Picture*/}
            <Image
              src={profile?.imageUrl || BlankProfilePicture}
              alt=""
              width={88}
              height={88}
              className="h-22 w-22 rounded-full object-cover"
            />

            {/*Name, username, description*/}
            <h2 className="font-heading text-heading-3 mt-3 text-text-primary capitalize">
              {profile
                ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim() ||
                  profile.username ||
                  "Artist"
                : "Artist profile"}
            </h2>
            {profile?.username && (
              <p className="font-body text-body-sm text-text-muted">
                @{profile.username}
              </p>
            )}
            {profile?.description && (
              <p className="font-body mt-2 max-w-2xl text-body-sm font-light text-text-secondary">
                {profile.description}
              </p>
            )}

            {/*Artist Engagment metircs*/}
            <div className="font-body mt-4 flex items-center justify-center gap-8 text-center">
              <div>
                <p className="text-body font-semibold text-text-primary">
                  {profile?.followerCount ?? 0}
                </p>
                <p className="text-caption font-light text-text-muted">Followers</p>
              </div>
              <div>
                <p className="text-body font-semibold text-text-primary">
                  {profile?.assetCount ?? 0}
                </p>
                <p className="text-caption font-light text-text-muted">Artworks</p>
              </div>
              <div>
                <p className="text-body font-semibold text-text-primary">
                  {profile?.collectionCount ?? 0}
                </p>
                <p className="text-caption font-light text-text-muted">
                  Collections
                </p>
              </div>
            </div>

            {/*Follow button*/}
            {viewerId !== artistId && (
              <button
                type="button"
                onClick={() => void handleFollowToggle()}
                disabled={isFollowPending}
                className="font-display mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-pill bg-action-surface px-5 text-body-sm font-medium tracking-wider text-white transition hover:bg-action-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UserRoundPlus className="h-4 w-4" aria-hidden="true" />
                {isFollowing ? "Unfollow" : "Follow"}
              </button>
            )}
          </header>
          <div
            role="tablist"
            aria-label="Artist content"
            className="relative flex shrink-0"
          >
            {(["posts", "collections"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={`font-display relative z-10 flex-1 border-b-2 border-transparent py-3 text-body-sm font-bold tracking-wider capitalize transition-colors ${tab === value ? "text-text-primary" : "text-text-muted"}`}
              >
                {value}
              </button>
            ))}
            <div
              aria-hidden="true"
              className="absolute right-0 bottom-0 left-0 h-[2px] bg-border-subtle"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 h-[2px] w-1/2 rounded-full bg-text-primary transition-all duration-300"
              style={{ left: tab === "posts" ? "0%" : "50%" }}
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            {active.isLoading ? (
              <div className="body-copy-muted py-16 text-center">
                <p className="font-bebas animate-pulse tracking-wider">
                  Loading {tab}…
                </p>
              </div>
            ) : active.isError ? (
              <div className="py-16 text-center">
                <p className="font-display text-body-sm tracking-wider text-status-danger">
                  Couldn’t load {tab}.
                </p>
                <button
                  type="button"
                  onClick={() => void active.refetch()}
                  className="font-display mt-3 inline-flex items-center gap-2 text-body-sm tracking-wider text-action-strong underline hover:text-action-hover"
                >
                  <RefreshCw className="h-4 w-4" /> Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="body-copy-muted py-16 text-center">
                No {tab} yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) =>
                  tab === "posts" ? (
                    <motion.div
                      key={item.fileId}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: Math.min(index * 0.04, 0.2),
                      }}
                    >
                      <ProfileCard
                        id={item.fileId}
                        title={item.name}
                        views={item.numOfViews ?? 0}
                        createdAt={new Date(
                          item.createdAt,
                        ).toLocaleDateString()}
                        image={item.highResUrl || item.url}
                        price={item.price}
                        currency={item.currency}
                        isListed={Boolean(item.isListed)}
                        showEditControls={false}
                        showLikeControl
                        likeCount={item.numOfLikes ?? 0}
                        onClick={() => {
                          onClose();
                          toggleExploreContent(item.fileId, {
                            id: item.fileId,
                            userId: artistId,
                            creatorProfileUrl:
                              profile?.imageUrl || BlankProfilePicture,
                            creatorName:
                              `${profile?.firstName ?? ""} ${profile?.lastName ?? ""}`.trim(),
                            artName: item.name,
                            description: item.description,
                            artWorkUrl: item.url,
                            highResUrl: item.highResUrl || item.url,
                            extraUrls: item.extraUrls || [],
                            highResExtraUrls: item.extraUrls || [],
                            categories: item.categories || [],
                            tags: item.tags || [],
                            price: Number(item.price) || 0,
                            currency: item.currency,
                            size: item.size || {},
                            numOfLikes: item.numOfLikes || 0,
                            numOfViews: item.numOfViews || 0,
                            numOfComments: 0,
                            isListed: Boolean(item.isListed),
                            createdAt: new Date(item.createdAt),
                          });
                        }}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: Math.min(index * 0.04, 0.2),
                      }}
                    >
                      <Link
                        href={`/collections/${item.id}`}
                        onClick={onClose}
                        className="group block overflow-hidden rounded-card border border-border-subtle bg-surface-subtle transition duration-300 hover:-translate-y-1 hover:shadow-card"
                      >
                        <div className="flex aspect-[4/3] items-center justify-center bg-border-subtle text-text-muted transition group-hover:bg-border-strong">
                          <Folder className="h-20 w-20" strokeWidth={1.1} />
                        </div>
                        <div className="p-4">
                          <h3 className="font-heading text-body-lg font-semibold text-text-primary">
                            {item.title}
                          </h3>
                          <div className="font-body mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-caption text-text-muted">
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="h-3.5 w-3.5" />
                              {item.assetCount ?? item.numOfArt ?? 0} Assets
                            </span>
                            <span>
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Heart className="h-3.5 w-3.5" />
                              {item.likeCount ?? 0}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ),
                )}
              </div>
            )}
            {active.isFetchingNextPage && (
              <p className="body-copy-muted py-5 text-center">
                Loading more…
              </p>
            )}
            {active.hasNextPage && !active.isError && (
              <div ref={sentinel} className="h-4" />
            )}
          </div>
        </motion.section>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
