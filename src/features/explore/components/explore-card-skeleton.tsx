const ExploreCardSkeleton: React.FC = () => {
  return (
    <div className="explore_card_wrapper">
      <div className="artwork-oak-frame relative flex w-full flex-col shadow-lg">
        <div className="artwork-oak-mat aspect-[3/4] w-full animate-pulse bg-border-subtle" />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="explore_logo_wrapper">
            <div className="h-[30px] w-[30px] animate-pulse rounded-full bg-border-subtle" />
          </div>

          <div className="flex flex-col items-start gap-1">
            <div className="h-4 w-20 animate-pulse rounded-control bg-border-subtle" />
            <div className="h-4 w-16 animate-pulse rounded-control bg-border-subtle" />
          </div>
        </div>

        <div className="explore_logo_wrapper flex items-center gap-2">
          <div className="h-[30px] w-[30px] animate-pulse rounded-control bg-border-subtle" />
          <div className="h-4 w-6 animate-pulse rounded-control bg-border-subtle" />
        </div>
      </div>
    </div>
  );
};

interface ExploreCardSkeletonGridProps {
  count?: number;
}

const ExploreCardSkeletonGrid: React.FC<ExploreCardSkeletonGridProps> = ({
  count = 6,
}) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <ExploreCardSkeleton key={index} />
      ))}
    </div>
  );
};

export default ExploreCardSkeleton;
export { ExploreCardSkeletonGrid };
