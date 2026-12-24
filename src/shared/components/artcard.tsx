import Image from "next/image";

interface ArtCardProps {
  image: string;
  title: string;
  artist: string;
  likes: number;
  avatar: string;
}

export default function ArtCard({
  image,
  title,
  artist,
  likes,
  avatar,
}: ArtCardProps) {
  return (
    <div className="overflow-hidden rounded-card border border-border-subtle bg-surface-raised shadow-card transition-shadow hover:shadow-floating">
      <div className="relative aspect-video w-full">
        <Image src={image} alt={title} fill className="object-cover" />
      </div>
      <div className="flex items-center justify-between p-card">
        <div className="flex items-center gap-2">
          <Image
            src={avatar}
            alt={artist}
            width={24}
            height={24}
            className="rounded-full"
          />
          <p className="font-body text-body-sm font-medium text-text-primary">{artist}</p>
        </div>
        <p className="font-body text-body-sm text-text-muted">
          {likes.toLocaleString()} likes
        </p>
      </div>
    </div>
  );
}
