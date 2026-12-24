"use client";

interface IAudienceStats {
  id: number;
  context: string;
  value: number;
}

interface IArtistAudienceStats {
  audienceMetrics: IAudienceStats[];
}

const ArtistAudienceStats: React.FC<IArtistAudienceStats> = ({
  audienceMetrics,
}) => {
  return (
    <div className="flex w-full flex-col items-center md:flex-row">
      <div className="flex w-full flex-col items-center gap-[20px] md:flex-row md:gap-0">
        {audienceMetrics.map((metric, index) => (
          <div
            key={metric.id}
            className="motion-preset-expand motion-duration-200 flex w-full flex-row-reverse items-start justify-between md:flex-col md:items-center"
            style={{
              animationDelay: `${index * 100}ms`,
            }}
          >
            <h4 className="font-heading text-stat font-semibold text-text-primary capitalize">
              {metric.value}
            </h4>
            <p className="font-body text-body-sm font-light text-text-secondary capitalize sm:text-body">
              {metric.context}
            </p>
            <hr className="mt-7 hidden w-full border-t border-border-subtle md:block" />
          </div>
        ))}
        <hr className="mt-7 block w-full border-t border-border-subtle md:hidden" />
      </div>
    </div>
  );
};

export default ArtistAudienceStats;
