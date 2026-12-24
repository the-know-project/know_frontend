"use client";

import Link from "next/link";
import { useOptimizedAuth } from "../../auth/hooks/use-optimized-auth";
import ExploreFollowButton from "./explore-follow-button";
import { useArtistInfo } from "../hooks/use-artist-info";
import { useOpenArtistPortal } from "../hooks/use-open-artist-portal";

interface ArtistInfoCardProps {
  artistId: string;
  artistName?: string;
  artistImage?: string;
}

const ArtistInfoCard = ({
  artistId,
  artistName,
  artistImage,
}: ArtistInfoCardProps) => {
  const { user } = useOptimizedAuth();
  const openArtistPortal = useOpenArtistPortal();
  const artist = useArtistInfo({
    artistId,
    fallbackName: artistName,
    fallbackImage: artistImage,
  });

  const canFollow = user?.id !== artistId;

  if (artist.isLoading) {
    return (
      <section className="app-card animate-pulse">
        <div className="mb-4 h-4 w-20 rounded-control bg-border-subtle"></div>
        <div className="mb-4 flex items-center gap-3">
          <div className="h-14 w-14 rounded-full bg-border-subtle"></div>
          <div className="space-y-2">
            <div className="h-4 w-32 rounded-control bg-border-subtle"></div>
            <div className="h-3 w-24 rounded-control bg-surface-subtle"></div>
          </div>
        </div>
        <div className="h-11 w-full rounded-control bg-surface-subtle"></div>
      </section>
    );
  }

  if (!artist.hasProfile) {
    return (
      <section className="app-card">
        <p className="body-copy-muted">
          Artist information is unavailable.
        </p>
      </section>
    );
  }

  return (
    <section className="app-card">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-body text-caption font-semibold tracking-[0.1em] text-text-muted uppercase">
            Artist
          </p>
          <p className="font-body text-caption mt-0.5 text-text-muted">
            Meet the creator
          </p>
        </div>
        <span className="font-body rounded-pill bg-action-soft px-2.5 py-1 text-caption font-semibold tracking-wide text-action-soft-foreground uppercase">
          Know creator
        </span>
      </div>

      <div className="mb-4 flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => openArtistPortal(artistId)}
          aria-label={`Open ${artist.name}'s profile`}
          className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-surface-subtle shadow-sm ring-2 ring-surface-raised outline outline-border-subtle"
        >
          <img
            src={artist.imageUrl}
            alt={artist.name}
            className="h-full w-full object-cover"
          />
        </button>
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => openArtistPortal(artistId)}
            className="font-heading block max-w-full truncate text-left text-body font-bold text-text-primary capitalize hover:underline"
          >
            {artist.name}
          </button>
          <p className="font-body text-caption mt-1 truncate text-text-muted capitalize">
            {artist.country || "Creator on Know"}
          </p>
        </div>
      </div>

      <div>
        {user && canFollow ? (
          <ExploreFollowButton artistId={artistId} />
        ) : !user ? (
          <Link
            href="/login"
            className="font-body flex min-h-11 w-full items-center justify-center rounded-control border border-border-subtle bg-surface-subtle px-4 text-body-sm font-semibold text-text-secondary transition-colors hover:bg-surface-raised"
          >
            Sign in to follow
          </Link>
        ) : (
          <p className="font-body rounded-control bg-surface-subtle px-3 py-2.5 text-center text-caption text-text-muted">
            This is your artist profile.
          </p>
        )}
      </div>
    </section>
  );
};

export default ArtistInfoCard;
