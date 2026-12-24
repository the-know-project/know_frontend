interface ProfileCardSkeletonGridProps {
  aspectRatio?: "portrait" | "landscape";
}

const ProfileCardSkeletonGrid = ({
  aspectRatio = "portrait",
}: ProfileCardSkeletonGridProps) => (
  <>
    {Array.from({ length: 8 }).map((_, index) => (
      <div key={index} className="w-full min-w-0">
        <div className="flex w-full animate-pulse flex-col">
          <div className="flex flex-col">
            {/* Image skeleton */}
            <div
              className={`${aspectRatio === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]"} w-full rounded-card bg-border-subtle`}
            ></div>

            {/* Content skeleton */}
            <div className="mt-3 flex w-full justify-between">
              <div className="flex flex-col items-start gap-1">
                {/* Title skeleton */}
                <div className="h-4 w-24 rounded-control bg-border-subtle"></div>
                {/* Date skeleton */}
                <div className="h-3 w-16 rounded-control bg-border-subtle"></div>
              </div>

              <div className="flex items-center gap-3">
                {/* Eye icon + views skeleton */}
                <div className="flex items-center gap-1">
                  <div className="h-4 w-4 rounded-control bg-border-subtle"></div>
                  <div className="h-3 w-8 rounded-control bg-border-subtle"></div>
                </div>
                {/* Edit icon + text skeleton */}
                <div className="flex items-center gap-1">
                  <div className="h-4 w-4 rounded-control bg-border-subtle"></div>
                  <div className="h-3 w-6 rounded-control bg-border-subtle"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ))}
  </>
);

export default ProfileCardSkeletonGrid;
