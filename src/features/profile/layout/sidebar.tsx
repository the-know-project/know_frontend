"use client";
import Image from "next/image";
import { IconLocation } from "@tabler/icons-react";
import { BlankProfilePicture } from "@/src/constants/constants";
import { useFetchArtistMetrics } from "../../metrics/hooks/use-fetch-artist-metrics";
import { useOptimizedAuth } from "../../auth/hooks/use-optimized-auth";
import { useMemo } from "react";
import { useToggleEditProfile } from "../artist/store/artist-profile.store";
import EditProfileModal from "../components/edit-profile-modal";

const Sidebar = () => {
  const { user, role, isLoading } = useOptimizedAuth();
  const { data: metrics, isLoading: metricsLoading } = useFetchArtistMetrics();
  const toggleEditProfile = useToggleEditProfile();

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}k`;
    }
    return num.toString();
  };

  const isValidMetrics =
    metrics && typeof metrics === "object" && "data" in metrics;

  const postViews = metricsLoading
    ? 0
    : isValidMetrics
      ? (metrics.data?.postViews ?? 0)
      : 0;

  const followers = metricsLoading
    ? 0
    : isValidMetrics
      ? (metrics.data?.followerCount ?? 0)
      : 0;

  const following = metricsLoading
    ? 0
    : isValidMetrics
      ? (metrics.data?.followingCount ?? 0)
      : 0;

  const profilePicture = useMemo(() => {
    const hasValidImage =
      !isLoading &&
      user?.imageUrl &&
      typeof user.imageUrl === "string" &&
      user.imageUrl.trim() !== "";

    return hasValidImage ? user.imageUrl : BlankProfilePicture;
  }, [isLoading, user?.imageUrl]);

  const handleEditProfile = () => {
    if (user?.id) {
      toggleEditProfile(user.id);
    }
  };

  return (
    <>
      <aside className="w-full border-b border-border-subtle p-4 sm:w-72 sm:border-r sm:border-b-0 lg:p-6">
        <div className="flex gap-4 sm:flex-col sm:items-center">
          <div className="flex flex-col items-start sm:items-center sm:text-center">
            {profilePicture && profilePicture !== "" ? (
              <Image
                src={profilePicture}
                alt="avatar"
                width={72}
                height={72}
                className="mb-2 h-16 w-16 rounded-full object-cover sm:h-18 sm:w-18"
                unoptimized={!profilePicture.startsWith("http")}
              />
            ) : (
              <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-surface-subtle sm:h-18 sm:w-18">
                <span className="font-heading text-heading-3 font-bold text-text-primary">
                  {user?.firstName?.[0]?.toUpperCase() || "A"}
                </span>
              </div>
            )}

            <div className="flex flex-col items-start sm:items-center">
              <h2 className="font-heading text-heading-4 font-bold text-text-primary capitalize">
                {user?.firstName || "Artist"}
              </h2>
              <p className="font-body text-body-sm font-medium text-text-secondary capitalize">
                {role?.toLowerCase() || "artist"}
              </p>
            </div>

            <div className="mt-2 flex gap-1.5 text-body-sm text-text-secondary sm:gap-2">
              <IconLocation className="h-4 w-4 sm:h-5 sm:w-5" />
              <p className="font-body text-body-sm font-medium capitalize">
                Nigeria
              </p>
            </div>

            <button
              onClick={handleEditProfile}
              className="font-display relative mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control bg-action-surface px-4 py-2.5 text-body-sm font-medium tracking-wide text-white outline outline-white/10 transition-all duration-200 hover:bg-action-surface-hover active:scale-95 sm:mt-5 sm:w-fit sm:text-body"
            >
              Edit profile
            </button>

            <div className="mt-4 w-full">
              <ul className="font-body text-body-sm font-light text-text-secondary capitalize">
                <li className="flex justify-between border-b border-border-subtle py-2">
                  <span>Post Views</span>
                  <span className="font-semibold">
                    {formatNumber(postViews)}
                  </span>
                </li>
                <li className="flex justify-between border-b border-border-subtle py-2">
                  <span>Followers</span>
                  <span className="font-semibold">
                    {formatNumber(followers)}
                  </span>
                </li>
                <li className="flex justify-between py-2">
                  <span>Following</span>
                  <span className="font-semibold">
                    {formatNumber(following)}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </aside>

      {/* Edit Profile Modal */}
      {user?.id && <EditProfileModal userId={user.id} />}
    </>
  );
};

export default Sidebar;
