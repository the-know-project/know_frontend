interface ArtTagsFilterProps {
  tags: string[];
}

const ArtTagsFilter = ({ tags }: ArtTagsFilterProps) => {
  if (tags.length === 0) return null;

  return (
    <section
      aria-label="Artwork tags"
      className="app-card"
    >
      <h2 className="font-body mb-3 text-caption font-semibold tracking-[0.16em] text-text-muted uppercase">
        Tags
      </h2>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            className="font-display inline-flex min-h-8 items-center rounded-pill border border-action-soft-border bg-action-soft px-3 text-body-sm tracking-wider text-action-soft-foreground uppercase"
          >
            {tag}
          </span>
        ))}
      </div>
    </section>
  );
};

export default ArtTagsFilter;
