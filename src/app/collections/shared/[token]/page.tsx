import SharedCollectionView from "@/src/features/collections/components/shared-collection-view";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function SharedCollectionPage({ params }: Props) {
  const { token } = await params;
  return <SharedCollectionView token={token} />;
}
