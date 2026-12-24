"use client";
import { useOptimizedAuth } from "../../auth/hooks/use-optimized-auth";
import { IUser } from "../../auth/state/interface/auth.interface";
import ArtistProfileGrid from "../artist/components/artist-profile-grid";
import { useTokenStore } from "@/src/features/auth/state/store";
import { selectUserId } from "@/src/features/auth/state/selectors/token.selectors";
import EditProfileModal from "./edit-profile-modal";

export const ProfileGrid = () => {
  const { canRender, user, isLoading, role } = useOptimizedAuth();
  const userId = useTokenStore(selectUserId); // ← Add this

  if (isLoading && !canRender) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse">
          <div className="h-4 w-32 rounded-control bg-border-subtle"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      {role === "ARTIST" ? (
        <ArtistProfileGrid user={user as IUser} />
      ) : role === "BUYER" ? (
        <div>
          <p>Buyer profile grid should be implemented here</p>
        </div>
      ) : (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <p className="font-bricolage text-text-muted">
              Invalid user role or access denied
            </p>
          </div>
        </div>
      )}

      {userId && <EditProfileModal userId={userId} />}
    </>
  );
};
