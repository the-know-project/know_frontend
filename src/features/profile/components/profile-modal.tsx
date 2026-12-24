"use client";

import {
  ProfileModalItemsArtist,
  ProfileModalItemsBuyer,
} from "@/src/constants/constants";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLogout } from "../../auth/hooks";
import Spinner from "@/src/shared/components/spinner";
import {
  useIsEditProfileToggled,
  useToggleEditProfile,
} from "@/src/features/profile/artist/store/artist-profile.store";
import EditProfileModal from "./edit-profile-modal";
import React, { useEffect } from "react";
import { useUpdateProfile } from "../hooks/use-update-profile";

interface ProfileModalProps {
  firstName: string;
  imageUrl: string;
  emailAddress: string;
  role: string;
  userId: string;
  onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({
  firstName,
  imageUrl,
  emailAddress,
  role,
  userId,
  onClose,
}) => {
  const router = useRouter();
  const toggleEditProfile = useToggleEditProfile();
  const isOpen = useIsEditProfileToggled(userId);
  const { mutate: handleLogout, isPending: isLoggingOut } = useLogout();
  const { mutateAsync: updateProfile, isPending: isUpdating } =
    useUpdateProfile();

  useEffect(() => {
    return () => {
      toggleEditProfile(userId, false);
    };
  }, [toggleEditProfile, userId]);

  const userNavigationData =
    role.toLowerCase() === "buyer"
      ? ProfileModalItemsBuyer
      : ProfileModalItemsArtist;

  const handleNavigation = async (ctx: string) => {
    const action = ctx.toLowerCase();

    switch (action) {
      case "my profile":
        if (role.toLowerCase() === "buyer") {
          router.push("/buyer-profile");
        } else if (role.toLowerCase() === "artist") {
          router.push("/artist-profile");
        }
        break;
      case "sign out":
        handleLogout();
        break;
      case "settings":
        if (userId) {
          toggleEditProfile(userId);
        }
        break;
      case "switch to artist":
        if (role.toLowerCase() === "buyer") {
          await updateProfile({ role: "ARTIST" });
          break;
        }
      case "switch to buyer":
        if (role.toLowerCase() === "artist") {
          await updateProfile({ role: "BUYER" });
          break;
        }
      default:
        break;
    }
  };

  return (
    <section className="scrollbar-hide relative flex min-h-[300px] min-w-[300px] scroll-m-2 flex-col overflow-auto scroll-smooth rounded-panel border border-white/20 bg-surface-raised/95 px-2 py-4 shadow-[0_8px_32px_0_rgba(31,38,135,0.37),inset_0_1px_0_0_rgba(255,255,255,0.18)] backdrop-blur-2xl">
      <div className="z-20 flex w-full flex-col items-center justify-center gap-5">
        <Image
          src={imageUrl}
          alt={firstName}
          width={72}
          height={72}
          quality={100}
          className="rounded-full object-cover"
        />
        <div className="flex flex-col items-center justify-center text-center">
          <h3 className="font-heading text-heading-4 font-bold text-text-primary capitalize">
            {firstName}
          </h3>
          <p className="font-body text-body-sm text-text-secondary">
            {emailAddress}
          </p>
          <button className="app-button-action relative mt-2 inline-flex w-fit self-center py-2 transition-transform hover:scale-105 active:scale-95">
            Upgrade to premium
          </button>
        </div>
      </div>
      <hr className="mt-7 border-t border-border-subtle" />
      <div className="mt-5 flex w-full flex-col items-start gap-2.5 px-5">
        {userNavigationData.map((item, index) => {
          const isSignOutButton = item.title.toLowerCase() === "sign out";
          return (
            <button
              key={item.id}
              className="motion-preset-blur-down motion-duration-700 motion-delay-100 group flex w-full flex-col items-start"
              onClick={() => handleNavigation(item.title)}
              disabled={isSignOutButton && isLoggingOut}
            >
              {isSignOutButton && isLoggingOut && <Spinner />}
              <p
                className={`font-body text-body-sm transition-all duration-200 group-hover:scale-105 group-active:scale-95 ${isSignOutButton ? "text-status-danger" : "text-text-secondary"}`}
              >
                {item.title}
              </p>
            </button>
          );
        })}
      </div>
      <div className="absolute z-50">
        {isOpen && <EditProfileModal userId={userId} />}
      </div>
    </section>
  );
};

export default React.memo(ProfileModal);
