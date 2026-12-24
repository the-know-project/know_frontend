interface FilterTabsProps {
  active: string;
  setActive: (category: string) => void;
  categories: string[];
}

export default function FilterTabs({
  active,
  setActive,
  categories,
}: FilterTabsProps) {
  return (
    <div className="mb-6 flex flex-wrap gap-3">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => setActive(cat)}
          className={`font-body rounded-pill border px-4 py-1 text-body-sm font-medium transition-colors ${
            active === cat
              ? "border-action-surface bg-action-surface text-white"
              : "border-border-subtle bg-surface-raised text-text-secondary hover:border-action-surface"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
  