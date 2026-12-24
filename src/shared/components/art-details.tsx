"use client";

import { empty } from "@/src/assets";
import { BlankProfilePicture } from "@/src/constants/constants";
import { selectUserId } from "@/src/features/auth/state/selectors/token.selectors";
import { useTokenStore } from "@/src/features/auth/state/store";
import ExploreArtistInfo from "@/src/features/explore/components/explore-artist-info";
import ExploreCommentSection from "@/src/features/explore/components/explore-comment-section";
import ArtistPortal from "@/src/features/explore/components/artist-portal";
import { useOpenArtistPortal } from "@/src/features/explore/hooks/use-open-artist-portal";
import { useArtistPortalStore } from "@/src/features/explore/state/artist-portal.store";
import {
  useIsExploreContentToggled,
  useToggleExploreContent,
} from "@/src/features/explore/state/explore-content.store";
import { useFollowUser } from "@/src/features/metrics/hooks/use-follow-user";
import { useUnfollowUser } from "@/src/features/metrics/hooks/use-unfollow-user";
import { useFollowActions } from "@/src/features/metrics/state/store/metrics.store";
import { useAssetLike } from "@/src/features/explore/hooks/use-asset-like";
import { isImageKitUrl } from "@/src/utils/image-url";
import { formatViewCount } from "@/src/utils/number-format";
import {
  IconTag,
  IconThumbUp,
  IconThumbUpFilled,
  IconX,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import ReactDOM from "react-dom";

interface ArtDetailsProps {
  readOnly?: boolean;
}

const ArtDetails = ({ readOnly = false }: ArtDetailsProps) => {
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const artistPortalId = useArtistPortalStore((state) => state.artistId);
  const closeArtistPortal = useArtistPortalStore(
    (state) => state.closeArtistPortal,
  );
  const followerId = useTokenStore(selectUserId);

  const { toggledContentId, exploreContent, isExploreContentToggled } =
    useIsExploreContentToggled();
  const {
    isLiked,
    likeCount,
    toggleLike,
    isLoading: isLikeLoading,
  } = useAssetLike({
    assetId: exploreContent?.id ?? "",
    initialLikeCount: exploreContent?.numOfLikes ?? 0,
  });

  useEffect(() => {
    setActiveIndex(0);
  }, [toggledContentId]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const width = container.clientWidth;
    if (width > 0) {
      const index = Math.round(container.scrollLeft / width);
      setActiveIndex(index);
    }
  };
  const toggleExploreContent = useToggleExploreContent();
  const openArtistPortal = useOpenArtistPortal();
  const { mutateAsync: followUser } = useFollowUser();
  const { mutateAsync: unFollowUser } = useUnfollowUser();
  const { useIsUserFollowing } = useFollowActions();

  const isFollowing = useIsUserFollowing(
    followerId || "",
    exploreContent?.userId || "",
  );

  const handleFollowUser = async (artistId: string) => {
    if (isFollowing) {
      await unFollowUser({
        followingId: artistId,
      });
    } else {
      await followUser({
        followingId: artistId,
      });
    }
  };

  useEffect(() => {
    setMounted(true);
    if (isExploreContentToggled) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isExploreContentToggled]);

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  const popupVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -20, scale: 0.95 },
  };

  const images = [
    exploreContent?.highResUrl,
    ...(exploreContent?.highResExtraUrls || []),
  ].filter(Boolean) as string[];

  if (!mounted) return null;

  return (
    <>
      {ReactDOM.createPortal(
        <div className="relative flex w-full flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {isExploreContentToggled && toggledContentId && (
              <div key={`modal-${toggledContentId}`}>
                {/* Backdrop */}
                <motion.div
                  variants={backdropVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  transition={{
                    duration: 0.3,
                    ease: "easeInOut",
                  }}
                  className="fixed inset-0 z-40"
                  style={{
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: Math.max(
                      typeof window !== "undefined"
                        ? document.documentElement.scrollHeight
                        : 0,
                      typeof window !== "undefined" ? window.innerHeight : 0,
                    ),
                    position: "fixed",
                    backdropFilter: "blur(5px)",
                    backgroundColor: "rgba(0, 0, 0, 0.95)",
                  }}
                  onClick={() =>
                    toggleExploreContent(toggledContentId as string, null)
                  }
                />

                {/* Popup */}
                <motion.div
                  variants={popupVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  transition={{
                    duration: 0.3,
                    ease: "easeInOut",
                    delay: 0.05,
                  }}
                  className="fixed z-50 rounded-2xl bg-transparent shadow-2xl"
                  style={{
                    top: "0",
                    left: window.innerWidth < 768 ? "2%" : "10%",
                    width:
                      typeof window !== "undefined" && window.innerWidth < 768
                        ? "95vw"
                        : "80vw",
                    height:
                      typeof window !== "undefined" && window.innerWidth < 768
                        ? "90vh"
                        : "95vh",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl">
                    {/* Header */}
                    <div className="flex items-center justify-between bg-transparent px-4 py-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        {readOnly ? (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 p-1 backdrop-blur-lg">
                            <Image
                              src={
                                exploreContent?.creatorProfileUrl ||
                                BlankProfilePicture
                              }
                              alt="creator_profile"
                              width={32}
                              height={32}
                              className="rounded-full object-contain object-center select-none"
                            />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              exploreContent?.userId &&
                              openArtistPortal(exploreContent.userId)
                            }
                            aria-label={`Open ${exploreContent?.creatorName || "artist"}'s profile`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 p-1 backdrop-blur-lg"
                          >
                            <Image
                              src={
                                exploreContent?.creatorProfileUrl ||
                                BlankProfilePicture
                              }
                              alt="creator_profile"
                              width={32}
                              height={32}
                              className="rounded-full object-contain object-center select-none"
                            />
                          </button>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <h1 className="font-heading text-body-lg min-w-0 flex-1 font-bold text-text-inverse capitalize">
                              {exploreContent?.artName}
                            </h1>
                          </div>
                          <div className="font-body flex gap-1 text-caption tracking-wide text-text-inverse-muted capitalize sm:text-body-sm">
                            {readOnly ? (
                              <span className="font-body text-body-sm text-text-inverse capitalize">
                                {exploreContent?.creatorName}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  exploreContent?.userId &&
                                  openArtistPortal(exploreContent.userId)
                                }
                                className="font-body text-body-sm text-text-inverse-muted capitalize hover:text-text-inverse"
                              >
                                {exploreContent?.creatorName}
                              </button>
                            )}
                            {!readOnly && followerId !== exploreContent?.userId && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleFollowUser(exploreContent?.userId || "")
                                }
                                className="font-body text-caption font-light tracking-wide text-text-inverse-muted hover:text-action-inverse"
                              >
                                {isFollowing === true ? "Unfollow" : "Follow"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          toggleExploreContent(toggledContentId as string, null)
                        }
                        className="flex h-8 w-8 max-w-fit items-center justify-center rounded-full bg-surface-raised p-2"
                      >
                        <IconX width={20} height={20} className="text-text-primary" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="custom-scrollbar flex-1 overflow-auto bg-surface-inverse">
                      <div className="space-y-6">
                        <div className="p-6">
                          <div className="flex w-full items-center justify-between">
                            <h2 className="font-heading text-heading-3 font-bold text-text-inverse capitalize">
                              {exploreContent?.artName}
                            </h2>

                            {exploreContent && readOnly && (
                              <div
                                aria-label={`${formatViewCount(exploreContent.numOfLikes)} likes`}
                                className="inline-flex shrink-0 items-center gap-1 text-text-inverse-muted"
                              >
                                <IconThumbUp
                                  width={22}
                                  height={22}
                                  aria-hidden="true"
                                />
                                <span className="font-body text-caption font-semibold text-text-inverse">
                                  {formatViewCount(exploreContent.numOfLikes)}
                                </span>
                              </div>
                            )}
                            {exploreContent && !readOnly && (
                              <button
                                type="button"
                                onClick={() => void toggleLike()}
                                disabled={isLikeLoading}
                                aria-pressed={isLiked}
                                aria-label={`${isLiked ? "Unlike" : "Like"} ${exploreContent.artName}`}
                                title={`${isLiked ? "Unlike" : "Like"} ${exploreContent.artName}`}
                                className="inline-flex shrink-0 items-center gap-1 text-text-inverse-muted transition hover:text-action-inverse focus-visible:ring-2 focus-visible:ring-action-inverse focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isLiked ? (
                                  <IconThumbUpFilled
                                    width={22}
                                    height={22}
                                    className="text-action-inverse"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <IconThumbUp
                                    width={22}
                                    height={22}
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="font-body text-caption font-semibold text-text-inverse">
                                  {formatViewCount(likeCount)}
                                </span>
                              </button>
                            )}
                          </div>
                          <p className="font-body max-w-prose text-body-sm font-light text-text-inverse-muted sm:text-body-sm">
                            {exploreContent?.description === null
                              ? "Brought to you by Know, The ultimate partner for creatives."
                              : exploreContent?.description}
                          </p>

                          {/*Tags*/}
                          <div className="scrollbar-hide mt-2 flex gap-2 overflow-x-auto">
                            {exploreContent?.tags?.map((tag, index) => (
                              <span
                                key={index}
                                className="font-display motion-duration-500 motion-preset-expand flex shrink-0 items-center gap-1 whitespace-nowrap rounded-pill border border-border-inverse bg-white/10 px-2 py-1 text-caption font-medium tracking-wider text-text-inverse lowercase shadow-sm"
                                style={{
                                  animationDelay: `${index * 150}ms`,
                                }}
                              >
                                <IconTag width={15} height={15} /> {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Artwork Image Carousel */}
                        <div className="relative mt-8 w-full">
                          <div
                            onScroll={handleScroll}
                            className="scrollbar-hide flex w-full snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
                          >
                            {images.map((url, index) => (
                              <div
                                key={index}
                                className="relative w-full flex-shrink-0 snap-center"
                              >
                                <div className="relative flex h-[60vh] max-h-[900px] min-h-[320px] w-full items-center justify-center overflow-hidden bg-surface-inverse md:h-[72vh]">
                                  <Image
                                    src={url}
                                    unoptimized={isImageKitUrl(url)}
                                    alt={`art_work_${index + 1}`}
                                    quality={100}
                                    priority={index === 0}
                                    fill
                                    sizes="(max-width: 767px) 95vw, 80vw"
                                    className="object-contain object-center"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Indicator Dots */}
                          {images.length > 1 && (
                            <div className="text-glow absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur-sm">
                              {images.map((_, index) => (
                                <div
                                  key={index}
                                  className={`h-1.5 rounded-full transition-all duration-300 ${
                                    activeIndex === index
                                      ? "w-4 bg-white"
                                      : "w-1.5 bg-white/50"
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        {!readOnly && (
                          <div className="grid w-full grid-cols-1 gap-8 bg-surface-subtle lg:grid-cols-3">
                            {/* Left side for comments */}
                            <div className="lg:col-span-2">
                              <ExploreCommentSection
                                fileId={exploreContent?.id || ""}
                              />
                            </div>
                            {/* Right side for artist info */}
                            <div>
                              {exploreContent?.userId && (
                                <ExploreArtistInfo
                                  artistId={exploreContent.userId}
                                  userId={followerId}
                                  artwork={exploreContent}
                                />
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Categories */}
                    <div className="max-h-[15%] shrink-0 overflow-y-auto border-t border-border-inverse bg-surface-inverse px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {exploreContent?.categories?.map((category, index) => (
                          <span
                            key={index}
                            className="font-display motion-duration-500 motion-preset-expand whitespace-nowrap rounded-control border border-border-inverse bg-white/10 px-3 py-1 text-caption font-medium tracking-wider text-text-inverse lowercase"
                            style={{
                              animationDelay: `${index * 150}ms`,
                            }}
                          >
                            {category}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>,
        document.body,
      )}
      {!readOnly && artistPortalId && (
        <ArtistPortal artistId={artistPortalId} onClose={closeArtistPortal} />
      )}
    </>
  );
};
export default ArtDetails;
