import type { Metadata } from "next";
import SharedCollectionView from "@/src/features/collections/components/shared-collection-view";
import type { SharedCollectionResponse } from "@/src/features/collections/dto/collection-link.dto";
import { COLLECTION_LINKS_ROUTES } from "@/src/features/collections/routes/collections.routes";
import { isProduction } from "@/src/config/environment";
import { env } from "@/src/config/schemas/env";

interface Props {
  params: Promise<{ token: string }>;
}

const fallbackTitle = "Shared Collection | KNOW";
const fallbackDescription = "View this collection shared with you on KNOW.";

async function getSharedCollection(token: string) {
  const apiKey = process.env.APP_API_KEY;
  if (!apiKey) return null;

  const baseUrl = isProduction() ? env.env.PROD_URL : env.env.STAGING_URL;
  const url = `${baseUrl.replace(/\/$/, "")}${COLLECTION_LINKS_ROUTES.PUBLIC_COLLECTIONS}/${encodeURIComponent(token)}`;

  try {
    const response = await fetch(url, {
      headers: { "x-api-key": apiKey },
      cache: "no-store",
    });
    if (!response.ok) return null;

    const result = (await response.json()) as SharedCollectionResponse;
    return result.data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const collection = await getSharedCollection(token);
  if (!collection) {
    return { title: fallbackTitle, description: fallbackDescription };
  }

  const title = collection.title.trim() || "Shared Collection";
  const creatorName =
    [collection.firstName, collection.lastName].filter(Boolean).join(" ") ||
    "Know Creator";
  const description =
    collection.description.trim() ||
    `Explore the ${title} collection by ${creatorName}.`;
  const image = collection.bannerUrl || collection.imageUrl;
  const socialImage = image
    ? [{ url: image, alt: `${title} collection` }]
    : undefined;

  return {
    title: `${title} | KNOW`,
    description,
    openGraph: {
      title: `${title} | KNOW`,
      description,
      type: "website",
      images: socialImage,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: `${title} | KNOW`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function SharedCollectionPage({ params }: Props) {
  const { token } = await params;
  return <SharedCollectionView token={token} />;
}
