"use client";

import { ArtistProfileToggle } from "@/src/constants/constants";
import { formatDateToReadable } from "@/src/utils/date";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useRef, useEffect, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import {
  Folder,
  Heart,
  Image as ImageIcon,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import InfiniteLoadingIndicator from "../../../explore/components/infinite-loading-indicator";
import { useInfiniteScroll } from "../../../explore/hooks/use-infinite-scroll";
import ProfileCard from "../../components/profile-card";
import { TUserAssetData } from "../dto/artist.dto";
import { useSimpleInfiniteUserPosts } from "../hooks/use-fetch-user-posts";
import { IUser } from "@/src/features/auth/state/interface/auth.interface";
import Stats from "./artist-stats";
import ProfileCardSkeletonGrid from "../../layout/profile-card-skeleton";
import { useCanFetchData } from "@/src/features/auth/hooks/use-optimized-auth";
import ArtDetails from "@/src/shared/components/art-details";
import { IExploreContent } from "@/src/shared/hooks/interface/shared.interface";
import { useToggleExploreContent } from "@/src/features/explore/state/explore-content.store";
import UploadCanvas from "@/src/features/upload/components/upload-canvas";
import { useArtistCollections } from "@/src/features/collections/hooks/use-artist-collections";
import CollectionPickerDialog from "@/src/features/collections/components/collection-picker-dialog";
import type { CollectionOverview } from "@/src/features/collections/types/collection.types";
import { useDeleteCollection } from "@/src/features/collections/hooks/use-delete-collection";
import { useRoleStore, useTokenStore } from "@/src/features/auth/state/store";
import { selectUser } from "@/src/features/auth/state/selectors/token.selectors";
import CollectionPublicLinkDialog from "@/src/features/collections/components/collection-public-link-dialog";

interface ArtistProfileGridProps {
  user: IUser;
}

const ArtistProfileGrid = ({ user }: ArtistProfileGridProps) => {
  const canFetch = useCanFetchData();
  const viewer = useTokenStore(selectUser);
  const role = useRoleStore((state) => state.role);
  const canManageCollectionLinks = Boolean(
    viewer && viewer.id === user.id && role === "ARTIST",
  );
  const [activeToggle, setActiveToggle] = useState<string>("posts");
  const [mounted, setMounted] = useState(false);
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [editingPost, setEditingPost] = useState<TUserAssetData | null>(null);
  const [collectionAssetId, setCollectionAssetId] = useState<string | null>(
    null,
  );
  const [openCollectionMenu, setOpenCollectionMenu] = useState<string | null>(
    null,
  );
  const [deleteErrorId, setDeleteErrorId] = useState<string | null>(null);
  const [linkDialogCollectionId, setLinkDialogCollectionId] = useState<
    string | null
  >(null);
  const deleteCollection = useDeleteCollection();

  const toggleExploreContent = useToggleExploreContent();

  useEffect(() => setMounted(true), []);

  const handleOpenArtDetails = (post: TUserAssetData) => {
    const content: IExploreContent = {
      id: post.fileId,
      userId: user.id,
      creatorProfileUrl: user.imageUrl,
      creatorName:
        `${post.firstName || user.firstName} ${post.lastName || ""}`.trim(),
      artName: post.name,
      description: post.description ?? null,
      artWorkUrl: post.url,
      highResUrl: post.highResUrl || post.url,
      extraUrls: post.extraUrls || [],
      highResExtraUrls: post.highResExtraUrls || [],
      categories: post.categories,
      tags: post.tags,
      price: post.price,
      currency: post.currency,
      quantity: post.quantity,
      size: {
        width: post.size.width,
        height: post.size.height,
        depth: post.size.depth,
        diameter: post.size.diameter,
        length: post.size.length,
        aspectRatio: post.size.aspectRatio,
        weight: post.size.weight,
        weightUnit: post.size.weightUnit,
        dimensionUnit: post.size.dimensionUnit,
      },
      numOfLikes: post.numOfLikes,
      numOfViews: post.numOfViews,
      numOfComments: 0,
      isListed: post.isListed,
      createdAt: post.createdAt,
    };

    const viewportPosition = {
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
    };

    toggleExploreContent(post.fileId, content, viewportPosition);
  };

  useEffect(() => {
    const activeTabElement = tabRefs.current.get(activeToggle);
    if (activeTabElement) {
      setIndicatorStyle({
        left: activeTabElement.offsetLeft,
        width: activeTabElement.offsetWidth,
      });
    }
  }, [activeToggle]);

  const postsHookResult = useSimpleInfiniteUserPosts({
    userId: user.id,
    limit: 12,
  });
  const collectionsHookResult = useArtistCollections(
    user.id,
    canFetch && activeToggle === "collections",
  );

  const infiniteScrollResult = useInfiniteScroll({
    onLoadMore: postsHookResult.loadMore,
    hasNextPage: postsHookResult.hasNextPage,
    isLoadingMore: postsHookResult.isLoadingMore,
    threshold: 200,
    enabled: activeToggle === "posts",
  });
  const collectionsScroll = useInfiniteScroll({
    onLoadMore: () => collectionsHookResult.fetchNextPage(),
    hasNextPage: Boolean(collectionsHookResult.hasNextPage),
    isLoadingMore: collectionsHookResult.isFetchingNextPage,
    threshold: 200,
    enabled: activeToggle === "collections",
  });

  const {
    posts,
    isLoading,
    isLoadingMore,
    hasNextPage,
    error,
    isEmpty,
    canLoadMore,
  } = postsHookResult;

  const { sentinelRef } = infiniteScrollResult;
  const collections =
    collectionsHookResult.data?.pages.flatMap((page) => page.data.items) ?? [];

  const variants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentTab: string,
  ) => {
    const currentIndex = ArtistProfileToggle.findIndex(
      (toggle) => toggle.name === currentTab,
    );
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight")
      nextIndex = (currentIndex + 1) % ArtistProfileToggle.length;
    else if (event.key === "ArrowLeft")
      nextIndex =
        (currentIndex - 1 + ArtistProfileToggle.length) %
        ArtistProfileToggle.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = ArtistProfileToggle.length - 1;
    else return;

    event.preventDefault();
    const nextTab = ArtistProfileToggle[nextIndex].name;
    setActiveToggle(nextTab);
    tabRefs.current.get(nextTab)?.focus();
  };

  const renderPostsContent = () => {
    if (!canFetch || isLoading) {
      return <ProfileCardSkeletonGrid />;
    }

    if (error && posts.length === 0) {
      return (
        <div className="col-span-full flex flex-col items-center justify-center py-20">
          <div className="text-center">
            <p className="body-copy-muted mb-4">
              Failed to load posts: {error}
            </p>
            <button
              type="button"
              onClick={() => void postsHookResult.refetch()}
              className="app-button-action py-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        </div>
      );
    }

    if (isEmpty) {
      return (
        <div className="col-span-full flex flex-col items-center justify-center py-20">
          <div className="flex flex-col items-center text-center">
            <span className="rounded-card bg-surface-subtle text-text-muted mb-4 flex h-12 w-12 items-center justify-center">
              <ImageIcon aria-hidden="true" className="h-6 w-6" />
            </span>
            <p className="font-display text-body-lg text-text-primary font-semibold tracking-wider">
              No posts yet
            </p>
            <p className="body-copy-muted mt-1 max-w-xs leading-6">
              Artwork shared by this artist will appear here.
            </p>
          </div>
        </div>
      );
    }

    return (
      <>
        <AnimatePresence>
          {posts.map((post: TUserAssetData, index: number) => (
            <motion.div
              key={post.fileId}
              variants={variants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{
                delay: Math.min(index, 10) * 0.035,
                ease: "easeOut",
                duration: 0.22,
              }}
              className="w-full min-w-0"
            >
              <ProfileCard
                id={post.fileId}
                title={post.name}
                views={post.numOfViews}
                createdAt={formatDateToReadable(post.createdAt.toString())}
                image={post.highResUrl || post.url}
                currency={post.currency}
                price={post.price}
                role={user.role as string}
                isListed={post.isListed}
                isPrivacyToggled={post.isPrivacyToggled}
                onClick={() => handleOpenArtDetails(post)}
                onEditPost={() => setEditingPost(post)}
                onAddToCollection={() => setCollectionAssetId(post.fileId)}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoadingMore && (
          <div className="col-span-full flex w-full justify-center py-4">
            <InfiniteLoadingIndicator />
          </div>
        )}

        {/* Sentinel element for intersection observer */}
        {canLoadMore && (
          <div
            ref={sentinelRef}
            aria-hidden="true"
            className="col-span-full h-6 w-full"
          />
        )}

        {!hasNextPage && posts.length > 0 && (
          <div className="border-border-subtle col-span-full w-full pt-[200px] text-center">
            <p className="font-display text-body-sm text-text-secondary tracking-wider">
              You've reached the end of the posts
            </p>
          </div>
        )}
      </>
    );
  };

  return (
    <section className="px-page-gutter -mt-8 flex w-full flex-col md:-mt-10">
      {editingPost && (
        <div className="bg-surface-raised fixed inset-0 z-[100] overflow-y-auto">
          <UploadCanvas
            key={editingPost.fileId}
            mode="edit"
            asset={editingPost}
            onCancel={() => setEditingPost(null)}
            onComplete={() => setEditingPost(null)}
          />
        </div>
      )}
      {collectionAssetId && (
        <CollectionPickerDialog
          artistId={user.id}
          fileId={collectionAssetId}
          onClose={() => setCollectionAssetId(null)}
        />
      )}
      <ArtDetails />
      <div className="w-full items-center justify-center">
        <div
          role="tablist"
          aria-label="Artist profile sections"
          className="relative flex flex-row items-center justify-between"
        >
          {ArtistProfileToggle.map((toggle) => (
            <button
              key={toggle.id}
              ref={(el) => {
                if (el) tabRefs.current.set(toggle.name, el);
              }}
              type="button"
              role="tab"
              aria-selected={activeToggle === toggle.name}
              tabIndex={activeToggle === toggle.name ? 0 : -1}
              aria-controls="artist-profile-panel"
              className="rounded-t-card hover:bg-surface-subtle focus-visible:ring-border-strong flex min-h-12 flex-1 flex-col items-center justify-center transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
              onClick={() => setActiveToggle(toggle.name)}
              onKeyDown={(event) => handleTabKeyDown(event, toggle.name)}
            >
              <p
                className={`font-display text-body-sm sm:text-body lg:text-body-lg capitalize ${
                  activeToggle === toggle.name
                    ? "text-text-primary font-semibold transition-colors duration-300"
                    : "text-text-muted"
                }`}
              >
                {toggle.name}
              </p>
            </button>
          ))}
          {/* Continuous line background */}
          <div
            aria-hidden="true"
            className="bg-border-subtle absolute right-0 bottom-0 left-0 h-[2px]"
          ></div>
          {/* Active section highlight */}
          <div
            aria-hidden="true"
            className="bg-text-primary absolute bottom-0 h-[2px] rounded-full transition-all duration-300"
            style={{ left: indicatorStyle.left, width: indicatorStyle.width }}
          ></div>
        </div>
      </div>
      <div
        id="artist-profile-panel"
        role="tabpanel"
        tabIndex={0}
        aria-label={`${activeToggle} content`}
        className="bg-surface-raised mt-4 grid min-h-screen w-full grid-cols-1 content-start items-start gap-y-6 pb-16 md:grid-cols-2 md:gap-x-5 md:gap-y-8 lg:gap-x-7"
      >
        {activeToggle === "posts" && renderPostsContent()}
        {activeToggle === "stats" && (
          <div className="col-span-full flex w-full flex-col items-center justify-center">
            <Stats />
          </div>
        )}
        {activeToggle === "collections" &&
          (!canFetch || collectionsHookResult.isLoading) && (
            <ProfileCardSkeletonGrid aspectRatio="landscape" />
          )}
        {activeToggle === "collections" && collectionsHookResult.isError && (
          <div className="col-span-full flex flex-col items-center justify-center py-20">
            <p className="body-copy-muted mb-4">Failed to load collections.</p>
            <button
              type="button"
              onClick={() => void collectionsHookResult.refetch()}
              className="app-button-action py-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        )}
        {activeToggle === "collections" &&
          canFetch &&
          !collectionsHookResult.isLoading &&
          !collectionsHookResult.isError &&
          collections.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-20">
              <span className="rounded-card bg-surface-subtle text-text-muted mb-4 flex h-12 w-12 items-center justify-center">
                <Folder aria-hidden="true" className="h-8 w-8" />
              </span>
              <p className="font-display text-body-lg text-text-primary font-semibold tracking-wider">
                No collections yet
              </p>
              <p className="body-copy-muted mt-1 max-w-xs text-center leading-6">
                Collections created by this artist will appear here.
              </p>
            </div>
          )}
        {activeToggle === "collections" &&
          canFetch &&
          !collectionsHookResult.isLoading &&
          !collectionsHookResult.isError &&
          collections.map((collection: CollectionOverview, index: number) => (
            <motion.article
              key={collection.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.24,
                delay: Math.min(index, 10) * 0.035,
              }}
              className="relative w-full min-w-0"
            >
              <Link
                href={`/collections/${collection.id}`}
                className="group rounded-card border-border-subtle bg-surface-subtle hover:shadow-card block overflow-hidden border transition duration-300 hover:-translate-y-1"
              >
                <div className="bg-border-subtle text-text-muted group-hover:bg-border-strong flex aspect-[4/3] items-center justify-center transition">
                  <Folder className="h-20 w-20" strokeWidth={1.1} />
                </div>
                <div className="p-card">
                  <h3 className="font-heading text-body-lg text-text-primary font-semibold capitalize">
                    {collection.title}
                  </h3>
                  <div className="font-body text-caption text-text-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="font-grotesk inline-flex items-center gap-1 capitalize">
                      <ImageIcon className="h-3.5 w-3.5" />
                      {collection.assetCount ?? 0} assets
                    </span>
                    <span className="font-grotesk capitalize">
                      {formatDateToReadable(collection.createdAt)}
                    </span>
                    <span className="font-grotesk inline-flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5" />
                      {collection.likeCount ?? 0}
                    </span>
                  </div>
                </div>
              </Link>
              <div className="absolute top-3 right-3 z-10">
                <button
                  type="button"
                  aria-label={`Collection actions for ${collection.title}`}
                  aria-expanded={openCollectionMenu === collection.id}
                  onClick={() => {
                    setDeleteErrorId(null);
                    setOpenCollectionMenu((current) =>
                      current === collection.id ? null : collection.id,
                    );
                  }}
                  className="border-border-inverse bg-surface-inverse/60 text-text-inverse flex h-7 w-7 items-center justify-center rounded-full border shadow backdrop-blur transition"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </button>
                <AnimatePresence>
                  {openCollectionMenu === collection.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="rounded-card border-border-subtle bg-surface-raised shadow-floating absolute top-12 right-0 min-w-40 border p-1.5"
                    >
                      {canManageCollectionLinks && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenCollectionMenu(null);
                            setLinkDialogCollectionId(collection.id);
                          }}
                          className="font-body rounded-control text-body-sm text-text-secondary hover:bg-surface-subtle flex min-h-10 w-full items-center gap-2 px-3 text-left font-medium transition"
                        >
                          <Share2 className="h-4 w-4" />
                          <span className="text-text-primary">Manage link</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={deleteCollection.isPending}
                        onClick={() => {
                          if (
                            !window.confirm(
                              `Delete “${collection.title}”? This cannot be undone.`,
                            )
                          )
                            return;
                          setDeleteErrorId(null);
                          deleteCollection.mutate(
                            { collectionId: collection.id },
                            {
                              onSuccess: () => setOpenCollectionMenu(null),
                              onError: () => setDeleteErrorId(collection.id),
                            },
                          );
                        }}
                        className="rounded-control text-body-sm text-status-danger hover:bg-status-danger/10 flex min-h-10 w-full items-center gap-2 px-3 text-left transition disabled:opacity-60"
                      >
                        <Trash2 className="h-4 w-4" />
                        {deleteCollection.isPending &&
                        deleteCollection.variables?.collectionId ===
                          collection.id
                          ? "Deleting…"
                          : "Delete"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {deleteErrorId === collection.id && (
                <p
                  role="alert"
                  className="font-body text-body-sm text-status-danger mt-2"
                >
                  Could not delete this collection. Please try again.
                </p>
              )}
            </motion.article>
          ))}
        {activeToggle === "collections" &&
          collectionsHookResult.isFetchingNextPage && (
            <div className="col-span-full flex justify-center py-4">
              <InfiniteLoadingIndicator />
            </div>
          )}
        {activeToggle === "collections" &&
          collectionsHookResult.hasNextPage && (
            <div
              ref={collectionsScroll.sentinelRef}
              aria-hidden="true"
              className="col-span-full h-6 w-full"
            />
          )}
      </div>
      {mounted &&
        (activeToggle === "posts" || activeToggle === "collections") &&
        canFetch &&
        createPortal(
          <Link
            href={activeToggle === "posts" ? "/upload" : "/collections/new"}
            aria-label={
              activeToggle === "posts"
                ? "Upload an artwork"
                : "Create a collection"
            }
            title={
              activeToggle === "posts"
                ? "Upload an artwork"
                : "Create a collection"
            }
            className="bg-action-surface shadow-floating hover:bg-action-surface-hover focus-visible:ring-action fixed right-6 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-[120] flex h-14 w-14 items-center justify-center rounded-full text-white transition hover:scale-105 focus-visible:ring-4 focus-visible:outline-none"
          >
            <Plus className="h-7 w-7" aria-hidden="true" />
          </Link>,
          document.body,
        )}
      {linkDialogCollectionId && (
        <CollectionPublicLinkDialog
          collectionId={linkDialogCollectionId}
          open={Boolean(linkDialogCollectionId)}
          onClose={() => setLinkDialogCollectionId(null)}
        />
      )}
    </section>
  );
};

export default ArtistProfileGrid;
