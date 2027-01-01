"use client";

import Image from "next/image";
import { Pencil, Plus } from "lucide-react";
import {
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandSnapchat,
  IconBrandTiktok,
  IconBrandX,
  IconBrandYoutube,
  IconVideo,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { CollectionExternalLink } from "../types/collection.types";

interface CollectionExternalLinksRowProps {
  links: CollectionExternalLink[];
  isOwner?: boolean;
  onAdd?: () => void;
  onManage?: () => void;
}

function getPlatformIcon(value: string) {
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    if (hostname === "instagram.com" || hostname.endsWith(".instagram.com")) {
      return IconBrandInstagram;
    }
    if (
      hostname === "x.com" ||
      hostname.endsWith(".x.com") ||
      hostname === "twitter.com" ||
      hostname.endsWith(".twitter.com")
    ) {
      return IconBrandX;
    }
    if (hostname === "linkedin.com" || hostname.endsWith(".linkedin.com")) {
      return IconBrandLinkedin;
    }
    if (
      hostname === "youtube.com" ||
      hostname.endsWith(".youtube.com") ||
      hostname === "youtu.be" ||
      hostname === "youtube-nocookie.com" ||
      hostname.endsWith(".youtube-nocookie.com")
    ) {
      return IconBrandYoutube;
    }
    if (hostname === "tiktok.com" || hostname.endsWith(".tiktok.com")) {
      return IconBrandTiktok;
    }
    if (hostname === "snapchat.com" || hostname.endsWith(".snapchat.com")) {
      return IconBrandSnapchat;
    }
  } catch {
    return IconVideo;
  }
  return IconVideo;
}

function StoryRing({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-gradient-to-br from-rose-500 via-orange-400 to-amber-300 p-[3px] shadow-sm">
      <span className="bg-surface-raised inline-flex rounded-full border-2 border-white p-[3px]">
        <span className="border-border-subtle bg-surface-subtle relative flex h-[3.75rem] w-[3.75rem] items-center justify-center overflow-hidden rounded-full border">
          {children}
        </span>
      </span>
    </span>
  );
}

export default function CollectionExternalLinksRow({
  links,
  isOwner = false,
  onAdd,
  onManage,
}: CollectionExternalLinksRowProps) {
  if (!links.length && !isOwner) return null;

  return (
    <section className="mt-6" aria-label="Collection external links">
      <div className="flex max-w-full items-start gap-4 overflow-x-auto px-1 pb-2">
        {isOwner && onAdd && (
          <button
            type="button"
            onClick={onAdd}
            aria-label="Add an external collection link"
            className="group flex w-[4.75rem] shrink-0 flex-col items-center gap-2 rounded-lg text-center focus-visible:outline-none"
          >
            <span className="transition-transform group-hover:scale-105 group-focus-visible:scale-105">
              <StoryRing>
                <Plus
                  className="text-text-secondary h-7 w-7"
                  aria-hidden="true"
                />
              </StoryRing>
            </span>
            <span className="font-body text-caption text-text-secondary w-full truncate font-medium">
              New
            </span>
          </button>
        )}
        {links.map((link) => {
          const PlatformIcon = getPlatformIcon(link.url);
          return (
            <div
              key={link.id}
              className="group relative flex w-[4.75rem] shrink-0 flex-col items-center gap-2 text-center"
            >
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.title} (opens in a new tab)`}
                className="focus-visible:ring-action-surface rounded-full transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <StoryRing>
                  {link.thumbnailUrl ? (
                    <Image
                      src={link.thumbnailUrl}
                      alt={link.title}
                      width={60}
                      height={60}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <PlatformIcon
                      className="text-text-secondary h-7 w-7"
                      aria-hidden="true"
                      stroke={1.7}
                    />
                  )}
                </StoryRing>
              </a>
              {isOwner && onManage && (
                <button
                  type="button"
                  onClick={onManage}
                  aria-label={`Manage ${link.title}`}
                  className="bg-surface-raised text-text-secondary hover:bg-surface-subtle focus-visible:ring-action-surface absolute top-0 right-0 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white opacity-100 shadow-sm transition focus-visible:ring-2 focus-visible:outline-none sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              <span className="font-body text-caption text-text-secondary w-full truncate font-medium">
                {link.title}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
