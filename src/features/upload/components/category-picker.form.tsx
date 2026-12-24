"use client";

import { useUploadContext } from "../context/upload-context";
import { useGetCategories } from "@/src/features/personalize/hooks";
import { Check } from "lucide-react";

interface CategoryPickerFormProps {
  onSaveDraft?: (categories: string[]) => void;
}

const CategoryPickerForm: React.FC<CategoryPickerFormProps> = ({
  onSaveDraft,
}) => {
  const { uploadData, updateCategories } = useUploadContext();
  const { data, isLoading } = useGetCategories();

  const handleCategoryToggle = (category: string) => {
    let newCategories: string[];

    if (isCategorySelected(category)) {
      newCategories = uploadData.categories.filter(
        (cat) => cat.toLowerCase() !== category.toLowerCase(),
      );
    } else {
      newCategories = [...uploadData.categories, category];
    }

    updateCategories(newCategories);
    if (onSaveDraft) {
      onSaveDraft(newCategories);
    }
  };

  const isCategorySelected = (category: string) =>
    uploadData.categories.some(
      (item) => item.toLowerCase() === category.toLowerCase(),
    );

  if (isLoading) {
    return (
      <section className="px-page-gutter py-card">
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="h-11 animate-pulse rounded-control bg-surface-subtle"
            />
          ))}
        </div>
      </section>
    );
  }

  const categories = data?.data || [];

  return (
    <section className="px-page-gutter py-card">
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
        {categories.map((category: string) => {
          const selected = isCategorySelected(category);

          return (
            <button
              key={category}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => handleCategoryToggle(category)}
              className={`font-body flex min-h-11 min-w-0 items-center gap-2 rounded-control border px-3 py-2 text-left text-body-sm font-medium capitalize transition focus-visible:ring-2 focus-visible:ring-action/20 focus-visible:outline-none ${
                selected
                  ? "border-action-surface bg-action-surface text-white shadow-sm"
                  : "border-border-subtle bg-surface-raised text-text-secondary hover:border-action-soft-border hover:bg-action-soft"
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                  selected
                    ? "border-white bg-white text-action-surface"
                    : "border-border-strong bg-surface-raised"
                }`}
              >
                {selected && <Check className="h-3 w-3" />}
              </span>
              <span className="truncate">{category}</span>
            </button>
          );
        })}
      </div>
      {categories.length === 0 && !isLoading && (
        <p className="body-copy-muted">
          No categories yet. Add the first one below.
        </p>
      )}
    </section>
  );
};

export default CategoryPickerForm;
